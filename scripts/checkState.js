const { ethers } = require("hardhat");
const fs = require("fs");

async function main() {
  if (!fs.existsSync("deployment.json")) return console.log("No deployment file found.");
  const deployment = JSON.parse(fs.readFileSync("deployment.json", "utf8"));
  
  const em = await ethers.getContractAt("ElectionManager", deployment.ElectionManager);
  const bb = await ethers.getContractAt("BallotBox", deployment.BallotBox);

  const currentPhase = await em.currentPhase();
  const voterHash = ethers.keccak256(ethers.toUtf8Bytes("voter1:secret"));
  const isRegistered = await em.isRegistered(voterHash);

  console.log("\n📊 CURRENT ON-CHAIN CONTRACT STATE:");
  console.log(`  > ElectionManager Address: ${deployment.ElectionManager}`);
  console.log(`  > BallotBox Linked EM:     ${await bb.electionManager()}`);
  console.log(`  > Current Phase Integer:   ${currentPhase.toString()} (Expected: 1 for Voting)`);
  console.log(`  > Voter Registered?        ${isRegistered}`);
}

main().catch(error => { console.error(error); });
