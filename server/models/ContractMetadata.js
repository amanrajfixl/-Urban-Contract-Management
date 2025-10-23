const mongoose = require('mongoose');

const contractMetadataSchema = new mongoose.Schema({
  contractId: {
    type: Number,
    required: true,
    unique: true
  },
  txHash: {
    type: String,
    required: true
  },
  documentUrls: [{
    name: String,
    ipfsHash: String,
    url: String,
    uploadedAt: Date
  }],
  statusHistory: [{
    status: String,
    changedAt: Date,
    changedBy: String
  }],
  auditLog: [{
    action: String,
    performedBy: String,
    timestamp: Date,
    details: String
  }],
  notes: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

contractMetadataSchema.index({ 'statusHistory.status': 1 });
contractMetadataSchema.index({ createdAt: -1 });

contractMetadataSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('ContractMetadata', contractMetadataSchema);
