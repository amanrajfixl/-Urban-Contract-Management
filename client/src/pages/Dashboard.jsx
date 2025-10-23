import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useReadContract } from 'wagmi';
import { formatEther } from 'viem';

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS;
const CONTRACT_ABI = [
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
  }
];

const Dashboard = () => {
  const { user } = useAuth();
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  // Fetch all contract IDs from blockchain
  const { data: contractIds, isLoading: idsLoading, refetch } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'getAllContracts',
  });

  useEffect(() => {
    if (contractIds && !idsLoading) {
      fetchContractDetails();
    }
  }, [contractIds, idsLoading, filter]);

  const fetchContractDetails = async () => {
    if (!contractIds || contractIds.length === 0) {
      setContracts([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const { createPublicClient, http } = await import('viem');
      const { sepolia } = await import('viem/chains');
      
      const client = createPublicClient({
        chain: sepolia,
        transport: http()
      });

      const contractPromises = contractIds.map(async (id) => {
        try {
          const contractData = await client.readContract({
            address: CONTRACT_ADDRESS,
            abi: CONTRACT_ABI,
            functionName: 'getContract',
            args: [id]
          });

          const milestones = await client.readContract({
            address: CONTRACT_ADDRESS,
            abi: CONTRACT_ABI,
            functionName: 'getMilestones',
            args: [id]
          });

          return {
            id: Number(contractData[0]),
            title: contractData[1],
            description: contractData[2],
            totalBudget: formatEther(contractData[3]),
            paidAmount: formatEther(contractData[4]),
            contractor: contractData[5],
            startDate: Number(contractData[6]),
            endDate: Number(contractData[7]),
            status: Number(contractData[8]),
            createdBy: contractData[9],
            createdAt: Number(contractData[10]),
            milestones: milestones.map(m => ({
              description: m.description,
              paymentAmount: formatEther(m.paymentAmount),
              deadline: Number(m.deadline),
              isCompleted: m.isCompleted,
              isApproved: m.isApproved
            }))
          };
        } catch (error) {
          console.error(`Error fetching contract ${id}:`, error);
          return null;
        }
      });

      const allContracts = await Promise.all(contractPromises);
      const validContracts = allContracts.filter(c => c !== null);

      // Apply filter
      const statusMap = {
        all: null,
        pending: 0,
        active: 1,
        completed: 2,
        cancelled: 3,
      };

      const filtered = statusMap[filter] === null 
        ? validContracts 
        : validContracts.filter(c => c.status === statusMap[filter]);

      setContracts(filtered);
    } catch (error) {
      console.error('Failed to fetch contracts:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      0: { label: 'Pending', color: 'bg-yellow-100 text-yellow-800' },
      1: { label: 'Active', color: 'bg-blue-100 text-blue-800' },
      2: { label: 'Completed', color: 'bg-green-100 text-green-800' },
      3: { label: 'Cancelled', color: 'bg-red-100 text-red-800' },
    };
    const config = statusConfig[status] || statusConfig[0];
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium ${config.color}`}>
        {config.label}
      </span>
    );
  };

  const formatDate = (timestamp) => {
    return new Date(timestamp * 1000).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div>
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-sm sm:text-base text-gray-700">
          Welcome back, {user?.name || user?.walletAddress?.slice(0, 10)}
        </p>
      </div>

      <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-6 mb-6">
        <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between">
          <div className="flex flex-wrap gap-2 items-center">
            {['all', 'pending', 'active', 'completed', 'cancelled'].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-3 sm:px-4 py-2 rounded-lg sm:rounded-xl text-sm font-medium transition-all shadow-sm ${
                  filter === status
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-gray-100 text-gray-800 hover:bg-gray-200 hover:shadow'
                }`}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
            <button
              onClick={() => refetch()}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-all"
              title="Refresh contracts"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          </div>

          {user?.role === 'GovernmentAuthority' && (
            <Link
              to="/contracts/create"
              className="px-6 py-2 bg-blue-600 text-white rounded-lg sm:rounded-xl font-medium hover:bg-blue-700 transition-all shadow-lg hover:shadow-xl text-center"
            >
              + Create Contract
            </Link>
          )}
        </div>
      </div>

      {(loading || idsLoading) ? (
        <div className="flex flex-col items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-gray-600 text-sm">Loading contracts from blockchain...</p>
        </div>
      ) : contracts.length === 0 ? (
        <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg p-8 sm:p-12 text-center">
          <p className="text-gray-600 text-base sm:text-lg">No contracts found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {contracts.map((contract) => (
            <Link
              key={contract.id}
              to={`/contracts/${contract.id}`}
              className="bg-white rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-6 hover:shadow-xl transition-all"
            >
              <div className="flex justify-between items-start mb-4 gap-2">
                <h3 className="text-lg sm:text-xl font-bold text-gray-900 line-clamp-2 flex-1">
                  {contract.title}
                </h3>
                {getStatusBadge(contract.status)}
              </div>

              <p className="text-gray-700 text-sm mb-4 line-clamp-2">
                {contract.description}
              </p>

              <div className="space-y-2 text-xs sm:text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Budget:</span>
                  <span className="font-medium text-gray-900">{contract.totalBudget} ETH</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Paid:</span>
                  <span className="font-medium text-gray-900">{contract.paidAmount} ETH</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Contractor:</span>
                  <span className="font-mono text-xs text-gray-900">
                    {contract.contractor.slice(0, 6)}...{contract.contractor.slice(-4)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Timeline:</span>
                  <span className="text-gray-900 text-xs">
                    {formatDate(contract.startDate)} - {formatDate(contract.endDate)}
                  </span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm text-gray-600">
                    {contract.milestones?.length || 0} Milestones
                  </span>
                  <span className="text-blue-600 font-medium text-xs sm:text-sm">
                    View Details →
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
