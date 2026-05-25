require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

module.exports = {
  solidity: {
    version: "0.8.19",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200
      },
      // FIX: Enable the Yul intermediate representation compilation pipeline to solve stack limits
      viaIR: true
    },
  },
  networks: {
    hardhat: { chainId: 1337 },
    besu_local: {
      url: process.env.BESU_RPC_URL || "http://127.0.0.1:8545",
      chainId: 1337,
      accounts: process.env.DEPLOYER_PRIVATE_KEY ? [process.env.DEPLOYER_PRIVATE_KEY] : [],
      gasPrice: 0,
      gas: 15000000, // Slightly expanded to manage complex pairing loops easily
    },
  },
};
