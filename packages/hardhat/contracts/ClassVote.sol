// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract ClassVote {
    uint256 private inFavor;
    uint256 private opposed;
    mapping(address => bool) public hasVoted;

    event Voted(address indexed voter, bool support);

    function results() external view returns (uint256, uint256) {
        return (inFavor, opposed);
    }

    function vote(bool support) external {
        require(!hasVoted[msg.sender], "Already voted");
        hasVoted[msg.sender] = true;
        if (support) {
            inFavor++;
        } else {
            opposed++;
        }
        emit Voted(msg.sender, support);
    }
}
