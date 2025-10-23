const { ethers } = require('ethers');
const { getContractWithSigner, getContractData, getAllContractIds, getContractsByStatus, getProvider, contractAddress } = require('../services/blockchainService');
const ContractMetadata = require('../models/ContractMetadata');

const createContract = async (req, res) => {
  try {
    const {
      title,
      txHash
    } = req.body;

    if (!title || !txHash) {
      return res.status(400).json({ error: 'Title and transaction hash required' });
    }

    // Get provider to fetch transaction receipt
    const provider = getProvider();
    console.log('Fetching transaction receipt for:', txHash);
    const receipt = await provider.getTransactionReceipt(txHash);

    if (!receipt) {
      console.log('Transaction not found or not confirmed yet');
      return res.status(400).json({ error: 'Transaction not found or not confirmed yet' });
    }

    console.log('Transaction receipt found, parsing logs...');

    // Parse the ContractCreated event to get the contract ID
    const contractInterface = new ethers.Interface([
      'event ContractCreated(uint256 indexed contractId, string title, address contractor, uint256 totalBudget)'
    ]);

    let contractId;
    for (const log of receipt.logs) {
      try {
        const parsed = contractInterface.parseLog(log);
        if (parsed.name === 'ContractCreated') {
          contractId = Number(parsed.args[0]);
          console.log('Found ContractCreated event, contractId:', contractId);
          break;
        }
      } catch (e) {
        // Skip logs that don't match our event
        continue;
      }
    }

    if (!contractId && contractId !== 0) {
      console.log('Could not find ContractCreated event in transaction');
      return res.status(400).json({ error: 'Could not find ContractCreated event in transaction' });
    }

    // Save metadata
    const metadata = new ContractMetadata({
      contractId,
      txHash: receipt.hash,
      statusHistory: [{
        status: 'Pending',
        changedAt: new Date(),
        changedBy: req.user.walletAddress
      }],
      auditLog: [{
        action: 'Contract Created',
        performedBy: req.user.walletAddress,
        timestamp: new Date(),
        details: `Created contract: ${title}`
      }]
    });

    await metadata.save();

    console.log('Metadata saved successfully for contract:', contractId);

    res.status(201).json({
      message: 'Contract created successfully',
      contractId,
      txHash: receipt.hash
    });
  } catch (error) {
    console.error('Create contract error:', error);
    res.status(500).json({ error: error.message || 'Failed to create contract' });
  }
};

const activateContract = async (req, res) => {
  try {
    const { contractId } = req.params;
    const { privateKey } = req.body;

    if (!privateKey) {
      return res.status(400).json({ error: 'Private key required' });
    }

    const contract = getContractWithSigner(privateKey);
    const tx = await contract.activateContract(contractId);
    const receipt = await tx.wait();

    const metadata = await ContractMetadata.findOne({ contractId: parseInt(contractId) });
    if (metadata) {
      metadata.statusHistory.push({
        status: 'Active',
        changedAt: new Date(),
        changedBy: req.user.walletAddress
      });
      metadata.auditLog.push({
        action: 'Contract Activated',
        performedBy: req.user.walletAddress,
        timestamp: new Date(),
        details: 'Contract status changed to Active'
      });
      await metadata.save();
    }

    res.json({
      message: 'Contract activated successfully',
      txHash: receipt.hash
    });
  } catch (error) {
    console.error('Activate contract error:', error);
    res.status(500).json({ error: error.message || 'Failed to activate contract' });
  }
};

const submitMilestone = async (req, res) => {
  try {
    const { contractId, milestoneIndex } = req.params;
    const { privateKey } = req.body;

    if (!privateKey) {
      return res.status(400).json({ error: 'Private key required' });
    }

    const contract = getContractWithSigner(privateKey);
    const tx = await contract.submitMilestone(contractId, milestoneIndex);
    const receipt = await tx.wait();

    const metadata = await ContractMetadata.findOne({ contractId: parseInt(contractId) });
    if (metadata) {
      metadata.auditLog.push({
        action: 'Milestone Submitted',
        performedBy: req.user.walletAddress,
        timestamp: new Date(),
        details: `Milestone ${milestoneIndex} submitted for approval`
      });
      await metadata.save();
    }

    res.json({
      message: 'Milestone submitted successfully',
      txHash: receipt.hash
    });
  } catch (error) {
    console.error('Submit milestone error:', error);
    res.status(500).json({ error: error.message || 'Failed to submit milestone' });
  }
};

const approveMilestone = async (req, res) => {
  try {
    const { contractId, milestoneIndex } = req.params;
    const { privateKey, paymentAmount } = req.body;

    if (!privateKey || !paymentAmount) {
      return res.status(400).json({ error: 'Private key and payment amount required' });
    }

    const contract = getContractWithSigner(privateKey);
    const paymentWei = ethers.parseEther(paymentAmount.toString());

    const tx = await contract.approveMilestone(contractId, milestoneIndex, {
      value: paymentWei
    });
    const receipt = await tx.wait();

    const metadata = await ContractMetadata.findOne({ contractId: parseInt(contractId) });
    if (metadata) {
      metadata.auditLog.push({
        action: 'Milestone Approved',
        performedBy: req.user.walletAddress,
        timestamp: new Date(),
        details: `Milestone ${milestoneIndex} approved, payment released: ${paymentAmount} ETH`
      });
      await metadata.save();
    }

    res.json({
      message: 'Milestone approved and payment released',
      txHash: receipt.hash
    });
  } catch (error) {
    console.error('Approve milestone error:', error);
    res.status(500).json({ error: error.message || 'Failed to approve milestone' });
  }
};

const getContract = async (req, res) => {
  try {
    const { contractId } = req.params;

    const contractData = await getContractData(contractId);
    const metadata = await ContractMetadata.findOne({ contractId: parseInt(contractId) });

    res.json({
      ...contractData,
      metadata: metadata || null
    });
  } catch (error) {
    console.error('Get contract error:', error);
    res.status(500).json({ error: 'Failed to fetch contract' });
  }
};

const getAllContracts = async (req, res) => {
  try {
    const { status } = req.query;

    let contractIds;
    if (status !== undefined) {
      contractIds = await getContractsByStatus(parseInt(status));
    } else {
      contractIds = await getAllContractIds();
    }

    const contracts = await Promise.all(
      contractIds.map(async (id) => {
        try {
          const contractData = await getContractData(id);
          const metadata = await ContractMetadata.findOne({ contractId: id });
          return {
            ...contractData,
            metadata: metadata || null
          };
        } catch (error) {
          console.error(`Error fetching contract ${id}:`, error);
          return null;
        }
      })
    );

    res.json(contracts.filter(c => c !== null));
  } catch (error) {
    console.error('Get all contracts error:', error);
    res.status(500).json({ error: 'Failed to fetch contracts' });
  }
};

module.exports = {
  createContract,
  activateContract,
  submitMilestone,
  approveMilestone,
  getContract,
  getAllContracts
};
