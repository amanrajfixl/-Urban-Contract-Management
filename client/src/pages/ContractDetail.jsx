import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { formatEther, parseEther } from 'viem';

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS;
const CONTRACT_ABI = [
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

const ContractDetail = () => {
  const { contractId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { address, isConnected } = useAccount();
  const [contract, setContract] = useState(null);
  const [error, setError] = useState('');

  // Wallet transaction hooks
  const { writeContract, data: hash, isPending, error: writeError } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  // Fetch contract data from blockchain
  const { data: contractData, isLoading: contractLoading, refetch: refetchContract } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'getContract',
    args: [BigInt(contractId)]
  });

  const { data: milestonesData, isLoading: milestonesLoading, refetch: refetchMilestones } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'getMilestones',
    args: [BigInt(contractId)]
  });

  const loading = contractLoading || milestonesLoading;

  useEffect(() => {
    if (contractData && milestonesData) {
      setContract({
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
        milestones: milestonesData.map(m => ({
          description: m.description,
          paymentAmount: formatEther(m.paymentAmount),
          deadline: Number(m.deadline),
          isCompleted: m.isCompleted,
          isApproved: m.isApproved
        }))
      });
    }
  }, [contractData, milestonesData]);

  const fetchContract = () => {
    refetchContract();
    refetchMilestones();
  };

  const handleActivate = () => {
    if (!isConnected) {
      setError('Please connect your wallet');
      return;
    }

    setError('');
    writeContract({
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: 'activateContract',
      args: [BigInt(contractId)]
    });
  };

  const handleSubmitMilestone = (index) => {
    if (!isConnected) {
      setError('Please connect your wallet');
      return;
    }

    setError('');
    writeContract({
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: 'submitMilestone',
      args: [BigInt(contractId), BigInt(index)]
    });
  };

  const handleApproveMilestone = (index, amount) => {
    if (!isConnected) {
      setError('Please connect your wallet');
      return;
    }

    setError('');
    writeContract({
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: 'approveMilestone',
      args: [BigInt(contractId), BigInt(index)],
      value: parseEther(amount.toString())
    });
  };

  // Refresh contract data after successful transaction
  useEffect(() => {
    if (isSuccess) {
      setTimeout(() => {
        fetchContract();
      }, 2000);
    }
  }, [isSuccess]);



  const getStatusBadge = (status) => {
    const statusConfig = {
      0: { label: 'Pending', color: 'bg-yellow-100 text-yellow-800' },
      1: { label: 'Active', color: 'bg-blue-100 text-blue-800' },
      2: { label: 'Completed', color: 'bg-green-100 text-green-800' },
      3: { label: 'Cancelled', color: 'bg-red-100 text-red-800' },
    };
    const config = statusConfig[status] || statusConfig[0];
    return (
      <span className={`px-4 py-2 rounded-xl text-sm font-medium ${config.color}`}>
        {config.label}
      </span>
    );
  };

  const formatDate = (timestamp) => {
    return new Date(timestamp * 1000).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const calculateProgress = () => {
    if (!contract?.milestones?.length) return 0;
    const approved = contract.milestones.filter(m => m.isApproved).length;
    return (approved / contract.milestones.length) * 100;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!contract) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 text-lg">Contract not found</p>
        <button
          onClick={() => navigate('/dashboard')}
          className="mt-4 text-primary-600 hover:text-primary-700 font-medium"
        >
          ← Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto pt-10">
      <button
        onClick={() => navigate('/dashboard')}
        className="mb-6 text-blue-600 hover:text-blue-700 font-medium flex items-center"
      >
        ← Back to Dashboard
      </button>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl">
          {error}
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-lg p-8 mb-6">
        <div className="flex flex-col sm:flex-row justify-between items-start mb-6 gap-4">
          <div className="flex-1">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">{contract.title}</h1>
            <p className="text-sm sm:text-base text-gray-700">{contract.description}</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            {getStatusBadge(contract.status)}
            {contract.status === 0 && user?.role === 'GovernmentAuthority' && (
              <button
                onClick={handleActivate}
                disabled={isPending || isConfirming}
                className="px-4 py-2 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50"
              >
                {isPending || isConfirming ? 'Processing...' : 'Activate Contract'}
              </button>
            )}
          </div>
        </div>

        {/* Status Information for Contractor */}
        {user?.walletAddress?.toLowerCase() === contract.contractor.toLowerCase() && (
          <div className={`mb-6 p-4 rounded-xl border-2 ${contract.status === 0
            ? 'bg-yellow-50 border-yellow-200'
            : contract.status === 1
              ? 'bg-blue-50 border-blue-200'
              : 'bg-gray-50 border-gray-200'
            }`}>
            <p className="font-medium text-gray-900 mb-1">
              {contract.status === 0 && '⏳ Waiting for Contract Activation'}
              {contract.status === 1 && '✅ Contract is Active - You can submit milestones'}
              {contract.status === 2 && '🎉 Contract Completed'}
              {contract.status === 3 && '❌ Contract Cancelled'}
            </p>
            <p className="text-sm text-gray-700">
              {contract.status === 0 && 'The government authority needs to activate this contract before you can start submitting milestones.'}
              {contract.status === 1 && 'You can now submit completed milestones for approval and payment.'}
              {contract.status === 2 && 'All milestones have been completed and approved.'}
              {contract.status === 3 && 'This contract has been cancelled.'}
            </p>
          </div>
        )}

        {/* Status Information for Government Authority */}
        {user?.role === 'GovernmentAuthority' && contract.status === 0 && (
          <div className="mb-6 p-4 rounded-xl border-2 bg-blue-50 border-blue-200">
            <p className="font-medium text-gray-900 mb-1">
              🔔 Action Required: Activate Contract
            </p>
            <p className="text-sm text-gray-700">
              Click the "Activate Contract" button above to allow the contractor to start working and submitting milestones.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Total Budget:</span>
              <span className="font-bold text-gray-900">{contract.totalBudget} ETH</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Paid Amount:</span>
              <span className="font-bold text-green-600">{contract.paidAmount} ETH</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Remaining:</span>
              <span className="font-bold text-gray-900">
                {(parseFloat(contract.totalBudget) - parseFloat(contract.paidAmount)).toFixed(4)} ETH
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
              <span className="text-gray-600 text-sm sm:text-base">Contractor:</span>
              <div className="flex flex-col items-start sm:items-end">
                <span className="font-mono text-xs sm:text-sm text-gray-900 break-all">
                  {contract.contractor}
                </span>
                {user?.walletAddress?.toLowerCase() === contract.contractor.toLowerCase() && (
                  <span className="text-xs text-blue-600 font-medium mt-1">
                    (You are the contractor)
                  </span>
                )}
              </div>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 text-sm sm:text-base">Start Date:</span>
              <span className="text-gray-900 text-sm sm:text-base">{formatDate(contract.startDate)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 text-sm sm:text-base">End Date:</span>
              <span className="text-gray-900 text-sm sm:text-base">{formatDate(contract.endDate)}</span>
            </div>
          </div>
        </div>

        <div className="mb-2">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-gray-600">Progress</span>
            <span className="font-medium text-gray-900">{calculateProgress().toFixed(0)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-primary-600 h-3 rounded-full transition-all duration-300"
              style={{ width: `${calculateProgress()}%` }}
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Milestones</h2>

          {/* Contract Lifecycle Info */}
          <div className="text-xs sm:text-sm text-gray-600 bg-gray-50 px-4 py-2 rounded-lg">
            <p className="font-medium text-gray-900 mb-1">Contract Lifecycle:</p>
            <p>Pending → Active → Completed</p>
          </div>
        </div>

        <div className="space-y-4">
          {contract.milestones?.map((milestone, index) => (
            <div
              key={index}
              className={`p-6 rounded-xl border-2 ${milestone.isApproved
                ? 'border-green-200 bg-green-50'
                : milestone.isCompleted
                  ? 'border-yellow-200 bg-yellow-50'
                  : 'border-gray-200 bg-white'
                }`}
            >
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900 mb-1">
                    Milestone {index + 1}: {milestone.description}
                  </h3>
                  <div className="flex gap-4 text-sm text-gray-600">
                    <span>Payment: {milestone.paymentAmount} ETH</span>
                    <span>Deadline: {formatDate(milestone.deadline)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {milestone.isApproved ? (
                    <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                      ✓ Approved
                    </span>
                  ) : milestone.isCompleted ? (
                    <>
                      <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-medium">
                        Pending Approval
                      </span>
                      {user?.role === 'GovernmentAuthority' && contract.status === 1 && (
                        <button
                          onClick={() => handleApproveMilestone(index, milestone.paymentAmount)}
                          disabled={isPending || isConfirming}
                          className="px-4 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50"
                        >
                          {isPending || isConfirming ? 'Processing...' : 'Approve & Pay'}
                        </button>
                      )}
                    </>
                  ) : (
                    <>
                      <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-sm font-medium">
                        Not Submitted
                      </span>
                      {user?.walletAddress?.toLowerCase() === contract.contractor.toLowerCase() &&
                        contract.status === 1 && (
                          <button
                            onClick={() => handleSubmitMilestone(index)}
                            disabled={isPending || isConfirming}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50"
                          >
                            {isPending || isConfirming ? 'Processing...' : 'Submit Milestone'}
                          </button>
                        )}
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {(isPending || isConfirming) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              {isPending ? 'Waiting for approval...' : 'Processing transaction...'}
            </h3>
            <p className="text-gray-600">
              {isPending ? 'Please approve the transaction in your wallet' : 'Transaction is being confirmed on the blockchain'}
            </p>
          </div>
        </div>
      )}

      {writeError && (
        <div className="fixed bottom-4 right-4 bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl shadow-lg max-w-md z-50">
          <p className="font-medium mb-1">Transaction Failed</p>
          <p className="text-sm">{writeError.message}</p>
        </div>
      )}

      {isSuccess && (
        <div className="fixed bottom-4 right-4 bg-green-50 border border-green-200 text-green-700 px-6 py-4 rounded-xl shadow-lg max-w-md z-50">
          <p className="font-medium mb-1">Transaction Successful!</p>
          <p className="text-sm">The contract will update shortly</p>
        </div>
      )}
    </div>
  );
};

export default ContractDetail;
