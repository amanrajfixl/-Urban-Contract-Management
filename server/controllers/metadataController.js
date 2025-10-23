const ContractMetadata = require('../models/ContractMetadata');

const createMetadata = async (req, res) => {
  try {
    const { contractId, txHash, status } = req.body;

    if (!contractId || !txHash) {
      return res.status(400).json({ error: 'Contract ID and transaction hash required' });
    }

    const existingMetadata = await ContractMetadata.findOne({ contractId });
    if (existingMetadata) {
      return res.status(400).json({ error: 'Metadata already exists for this contract' });
    }

    const metadata = new ContractMetadata({
      contractId,
      txHash,
      statusHistory: [{
        status: status || 'Pending',
        changedAt: new Date(),
        changedBy: req.user.walletAddress
      }],
      auditLog: [{
        action: 'Contract Created',
        performedBy: req.user.walletAddress,
        timestamp: new Date(),
        details: 'Contract metadata initialized'
      }]
    });

    await metadata.save();
    res.status(201).json(metadata);
  } catch (error) {
    console.error('Create metadata error:', error);
    res.status(500).json({ error: 'Failed to create metadata' });
  }
};

const getMetadata = async (req, res) => {
  try {
    const { contractId } = req.params;
    const metadata = await ContractMetadata.findOne({ contractId: parseInt(contractId) });

    if (!metadata) {
      return res.status(404).json({ error: 'Metadata not found' });
    }

    res.json(metadata);
  } catch (error) {
    console.error('Get metadata error:', error);
    res.status(500).json({ error: 'Failed to fetch metadata' });
  }
};

const updateMetadata = async (req, res) => {
  try {
    const { contractId } = req.params;
    const { status, notes, action } = req.body;

    const metadata = await ContractMetadata.findOne({ contractId: parseInt(contractId) });

    if (!metadata) {
      return res.status(404).json({ error: 'Metadata not found' });
    }

    if (status) {
      metadata.statusHistory.push({
        status,
        changedAt: new Date(),
        changedBy: req.user.walletAddress
      });
    }

    if (notes !== undefined) {
      metadata.notes = notes;
    }

    if (action) {
      metadata.auditLog.push({
        action,
        performedBy: req.user.walletAddress,
        timestamp: new Date(),
        details: req.body.details || ''
      });
    }

    await metadata.save();
    res.json(metadata);
  } catch (error) {
    console.error('Update metadata error:', error);
    res.status(500).json({ error: 'Failed to update metadata' });
  }
};

const getAllMetadata = async (req, res) => {
  try {
    const { status, startDate, endDate } = req.query;
    
    const query = {};
    
    if (status) {
      query['statusHistory.status'] = status;
    }
    
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const metadata = await ContractMetadata.find(query).sort({ createdAt: -1 });
    res.json(metadata);
  } catch (error) {
    console.error('Get all metadata error:', error);
    res.status(500).json({ error: 'Failed to fetch metadata' });
  }
};

module.exports = {
  createMetadata,
  getMetadata,
  updateMetadata,
  getAllMetadata
};
