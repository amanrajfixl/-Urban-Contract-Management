const { ethers } = require('ethers');
const fs = require('fs');
const path = require('path');

let provider;
let contract;
let contractAddress;

const initializeBlockchain = () => {
  try {
    const rpcUrl = process.env.BLOCKCHAIN_RPC_URL || 'http://127.0.0.1:8545';
    provider = new ethers.JsonRpcProvider(rpcUrl);

    contractAddress = process.env.CONTRACT_ADDRESS;
    
    if (!contractAddress) {
      console.warn('CONTRACT_ADDRESS not set in environment variables');
      return;
    }

    const abiPath = path.join(__dirname, '..', '..', 'blockchain', 'deployments', 'ContractManager.abi.json');
    
    if (!fs.existsSync(abiPath)) {
      console.warn('Contract ABI not found. Please deploy the contract first.');
      return;
    }

    const contractABI = JSON.parse(fs.readFileSync(abiPath, 'utf8'));
    contract = new ethers.Contract(contractAddress, contractABI, provider);

    console.log('Blockchain service initialized');
    console.log('Contract address:', contractAddress);
  } catch (error) {
    console.error('Blockchain initialization error:', error);
  }
};

const getContract = () => {
  if (!contract) {
    throw new Error('Blockchain not initialized');
  }
  return contract;
};

const getProvider = () => {
  if (!provider) {
    throw new Error('Provider not initialized');
  }
  return provider;
};

const getContractWithSigner = (privateKey) => {
  if (!contract) {
    throw new Error('Blockchain not initialized');
  }
  const wallet = new ethers.Wallet(privateKey, provider);
  return contract.connect(wallet);
};

const listenToEvents = (eventName, callback) => {
  if (!contract) {
    console.warn('Cannot listen to events: contract not initialized');
    return;
  }

  contract.on(eventName, (...args) => {
    callback(...args);
  });
};

const getContractData = async (contractId) => {
  try {
    const contractData = await contract.getContract(contractId);
    const milestones = await contract.getMilestones(contractId);

    return {
      id: Number(contractData[0]),
      title: contractData[1],
      description: contractData[2],
      totalBudget: ethers.formatEther(contractData[3]),
      paidAmount: ethers.formatEther(contractData[4]),
      contractor: contractData[5],
      startDate: Number(contractData[6]),
      endDate: Number(contractData[7]),
      status: Number(contractData[8]),
      createdBy: contractData[9],
      createdAt: Number(contractData[10]),
      milestones: milestones.map(m => ({
        description: m.description,
        paymentAmount: ethers.formatEther(m.paymentAmount),
        deadline: Number(m.deadline),
        isCompleted: m.isCompleted,
        isApproved: m.isApproved
      }))
    };
  } catch (error) {
    console.error('Get contract data error:', error);
    throw error;
  }
};

const getAllContractIds = async () => {
  try {
    const ids = await contract.getAllContracts();
    return ids.map(id => Number(id));
  } catch (error) {
    console.error('Get all contracts error:', error);
    throw error;
  }
};

const getContractsByStatus = async (status) => {
  try {
    const ids = await contract.getContractsByStatus(status);
    return ids.map(id => Number(id));
  } catch (error) {
    console.error('Get contracts by status error:', error);
    throw error;
  }
};

module.exports = {
  initializeBlockchain,
  getContract,
  getProvider,
  getContractWithSigner,
  listenToEvents,
  getContractData,
  getAllContractIds,
  getContractsByStatus,
  contractAddress
};
