require("@nomicfoundation/hardhat-toolbox");
require('dotenv').config();
const SEPOLIA_RPC_URL = 'https://eth-sepolia.g.alchemy.com/v2/RwPQIIBvapsPoG6PmE5mG';
const PRIVATE_KEY = '26f132fd3c22733dcd98332004354ab964b7465e8b3f22a14c91ae2a059e61e3';

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: {
    hardhat: {
      chainId: 1337,
    },
    localhost: {
      url: "http://127.0.0.1:8545",
      chainId: 1337,
    },
    sepolia: {
      url: SEPOLIA_RPC_URL,
      accounts: PRIVATE_KEY ? [PRIVATE_KEY] : [],
      chainId: 11155111,
    },
  },
  gasReporter: {
    enabled: process.env.REPORT_GAS !== undefined,
    currency: "USD",
  },
  etherscan: {
    apiKey: {
      sepolia: process.env.ETHERSCAN_API_KEY || process.env.ETHERSCAN_API_KEY,
    },
  },
};
