// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract ElectionManager {
    enum Phase { Registration, Voting, Ended }

    struct ElectionInfo {
        string  name;
        uint256 candidateCount;
        uint256 startTime;
        uint256 endTime;
    }

    address public immutable authority;
    Phase   public currentPhase;
    ElectionInfo public election;
    string[] public candidates;

    mapping(bytes32 => bool) public registeredCredentials;
    uint256 public registeredVoterCount;

    event PhaseAdvanced(Phase newPhase, uint256 timestamp);
    event VoterRegistered(bytes32 indexed credentialHash);

    modifier onlyAuthority() {
        require(msg.sender == authority, "ElectionManager: not authority");
        _;
    }
    modifier inPhase(Phase expected) {
        require(currentPhase == expected, "ElectionManager: wrong phase");
        _;
    }

    constructor(string memory electionName, string[] memory candidateNames) {
        require(candidateNames.length >= 2,  "need at least 2 candidates");
        require(candidateNames.length <= 16, "max 16 candidates");
        authority    = msg.sender;
        currentPhase = Phase.Registration;
        election.name           = electionName;
        election.candidateCount = candidateNames.length;
        for (uint256 i = 0; i < candidateNames.length; i++) {
            candidates.push(candidateNames[i]);
        }
    }

    function openVoting() external onlyAuthority inPhase(Phase.Registration) {
        require(registeredVoterCount > 0, "no voters registered");
        currentPhase       = Phase.Voting;
        election.startTime = block.timestamp;
        emit PhaseAdvanced(Phase.Voting, block.timestamp);
    }

    function closeVoting() external onlyAuthority inPhase(Phase.Voting) {
        currentPhase     = Phase.Ended;
        election.endTime = block.timestamp;
        emit PhaseAdvanced(Phase.Ended, block.timestamp);
    }

    function registerVoters(bytes32[] calldata credentialHashes)
        external onlyAuthority inPhase(Phase.Registration)
    {
        for (uint256 i = 0; i < credentialHashes.length; i++) {
            bytes32 ch = credentialHashes[i];
            require(ch != bytes32(0),           "zero credential");
            require(!registeredCredentials[ch], "already registered");
            registeredCredentials[ch] = true;
            registeredVoterCount++;
            emit VoterRegistered(ch);
        }
    }

    function isVotingOpen()               external view returns (bool)   { return currentPhase == Phase.Voting; }
    function isRegistered(bytes32 ch)     external view returns (bool)   { return registeredCredentials[ch]; }
    function getCandidateCount()          external view returns (uint256) { return candidates.length; }
    function getAllCandidates()           external view returns (string[] memory) { return candidates; }
    function getCandidate(uint256 index)  external view returns (string memory)  { return candidates[index]; }
}
