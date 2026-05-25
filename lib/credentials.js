"use strict";
const crypto = require("crypto");
const { promisify } = require("util");
const generateKeyPairAsync = promisify(crypto.generateKeyPair);

async function generateAuthorityKeypair() {
  const { publicKey, privateKey } = await generateKeyPairAsync("rsa", {
    modulusLength: 2048,
    publicKeyEncoding:  { type: "pkcs1", format: "pem" },
    privateKeyEncoding: { type: "pkcs1", format: "pem" },
  });
  return { publicKey, privateKey };
}

function generateVoterCredential(voterId) {
  const voterSecret    = crypto.randomBytes(32).toString("hex");
  const credentialHash = deriveCredentialHash(voterId, voterSecret);
  return { voterSecret, credentialHash };
}

function deriveCredentialHash(voterId, voterSecret) {
  return "0x" + crypto.createHash("sha256").update(voterId + ":" + voterSecret).digest("hex");
}

function deriveNullifierHash(voterSecret, electionAddress) {
  return "0x" + crypto.createHash("sha256").update(voterSecret + ":" + electionAddress.toLowerCase()).digest("hex");
}

function signCredential(credentialHash, privateKeyPem) {
  const sign = crypto.createSign("SHA256");
  sign.update(credentialHash);
  sign.end();
  return sign.sign(privateKeyPem, "hex");
}

function verifyCredential(credentialHash, signature, publicKeyPem) {
  const verify = crypto.createVerify("SHA256");
  verify.update(credentialHash);
  verify.end();
  return verify.verify(publicKeyPem, signature, "hex");
}

module.exports = { generateAuthorityKeypair, generateVoterCredential, deriveCredentialHash, deriveNullifierHash, signCredential, verifyCredential };
