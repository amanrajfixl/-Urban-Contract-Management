import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseEther } from 'viem';
import { contractAPI } from '../services/api';

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS;
const CONTRACT_ABI = [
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
  }
];

const CreateContract = () => {
  const navigate = useNavigate();
  const { address, isConnected } = useAccount();
  const { writeContract, data: hash, isPending, error: writeError } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });
  
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    totalBudget: '',
    contractor: '',
    startDate: '',
    endDate: '',
  });

  const [milestones, setMilestones] = useState([
    { description: '', paymentAmount: '', deadline: '' }
  ]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleMilestoneChange = (index, field, value) => {
    const updated = [...milestones];
    updated[index][field] = value;
    setMilestones(updated);
  };

  const addMilestone = () => {
    setMilestones([...milestones, { description: '', paymentAmount: '', deadline: '' }]);
  };

  const removeMilestone = (index) => {
    if (milestones.length > 1) {
      setMilestones(milestones.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isConnected) {
      setError('Please connect your wallet first');
      return;
    }

    try {
      const startTimestamp = Math.floor(new Date(formData.startDate).getTime() / 1000);
      const endTimestamp = Math.floor(new Date(formData.endDate).getTime() / 1000);

      const processedMilestones = milestones.map(m => ({
        description: m.description,
        paymentAmount: m.paymentAmount,
        deadline: Math.floor(new Date(m.deadline).getTime() / 1000),
      }));

      const totalMilestoneAmount = processedMilestones.reduce(
        (sum, m) => sum + parseFloat(m.paymentAmount), 
        0
      );

      if (Math.abs(totalMilestoneAmount - parseFloat(formData.totalBudget)) > 0.0001) {
        setError('Total milestone payments must equal the total budget');
        return;
      }

      // Call smart contract directly with wallet
      writeContract({
        address: CONTRACT_ADDRESS,
        abi: CONTRACT_ABI,
        functionName: 'createContract',
        args: [
          formData.title,
          formData.description,
          parseEther(formData.totalBudget.toString()),
          formData.contractor,
          BigInt(startTimestamp),
          BigInt(endTimestamp),
          processedMilestones.map(m => m.description),
          processedMilestones.map(m => parseEther(m.paymentAmount.toString())),
          processedMilestones.map(m => BigInt(m.deadline))
        ]
      });
    } catch (err) {
      setError(err.message || 'Failed to create contract');
    }
  };

  // Handle transaction success - use useEffect to prevent multiple calls
  useEffect(() => {
    if (isSuccess && hash) {
      const saveMetadata = async () => {
        try {
          // Wait a bit to ensure transaction is fully confirmed
          await new Promise(resolve => setTimeout(resolve, 2000));
          
          const response = await contractAPI.createContract({
            title: formData.title,
            txHash: hash,
          });
          
          console.log('Contract created successfully:', response.data);
          navigate(`/contracts/${response.data.contractId}`);
        } catch (err) {
          console.error('Failed to save metadata:', err);
          setError(`Contract created on blockchain but metadata save failed: ${err.response?.data?.error || err.message}`);
          // Still navigate to dashboard after a delay
          setTimeout(() => navigate('/dashboard'), 3000);
        }
      };
      saveMetadata();
    }
  }, [isSuccess, hash]);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Create New Contract</h1>
        <p className="text-sm sm:text-base text-gray-700 mb-2">Fill in the details to create a new public contract</p>
        <div className="bg-blue-50 border border-blue-200 text-blue-800 px-4 py-3 rounded-lg text-sm mb-6 sm:mb-8">
          <strong>Note:</strong> As a Government Authority, you create contracts and assign them to contractors. The contractor's wallet address is required so they can submit milestone completions.
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg sm:rounded-xl text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
              Contract Title *
            </label>
            <input
              type="text"
              id="title"
              name="title"
              required
              value={formData.title}
              onChange={handleChange}
              className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
              placeholder="e.g., City Park Renovation Project"
            />
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
              Description *
            </label>
            <textarea
              id="description"
              name="description"
              required
              value={formData.description}
              onChange={handleChange}
              rows={4}
              className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
              placeholder="Detailed description of the project..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            <div>
              <label htmlFor="totalBudget" className="block text-sm font-medium text-gray-700 mb-2">
                Total Budget (ETH) *
              </label>
              <input
                type="number"
                step="0.001"
                id="totalBudget"
                name="totalBudget"
                required
                value={formData.totalBudget}
                onChange={handleChange}
                className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                placeholder="10.5"
              />
            </div>

            <div>
              <label htmlFor="contractor" className="block text-sm font-medium text-gray-700 mb-2">
                Contractor Address *
              </label>
              <input
                type="text"
                id="contractor"
                name="contractor"
                required
                value={formData.contractor}
                onChange={handleChange}
                className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-xs sm:text-sm text-gray-900"
                placeholder="0x..."
              />
              <p className="text-xs sm:text-sm text-gray-600 mt-1">
                The wallet address of the contractor who will execute this project
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            <div>
              <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 mb-2">
                Start Date *
              </label>
              <input
                type="date"
                id="startDate"
                name="startDate"
                required
                value={formData.startDate}
                onChange={handleChange}
                className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
              />
            </div>

            <div>
              <label htmlFor="endDate" className="block text-sm font-medium text-gray-700 mb-2">
                End Date *
              </label>
              <input
                type="date"
                id="endDate"
                name="endDate"
                required
                value={formData.endDate}
                onChange={handleChange}
                className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
              />
            </div>
          </div>

          <div className="border-t border-gray-200 pt-4 sm:pt-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-3">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900">Milestones</h2>
              <button
                type="button"
                onClick={addMilestone}
                className="w-full sm:w-auto px-4 py-2 bg-blue-100 text-blue-700 rounded-lg sm:rounded-xl font-medium hover:bg-blue-200 transition-all shadow-sm hover:shadow"
              >
                + Add Milestone
              </button>
            </div>

            <div className="space-y-3 sm:space-y-4">
              {milestones.map((milestone, index) => (
                <div key={index} className="p-3 sm:p-4 bg-gray-50 rounded-lg sm:rounded-xl">
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="font-medium text-gray-900 text-sm sm:text-base">Milestone {index + 1}</h3>
                    {milestones.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeMilestone(index)}
                        className="text-red-600 hover:text-red-700 text-xs sm:text-sm font-medium"
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="space-y-3">
                    <input
                      type="text"
                      required
                      value={milestone.description}
                      onChange={(e) => handleMilestoneChange(index, 'description', e.target.value)}
                      className="w-full px-3 sm:px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 text-sm"
                      placeholder="Milestone description"
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="number"
                        step="0.001"
                        required
                        value={milestone.paymentAmount}
                        onChange={(e) => handleMilestoneChange(index, 'paymentAmount', e.target.value)}
                        className="w-full px-3 sm:px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 text-sm"
                        placeholder="Payment (ETH)"
                      />

                      <input
                        type="date"
                        required
                        value={milestone.deadline}
                        onChange={(e) => handleMilestoneChange(index, 'deadline', e.target.value)}
                        className="w-full px-3 sm:px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 text-sm"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {!isConnected && (
            <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-3 rounded-lg sm:rounded-xl text-sm">
              Please connect your wallet to create a contract
            </div>
          )}

          {writeError && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg sm:rounded-xl text-sm">
              {writeError.message}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-4 sm:pt-6">
            <button
              type="submit"
              disabled={!isConnected || isPending || isConfirming}
              className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-lg sm:rounded-xl font-medium hover:bg-blue-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isPending ? 'Waiting for approval...' : isConfirming ? 'Creating Contract...' : 'Create Contract'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="sm:px-6 py-3 bg-gray-200 text-gray-800 rounded-lg sm:rounded-xl font-medium hover:bg-gray-300 transition-all shadow-sm hover:shadow"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateContract;
