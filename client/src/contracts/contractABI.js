export const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS;

export const CONTRACT_ABI = [
  {
    "inputs": [],
    "name": "getAllContracts",
    "outputs": [{ "internalType": "uint256[]", "name": "", "type": "uint256[]" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "uint256", "name": "_contractId", "type": "uint256" }],
    "name": "getContract",
    "outputs": [
      { "internalType": "uint256", "name": "id", "type": "uint256" },
      { "internalType": "string", "name": "title", "type": "string" },
      { "internalType": "string", "name": "description", "type": "string" },
      { "internalType": "uint256", "name": "totalBudget", "type": "uint256" },
      { "internalType": "uint256", "name": "paidAmount", "type": "uint256" },
      { "internalType": "address", "name": "contractor", "type": "address" },
      { "internalType": "uint256", "name": "startDate", "type": "uint256" },
      { "internalType": "uint256", "name": "endDate", "type": "uint256" },
      { "internalType": "uint8", "name": "status", "type": "uint8" },
      { "internalType": "address", "name": "createdBy", "type": "address" },
      { "internalType": "uint256", "name": "createdAt", "type": "uint256" }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "uint256", "name": "_contractId", "type": "uint256" }],
    "name": "getMilestones",
    "outputs": [
      {
        "components": [
          { "internalType": "string", "name": "description", "type": "string" },
          { "internalType": "uint256", "name": "paymentAmount", "type": "uint256" },
          { "internalType": "uint256", "name": "deadline", "type": "uint256" },
          { "internalType": "bool", "name": "isCompleted", "type": "bool" },
          { "internalType": "bool", "name": "isApproved", "type": "bool" }
        ],
        "internalType": "struct ContractManager.Milestone[]",
        "name": "",
        "type": "tuple[]"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "string", "name": "_title", "type": "string" },
      { "internalType": "string", "name": "_description", "type": "string" },
      { "internalType": "uint256", "name": "_totalBudget", "type": "uint256" },
      { "internalType": "address", "name": "_contractor", "type": "address" },
      { "internalType": "uint256", "name": "_startDate", "type": "uint256" },
      { "internalType": "uint256", "name": "_endDate", "type": "uint256" },
      { "internalType": "string[]", "name": "_milestoneDescriptions", "type": "string[]" },
      { "internalType": "uint256[]", "name": "_milestonePayments", "type": "uint256[]" },
      { "internalType": "uint256[]", "name": "_milestoneDeadlines", "type": "uint256[]" }
    ],
    "name": "createContract",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "uint256", "name": "_contractId", "type": "uint256" }],
    "name": "activateContract",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "uint256", "name": "_contractId", "type": "uint256" },
      { "internalType": "uint256", "name": "_milestoneIndex", "type": "uint256" }
    ],
    "name": "submitMilestone",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "uint256", "name": "_contractId", "type": "uint256" },
      { "internalType": "uint256", "name": "_milestoneIndex", "type": "uint256" }
    ],
    "name": "approveMilestone",
    "outputs": [],
    "stateMutability": "payable",
    "type": "function"
  }
];
