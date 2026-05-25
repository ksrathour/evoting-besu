/**
 * elgamal.js — ElGamal encryption on BN254 (alt_bn128)
 * Pure BigInt implementation, no external dependencies.
 *
 * BN254 curve:  y² = x³ + 3  (mod p)
 * Used by Ethereum's ecAdd/ecMul/ecPairing precompiles.
 */
"use strict";

const crypto = require("crypto");

// ── BN254 curve parameters ─────────────────────────────────────────────────
const p  = 21888242871839275222246405745257275088696311157297823662689037894645226208583n;
const r  = 21888242871839275222246405745257275088548364400416034343698204186575808495617n;
const Gx = 1n;
const Gy = 2n;
const G  = [Gx, Gy];       // Generator point
const INF = null;            // Point at infinity (identity element)

// ── Field arithmetic (mod p) ───────────────────────────────────────────────
const modp  = x  => ((x % p) + p) % p;
const modr  = x  => ((x % r) + r) % r;

function fieldPow(base, exp, mod) {
  let result = 1n;
  base = ((base % mod) + mod) % mod;
  while (exp > 0n) {
    if (exp & 1n) result = result * base % mod;
    base = base * base % mod;
    exp >>= 1n;
  }
  return result;
}

// Modular inverse via Fermat's little theorem (p is prime)
const fieldInv = a => fieldPow(modp(a), p - 2n, p);

// ── Elliptic curve point arithmetic ────────────────────────────────────────

/** Add two G1 points (Weierstrass short form). */
function pointAdd(P, Q) {
  if (P === INF) return Q;
  if (Q === INF) return P;
  const [x1, y1] = P;
  const [x2, y2] = Q;

  if (x1 === x2) {
    if (modp(y1 + y2) === 0n) return INF;        // P + (-P) = ∞
    // Point doubling: m = 3x₁² / 2y₁
    const m  = modp(3n * x1 % p * x1 % p * fieldInv(2n * y1));
    const x3 = modp(m * m - 2n * x1);
    const y3 = modp(m * (x1 - x3) - y1);
    return [x3, y3];
  }

  // Point addition: m = (y₂ - y₁) / (x₂ - x₁)
  const m  = modp((y2 - y1) * fieldInv(x2 - x1));
  const x3 = modp(m * m - x1 - x2);
  const y3 = modp(m * (x1 - x3) - y1);
  return [x3, y3];
}

/** Scalar multiplication k·P using double-and-add. */
function pointMul(P, k) {
  k = modr(k);
  let result = INF;
  let addend = P;
  while (k > 0n) {
    if (k & 1n) result = pointAdd(result, addend);
    addend = pointAdd(addend, addend);
    k >>= 1n;
  }
  return result;
}

const pointNeg = ([x, y]) => [x, modp(-y)];
const pointSub = (P, Q)   => pointAdd(P, pointNeg(Q));
const pointEq  = (P, Q)   => {
  if (P === INF && Q === INF) return true;
  if (P === INF || Q === INF) return false;
  return P[0] === Q[0] && P[1] === Q[1];
};

// ── Random scalar generation ───────────────────────────────────────────────
function randomScalar() {
  // Generate a uniform random scalar in [1, r-1]
  let k;
  do { k = BigInt("0x" + crypto.randomBytes(32).toString("hex")); }
  while (k === 0n || k >= r);
  return k;
}

// ── Key generation ─────────────────────────────────────────────────────────
/**
 * Generate an ElGamal election keypair.
 * @returns {{ sk: bigint, pk: [bigint, bigint] }}
 */
function generateKeypair() {
  const sk = randomScalar();
  const pk = pointMul(G, sk);
  return { sk, pk };
}

// ── Encryption ─────────────────────────────────────────────────────────────
/**
 * Encrypt a ballot using ElGamal.
 * For each candidate i: C1 = r·G,  C2 = r·pk + v·G  (v=1 if chosen, else 0)
 * @returns {Array<{C1, C2, r}>}
 */
function encryptBallot(candidateIndex, candidateCount, pk) {
  return Array.from({ length: candidateCount }, (_, i) => {
    const v  = i === candidateIndex ? 1n : 0n;
    const rf = randomScalar();
    const C1 = pointMul(G, rf);
    const C2 = v === 1n
      ? pointAdd(pointMul(pk, rf), G)
      : pointMul(pk, rf);
    return { C1, C2, r: rf };
  });
}

/** Flatten ciphertexts for BallotBox.submitBallot uint256[] parameter. */
function ciphertextsToCalldata(ciphertexts) {
  return ciphertexts.flatMap(({ C1, C2 }) => [C1[0], C1[1], C2[0], C2[1]]);
}

// ── Decryption ─────────────────────────────────────────────────────────────
/**
 * Decrypt the accumulated ciphertext for one candidate.
 * M = ΣC2 − sk·ΣC1 = Σ(vᵢ)·G  →  solve DLog by brute force.
 */
function decryptTally(C1acc, C2acc, sk, maxVoters = 10000) {
  // Handle zero accumulator (no votes)
  if (C1acc === INF || (C1acc[0] === 0n && C1acc[1] === 0n)) return 0;

  const skC1 = pointMul(C1acc, sk);
  const M    = pointSub(C2acc, skC1);

  if (M === INF) return 0;

  // Brute-force DLog: find k such that k·G = M
  let cur = G;
  for (let k = 1; k <= maxVoters; k++) {
    if (pointEq(cur, M)) return k;
    cur = pointAdd(cur, G);
  }
  throw new Error(`DLog unsolvable within ${maxVoters} steps`);
}

/** Parse raw uint256 contract values into a point. */
function parseAccumulatedCiphertext(c1x, c1y, c2x, c2y) {
  // BigInt from ethers returns bigint; handle zero (identity) case
  const C1 = (c1x === 0n && c1y === 0n) ? INF : [c1x, c1y];
  const C2 = (c2x === 0n && c2y === 0n) ? INF : [c2x, c2y];
  return { C1, C2 };
}

/** Pretty-print a ciphertext. */
function formatCiphertext({ C1, C2 }) {
  const fmt = pt => pt === INF ? "(∞)" :
    `(${pt[0].toString(16).slice(0,12)}…, ${pt[1].toString(16).slice(0,12)}…)`;
  return { C1: fmt(C1), C2: fmt(C2) };
}

module.exports = {
  G, p, r,
  generateKeypair,
  encryptBallot,
  ciphertextsToCalldata,
  decryptTally,
  parseAccumulatedCiphertext,
  formatCiphertext,
  pointAdd, pointMul, pointNeg, pointSub, pointEq, // exported for testing
};
