const { ethers } = require("hardhat");
const fs = require("fs");

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log(`\nDeploying contracts with account: ${deployer.address}`);

  // 1. Deploy the real Groth16 SnarkJS Verifier
  const VerifierFactory = await ethers.getContractFactory("Groth16Verifier");
  const verifier = await VerifierFactory.deploy();
  await verifier.waitForDeployment();
  const verifierAddress = await verifier.getAddress();
  console.log(`✅ Groth16Verifier deployed to: ${verifierAddress}`);

  // 2. Deploy the ElectionManager State Machine
  const candidates = ["Alice", "Bob", "Carol"];
  const EMFactory = await ethers.getContractFactory("ElectionManager");
  const electionManager = await EMFactory.deploy("General Election", candidates);
  await electionManager.waitForDeployment();
  const emAddress = await electionManager.getAddress();
  console.log(`✅ ElectionManager deployed to: ${emAddress}`);

  // 3. Deploy the BallotBox
  const BBFactory = await ethers.getContractFactory("BallotBox");
  const ballotBox = await BBFactory.deploy(verifierAddress, emAddress);
  await ballotBox.waitForDeployment();
  const bbAddress = await ballotBox.getAddress();
  console.log(`✅ BallotBox deployed to: ${bbAddress}`);

  // 4. Save structured metadata map out to deployment.json
  const deploymentData = {
    Verifier: verifierAddress,
    MockVerifier: verifierAddress, 
    ElectionManager: emAddress,
    BallotBox: bbAddress,
    candidates: candidates
  };
  
  fs.writeFileSync("deployment.json", JSON.stringify(deploymentData, null, 2));
  console.log("📝 Saved layout properties to deployment.json");

  // 5. FIX: Pass the voter identification hash inside a proper array literal block
  const voterHash = ethers.keccak256(ethers.toUtf8Bytes("voter1:secret"));
  const regTx = await electionManager.registerVoters([voterHash]);
  await regTx.wait();
  console.log(`👤 Registered test voter identification array on-chain successfully!`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
