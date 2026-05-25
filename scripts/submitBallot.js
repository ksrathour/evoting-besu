const { ethers } = require("hardhat");
const fs = require("fs");
const snarkjs = require("snarkjs");
const { pointMul, G, encryptBallot, ciphertextsToCalldata } = require("../lib/elgamal");

async function main() {
  if (!fs.existsSync("deployment.json")) {
    throw new Error("deployment.json not found! Run deployment script first.");
  }
  const deployment = JSON.parse(fs.readFileSync("deployment.json", "utf8"));
  const bb = await ethers.getContractAt("BallotBox", deployment.BallotBox);
  const em = await ethers.getContractAt("ElectionManager", deployment.ElectionManager);

  const hashA = ethers.keccak256(ethers.toUtf8Bytes("voter1"));
  const hashB = ethers.keccak256(ethers.toUtf8Bytes("voter1:secret"));
  
  const isARegistered = await em.isRegistered(hashA);
  const isBRegistered = await em.isRegistered(hashB);
  
  let finalCredentialHash = hashA;
  console.log(`\n🕵️ Identity Check:`);
  console.log(`  > Is "voter1" registered on-chain? ${isARegistered}`);
  console.log(`  > Is "voter1:secret" registered on-chain? ${isBRegistered}`);

  if (isBRegistered) {
    finalCredentialHash = hashB;
  }

  const nullifierHash = ethers.keccak256(ethers.toUtf8Bytes(process.env.REVOTE === "true" ? "voter1:nullifier_2" : "voter1:nullifier_1"));
  const candidateTargetIndex = 0; 
  const totalCandidates = deployment.candidates.length;

  const authorityPrivateKey = 0x8f2a55949038a9610f50fb23b5883af3b4ecb3c3bb792cbcefbd1542c692be63n;
  const electionPublicKey = pointMul(G, authorityPrivateKey);

  console.log(`\nEncrypting ballot layout...`);
  const encryptedBallotData = encryptBallot(candidateTargetIndex, totalCandidates, electionPublicKey);
  const flatCalldataCiphertexts = ciphertextsToCalldata(encryptedBallotData);

  console.log("Generating Groth16 Zero-Knowledge Proof via SnarkJS...");
  const circuitInputs = {
    votes: [1, 0, 0],
    r: encryptedBallotData.map(c => c.r.toString()),
    sk: authorityPrivateKey.toString(),
    pk: [electionPublicKey[0].toString(), electionPublicKey[1].toString()],
    C1: encryptedBallotData.map(c => [c.C1[0].toString(), c.C1[1].toString()]),
    C2: encryptedBallotData.map(c => [c.C2[0].toString(), c.C2[1].toString()])
  };

  const { proof, publicSignals } = await snarkjs.groth16.fullProve(
    circuitInputs,
    "zero-knowledge/ballot_js/ballot.wasm",
    "zero-knowledge/ballot_final.zkey"
  );

  const proofA = [BigInt(proof.pi_a[0]), BigInt(proof.pi_a[1])];
  const proofB = [
    [BigInt(proof.pi_b[0][1]), BigInt(proof.pi_b[0][0])],
    [BigInt(proof.pi_b[1][1]), BigInt(proof.pi_b[1][0])]
  ];
  const proofC = [BigInt(proof.pi_c[0]), BigInt(proof.pi_c[1])];
  const staticInputs = publicSignals.map(sig => BigInt(sig));

  console.log("Sending submitBallot transaction with Live ZKP to Besu...");
  
  try {
    const tx = await bb.submitBallot(
      finalCredentialHash,
      nullifierHash,
      flatCalldataCiphertexts,
      proofA,
      proofB,
      proofC,
      staticInputs,
      // FIX: Explicitly pass a manual gas limit pool allocation block to bypass RPC simulation loops
      { gasLimit: 5000000 }
    );
    console.log(`Transaction Hash Submitted: ${tx.hash}`);
    const receipt = await tx.wait();
    console.log(`\n✅ Ballot successfully written to block! Gas used: ${receipt.gasUsed.toString()}`);
  } catch (err) {
    console.log("\n❌ EVM Revert Intercepted:");
    console.log(`  > Message: ${err.message}`);
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
