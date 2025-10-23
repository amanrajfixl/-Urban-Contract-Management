import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useReadContract, useReadContracts } from 'wagmi';
import { formatEther } from 'viem';
import contractABI from '../contracts/ContractManager.abi.json';

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS;

const PublicContracts = () => {
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Get all contract IDs from blockchain
  const { data: contractIds, isLoading: contractIdsLoading, error: contractIdsError } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: contractABI,
    functionName: 'getAllContracts',
  });

  // Prepare contract calls for all contracts
  const contractCalls = useMemo(() => {
    if (!contractIds?.length) return [];

    return contractIds.map(id => ({
      address: CONTRACT_ADDRESS,
      abi: contractABI,
      functionName: 'getContract',
      args: [id]
    }));
  }, [contractIds]);

  // Prepare milestone calls for all contracts
  const milestoneCalls = useMemo(() => {
    if (!contractIds?.length) return [];

    return contractIds.map(id => ({
      address: CONTRACT_ADDRESS,
      abi: contractABI,
      functionName: 'getMilestones',
      args: [id]
    }));
  }, [contractIds]);

  // Fetch all contract data
  const { data: contractsData, isLoading: contractsLoading } = useReadContracts({
    contracts: contractCalls,
  });

  // Fetch all milestones data
  const { data: milestonesData, isLoading: milestonesLoading } = useReadContracts({
    contracts: milestoneCalls,
  });

  const loading = contractIdsLoading || contractsLoading || milestonesLoading;

  // Process and combine contract data
  const contracts = useMemo(() => {
    if (!contractsData || !milestonesData || !contractIds) return [];

    return contractsData.map((contractResult, index) => {
      if (contractResult.status !== 'success') return null;

      const contract = contractResult.result;
      const milestones = milestonesData[index]?.status === 'success'
        ? milestonesData[index].result
        : [];

      return {
        id: Number(contract[0]),
        title: contract[1],
        description: contract[2],
        totalBudget: formatEther(contract[3]),
        paidAmount: formatEther(contract[4]),
        contractor: contract[5],
        startDate: Number(contract[6]),
        endDate: Number(contract[7]),
        status: Number(contract[8]),
        createdBy: contract[9],
        createdAt: Number(contract[10]),
        milestones: milestones.map(m => ({
          description: m.description,
          paymentAmount: formatEther(m.paymentAmount),
          deadline: Number(m.deadline),
          isCompleted: m.isCompleted,
          isApproved: m.isApproved
        }))
      };
    }).filter(Boolean);
  }, [contractsData, milestonesData, contractIds]);

  // Filter contracts based on status and search term
  const filteredContracts = useMemo(() => {
    let filtered = contracts;

    // Filter by status
    if (filter !== 'all') {
      const statusMap = {
        pending: 0,
        active: 1,
        completed: 2,
        cancelled: 3,
      };
      filtered = filtered.filter(contract => contract.status === statusMap[filter]);
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(contract =>
        contract.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contract.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contract.contractor.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    return filtered;
  }, [contracts, filter, searchTerm]);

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

  // Calculate statistics
  const stats = useMemo(() => {
    const totalBudget = contracts.reduce((sum, contract) => sum + parseFloat(contract.totalBudget), 0);
    const totalPaid = contracts.reduce((sum, contract) => sum + parseFloat(contract.paidAmount), 0);
    const activeContracts = contracts.filter(c => c.status === 1).length;
    const completedContracts = contracts.filter(c => c.status === 2).length;

    return {
      totalContracts: contracts.length,
      totalBudget: totalBudget.toFixed(2),
      totalPaid: totalPaid.toFixed(2),
      activeContracts,
      completedContracts
    };
  }, [contracts]);

  if (contractIdsError) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Connection Error</h2>
          <p className="text-gray-600 mb-4">
            Unable to connect to the blockchain. Please check your network connection and try again.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-2 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Public Contracts</h1>
              <p className="text-gray-600 mt-1">Transparent view of all urban public contracts on blockchain</p>
              {!loading && (
                <div className="flex items-center gap-2 mt-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm text-green-600 font-medium">Live from blockchain</span>
                </div>
              )}
            </div>
            <Link
              to="/login"
              className="px-6 py-2 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 transition-colors"
            >
              Login
            </Link>
          </div>
        </div>
      </div>

      {/* Statistics Section */}
      {!loading && contracts.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-gray-900">{stats.totalContracts}</div>
              <div className="text-sm text-gray-600">Total Contracts</div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-blue-600">{stats.activeContracts}</div>
              <div className="text-sm text-gray-600">Active</div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-green-600">{stats.completedContracts}</div>
              <div className="text-sm text-gray-600">Completed</div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-gray-900">{stats.totalBudget} ETH</div>
              <div className="text-sm text-gray-600">Total Budget</div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-green-600">{stats.totalPaid} ETH</div>
              <div className="text-sm text-gray-600">Total Paid</div>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <input
              type="text"
              placeholder="Search contracts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />

            <div className="flex gap-2 flex-wrap">
              {['all', 'pending', 'active', 'completed', 'cancelled'].map((status) => {
                const count = status === 'all'
                  ? contracts.length
                  : contracts.filter(c => {
                    const statusMap = { pending: 0, active: 1, completed: 2, cancelled: 3 };
                    return c.status === statusMap[status];
                  }).length;

                return (
                  <button
                    key={status}
                    onClick={() => setFilter(status)}
                    className={`px-4 py-2 rounded-xl font-medium transition-colors ${filter === status
                      ? 'bg-primary-600 text-white bg-blue-400'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                  >
                    {status.charAt(0).toUpperCase() + status.slice(1)} ({count})
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mb-4"></div>
            <p className="text-gray-600">Loading contracts from blockchain...</p>
            <p className="text-sm text-gray-500 mt-1">This may take a few moments</p>
          </div>
        ) : filteredContracts.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            {contracts.length === 0 ? (
              <>
                <div className="text-6xl mb-4">📋</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">No Contracts Yet</h3>
                <p className="text-gray-500">No contracts have been created on the blockchain yet.</p>
              </>
            ) : (
              <>
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">No Matching Contracts</h3>
                <p className="text-gray-500">Try adjusting your search or filter criteria.</p>
                <button
                  onClick={() => {
                    setFilter('all');
                    setSearchTerm('');
                  }}
                  className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 transition-colors"
                >
                  Clear Filters
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredContracts.map((contract) => {
              const progress = contract.milestones?.length > 0
                ? (contract.milestones.filter(m => m.isApproved).length / contract.milestones.length) * 100
                : 0;

              return (
                <div
                  key={contract.id}
                  className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 border border-gray-100"
                >
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-xl font-bold text-gray-900 line-clamp-2 flex-1 mr-3">
                      {contract.title}
                    </h3>
                    {getStatusBadge(contract.status)}
                  </div>

                  <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                    {contract.description}
                  </p>

                  {/* Progress Bar */}
                  <div className="mb-4">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-500">Progress</span>
                      <span className="font-medium text-gray-900">{progress.toFixed(0)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  <div className="space-y-2 text-sm mb-4">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Budget:</span>
                      <span className="font-bold text-gray-900">{parseFloat(contract.totalBudget).toFixed(4)} ETH</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Paid:</span>
                      <span className="font-bold text-green-600">{parseFloat(contract.paidAmount).toFixed(4)} ETH</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Milestones:</span>
                      <span className="font-medium text-gray-900">
                        {contract.milestones?.filter(m => m.isApproved).length || 0} / {contract.milestones?.length || 0}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Duration:</span>
                      <span className="text-gray-900 text-xs">
                        {Math.ceil((contract.endDate - contract.startDate) / (24 * 60 * 60))} days
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-gray-200">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex flex-col">
                        <span className="text-xs text-gray-500">Contractor</span>
                        <span className="text-sm font-mono text-gray-900">
                          {contract.contractor.slice(0, 6)}...{contract.contractor.slice(-4)}
                        </span>
                      </div>
                      <div className="flex flex-col items-end">
                        <span className="text-xs text-gray-500">Created</span>
                        <span className="text-sm text-gray-900">
                          {formatDate(contract.createdAt)}
                        </span>
                      </div>
                    </div>

                    <Link
                      to={`/contract/${contract.id}`}
                      className="block w-full text-center px-4 py-2 bg-primary-50 text-primary-700 rounded-xl font-medium hover:bg-primary-100 transition-colors"
                    >
                      View Details →
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-gradient-to-br from-blue-50 to-primary-50 rounded-2xl p-6">
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mr-4">
                <span className="text-2xl">🔗</span>
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">Blockchain Powered</h3>
                <p className="text-sm text-gray-600">Immutable and transparent</p>
              </div>
            </div>
            <p className="text-gray-700">
              All contract data is stored on the blockchain, ensuring complete transparency and preventing tampering.
            </p>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6">
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mr-4">
                <span className="text-2xl">💰</span>
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">Smart Payments</h3>
                <p className="text-sm text-gray-600">Automated milestone payments</p>
              </div>
            </div>
            <p className="text-gray-700">
              Payments are automatically released when milestones are approved, ensuring fair and timely compensation.
            </p>
          </div>
        </div>

        <div className="bg-primary-50 rounded-2xl p-8 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Join the Future of Public Contracting
          </h2>
          <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
            Experience transparent, efficient, and secure contract management powered by blockchain technology.
            Every transaction is recorded, every milestone is tracked, and every payment is automated.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/login"
              className="px-8 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-primary-700 transition-colors"
            >
              Get Started
            </Link>
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                document.querySelector('.max-w-7xl').scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-8 py-3 bg-white text-primary-600 rounded-xl font-medium hover:bg-gray-50 transition-colors border border-primary-200"
            >
              Learn More
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PublicContracts;
