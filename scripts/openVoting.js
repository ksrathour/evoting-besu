const { ethers } = require("hardhat");
const fs = require("fs");

async function main() {
  if (!fs.existsSync("deployment.json")) {
    throw new Error("deployment.json not found! Run the deployment script first.");
  }
  const deployment = JSON.parse(fs.readFileSync("deployment.json", "utf8"));
  const em = await ethers.getContractAt("ElectionManager", deployment.ElectionManager);

  console.log("Advancing phase: Opening voting channel...");
  const tx = await em.openVoting();
  await tx.wait();
  
  console.log("✅ Voting is now officially open on-chain!");
}

main().catch(error => { console.error(error); process.exitCode = 1; });
