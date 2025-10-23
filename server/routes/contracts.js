const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth');
const checkRole = require('../middleware/rbac');
const {
  createContract,
  activateContract,
  submitMilestone,
  approveMilestone,
  getContract,
  getAllContracts
} = require('../controllers/contractController');
const {
  createMetadata,
  getMetadata,
  updateMetadata,
  getAllMetadata
} = require('../controllers/metadataController');
const { upload, uploadDocument } = require('../controllers/uploadController');

router.post('/create', authenticate, checkRole(['GovernmentAuthority']), createContract);
router.post('/:contractId/activate', authenticate, checkRole(['GovernmentAuthority']), activateContract);
router.post('/:contractId/milestones/:milestoneIndex/submit', authenticate, checkRole(['Contractor']), submitMilestone);
router.post('/:contractId/milestones/:milestoneIndex/approve', authenticate, checkRole(['GovernmentAuthority']), approveMilestone);

router.get('/', getAllContracts);
router.get('/:contractId', getContract);

router.post('/metadata', authenticate, checkRole(['GovernmentAuthority']), createMetadata);
router.get('/metadata/:contractId', getMetadata);
router.put('/metadata/:contractId', authenticate, updateMetadata);
router.get('/metadata', getAllMetadata);

router.post('/upload', authenticate, upload.single('file'), uploadDocument);

module.exports = router;
