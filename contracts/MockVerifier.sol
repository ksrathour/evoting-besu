// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract MockVerifier {
    // Returns true for any input so unit tests can evaluate state logic smoothly
    function verifyProof(
        uint256[2] memory,
        uint256[2][2] memory,
        uint256[2] memory,
        uint256[14] memory
    ) public pure returns (bool) {
        return true;
    }

    // Dynamic array overload for broad compatibility across test definitions
    function verifyProof(
        uint256[2] memory,
        uint256[2][2] memory,
        uint256[2] memory,
        uint256[] memory
    ) public pure returns (bool) {
        return true;
    }
}
