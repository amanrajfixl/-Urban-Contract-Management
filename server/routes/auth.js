const express = require('express');
const router = express.Router();
const { generateNonce, verifySignature } = require('../controllers/authController');

router.post('/nonce', generateNonce);
router.post('/verify', verifySignature);

module.exports = router;
