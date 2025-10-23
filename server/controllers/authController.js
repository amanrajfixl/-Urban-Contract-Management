const { ethers } = require('ethers');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const nonces = new Map();

const generateNonce = (req, res) => {
  try {
    const { walletAddress } = req.body;
    
    if (!walletAddress) {
      return res.status(400).json({ error: 'Wallet address required' });
    }

    const nonce = Math.floor(Math.random() * 1000000).toString();
    nonces.set(walletAddress.toLowerCase(), nonce);

    setTimeout(() => {
      nonces.delete(walletAddress.toLowerCase());
    }, 5 * 60 * 1000);

    res.json({ nonce });
  } catch (error) {
    console.error('Generate nonce error:', error);
    res.status(500).json({ error: 'Failed to generate nonce' });
  }
};

const verifySignature = async (req, res) => {
  try {
    const { walletAddress, signature } = req.body;

    if (!walletAddress || !signature) {
      return res.status(400).json({ error: 'Wallet address and signature required' });
    }

    const normalizedAddress = walletAddress.toLowerCase();
    const nonce = nonces.get(normalizedAddress);

    if (!nonce) {
      return res.status(400).json({ error: 'Nonce not found or expired' });
    }

    const message = `Sign this message to authenticate with Urban Contract Management System.\n\nNonce: ${nonce}`;
    const recoveredAddress = ethers.verifyMessage(message, signature);

    if (recoveredAddress.toLowerCase() !== normalizedAddress) {
      return res.status(401).json({ error: 'Invalid signature' });
    }

    nonces.delete(normalizedAddress);

    let user = await User.findOne({ walletAddress: normalizedAddress });

    const adminWallet = process.env.ADMIN_WALLET_ADDRESS?.toLowerCase();
    
    if (!user) {
      const role = normalizedAddress === adminWallet ? 'GovernmentAuthority' : 'Citizen';
      
      user = new User({
        walletAddress: normalizedAddress,
        role: role,
        name: role === 'GovernmentAuthority' ? 'System Administrator' : `User ${normalizedAddress.slice(0, 6)}`,
        organization: role === 'GovernmentAuthority' ? 'Government Authority' : '',
        email: ''
      });
      await user.save();
    }

    const token = jwt.sign(
      {
        walletAddress: user.walletAddress,
        role: user.role,
        userId: user._id
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({
      token,
      user: {
        walletAddress: user.walletAddress,
        role: user.role,
        name: user.name,
        organization: user.organization,
        email: user.email,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    console.error('Verify signature error:', error);
    res.status(500).json({ error: 'Authentication failed' });
  }
};

module.exports = {
  generateNonce,
  verifySignature
};
