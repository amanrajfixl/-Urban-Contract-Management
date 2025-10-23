const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth');
const checkRole = require('../middleware/rbac');
const { getProfile, updateProfile, updateUserRole, getAllUsers } = require('../controllers/userController');

router.get('/profile', authenticate, getProfile);
router.put('/profile', authenticate, updateProfile);
router.put('/:walletAddress/role', authenticate, checkRole(['GovernmentAuthority']), updateUserRole);
router.get('/', authenticate, checkRole(['GovernmentAuthority', 'Auditor']), getAllUsers);

module.exports = router;
