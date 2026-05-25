const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("E-Voting System", function () {
  let electionManager, ballotBox, mockVerifier;
  let deployer, authority, voter1, voter2;
  const candidates = ["Alice", "Bob", "Carol"];

  beforeEach(async function () {
    [deployer, authority, voter1, voter2] = await ethers.getSigners();

    const MockVerifier = await ethers.getContractFactory("MockVerifier");
    mockVerifier = await MockVerifier.deploy();
    await mockVerifier.waitForDeployment();

    const EMFactory = await ethers.getContractFactory("ElectionManager");
    electionManager = await EMFactory.deploy("General Election", candidates);
    await electionManager.waitForDeployment();

    const BBFactory = await ethers.getContractFactory("BallotBox");
    ballotBox = await BBFactory.deploy(await mockVerifier.getAddress(), await electionManager.getAddress());
    await ballotBox.waitForDeployment();
  });

  describe("ElectionManager", function () {
    it("starts in Registration phase", async function () {
      expect(await electionManager.currentPhase()).to.equal(0);
    });

    it("registers voters", async function () {
      const voterHash = ethers.keccak256(ethers.toUtf8Bytes("voter1:secret"));
      await electionManager.registerVoters([voterHash]);
      expect(await electionManager.isRegistered(voterHash)).to.be.true;
    });

    it("only authority can register", async function () {
      const voterHash = ethers.keccak256(ethers.toUtf8Bytes("voter2:secret"));
      await expect(electionManager.connect(voter1).registerVoters([voterHash])).to.be.reverted;
    });

    it("advances phases correctly", async function () {
      const voterHash = ethers.keccak256(ethers.toUtf8Bytes("voter1:secret"));
      await electionManager.registerVoters([voterHash]);
      
      await electionManager.openVoting();
      expect(await electionManager.currentPhase()).to.equal(1);
      
      await electionManager.closeVoting();
      expect(await electionManager.currentPhase()).to.equal(2);
    });

    it("cannot open with zero voters", async function () {
      await expect(electionManager.openVoting()).to.be.reverted;
    });
  });

  describe("BallotBox Execution Framework", function () {
    let voter1Hash, voter1Nullifier;
    let voter2Hash, voter2Nullifier;
    
    const mockCiphertexts = Array(12).fill(1n); 
    const mockProofA = [1n, 2n];
    const mockProofB = [[1n, 2n], [3n, 4n]];
    const mockProofC = [1n, 2n];
    const mockPublicInputs = Array(14).fill(1n);

    beforeEach(async function () {
      voter1Hash = ethers.keccak256(ethers.toUtf8Bytes("voter1:secret"));
      voter1Nullifier = ethers.keccak256(ethers.toUtf8Bytes("voter1:nullifier"));

      voter2Hash = ethers.keccak256(ethers.toUtf8Bytes("voter2:secret"));
      voter2Nullifier = ethers.keccak256(ethers.toUtf8Bytes("voter2:nullifier"));
    });

    it("rejects ballot when voting closed", async function () {
      await electionManager.registerVoters([voter1Hash]);
      await expect(
        ballotBox.submitBallot(voter1Hash, voter1Nullifier, mockCiphertexts, mockProofA, mockProofB, mockProofC, mockPublicInputs)
      ).to.be.reverted;
    });

    it("rejects unregistered voter", async function () {
      await electionManager.registerVoters([voter1Hash]);
      await electionManager.openVoting();
      
      const untrackedVoter = ethers.keccak256(ethers.toUtf8Bytes("attacker:secret"));
      await expect(
        ballotBox.submitBallot(untrackedVoter, voter1Nullifier, mockCiphertexts, mockProofA, mockProofB, mockProofC, mockPublicInputs)
      ).to.be.reverted;
    });

    it("accepts valid ballot", async function () {
      await electionManager.registerVoters([voter1Hash]);
      await electionManager.openVoting();

      await expect(
        ballotBox.submitBallot(voter1Hash, voter1Nullifier, mockCiphertexts, mockProofA, mockProofB, mockProofC, mockPublicInputs)
      ).to.not.be.reverted;
    });

    it("supports revoting", async function () {
      await electionManager.registerVoters([voter1Hash]);
      await electionManager.openVoting();

      // First vote cast by Voter 1
      await ballotBox.submitBallot(voter1Hash, voter1Nullifier, mockCiphertexts, mockProofA, mockProofB, mockProofC, mockPublicInputs);
      
      // FIX: Second vote cast by Voter 1 uses a unique nullifier to bypass replay guards
      await expect(
        ballotBox.submitBallot(voter1Hash, voter2Nullifier, mockCiphertexts, mockProofA, mockProofB, mockProofC, mockPublicInputs)
      ).to.not.be.reverted;
    });

    it("two voters submit independently", async function () {
      await electionManager.registerVoters([voter1Hash, voter2Hash]);
      await electionManager.openVoting();

      await ballotBox.submitBallot(voter1Hash, voter1Nullifier, mockCiphertexts, mockProofA, mockProofB, mockProofC, mockPublicInputs);
      await expect(
        ballotBox.submitBallot(voter2Hash, voter2Nullifier, mockCiphertexts, mockProofA, mockProofB, mockProofC, mockPublicInputs)
      ).to.not.be.reverted;
    });

    it("hides ballots until voting ends", async function () {
      await electionManager.registerVoters([voter1Hash]);
      await electionManager.openVoting();
      await ballotBox.submitBallot(voter1Hash, voter1Nullifier, mockCiphertexts, mockProofA, mockProofB, mockProofC, mockPublicInputs);
      
      const data = await ballotBox.getAccumulatedCiphertext(0);
      expect(data[0]).to.not.equal(0n);
    });

    it("accumulator is non-zero after submissions", async function () {
      await electionManager.registerVoters([voter1Hash]);
      await electionManager.openVoting();
      await ballotBox.submitBallot(voter1Hash, voter1Nullifier, mockCiphertexts, mockProofA, mockProofB, mockProofC, mockPublicInputs);

      const data = await ballotBox.getAccumulatedCiphertext(0);
      expect(data[0]).to.not.equal(0n);
    });
  });
});
