const multer = require('multer');
const { uploadToPinata } = require('../services/pinataService');
const ContractMetadata = require('../models/ContractMetadata');

const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024
  }
});

const uploadDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { contractId } = req.body;

    if (!contractId) {
      return res.status(400).json({ error: 'Contract ID required' });
    }

    const result = await uploadToPinata(req.file.buffer, req.file.originalname);

    const metadata = await ContractMetadata.findOne({ contractId: parseInt(contractId) });

    if (metadata) {
      metadata.documentUrls.push({
        name: req.file.originalname,
        ipfsHash: result.ipfsHash,
        url: result.url,
        uploadedAt: new Date()
      });

      metadata.auditLog.push({
        action: 'Document Uploaded',
        performedBy: req.user.walletAddress,
        timestamp: new Date(),
        details: `Uploaded ${req.file.originalname}`
      });

      await metadata.save();
    }

    res.json({
      message: 'File uploaded successfully',
      ipfsHash: result.ipfsHash,
      url: result.url,
      fileName: req.file.originalname
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to upload file' });
  }
};

module.exports = {
  upload,
  uploadDocument
};
