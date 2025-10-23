# 🔐 Admin Setup Guide

## Hardcoded Admin Wallet

The system has a **hardcoded admin wallet** feature as requested. Here's how it works:

### Setting Up the Admin

1. **Get Your Wallet Address**
   - Open MetaMask
   - Copy your wallet address (e.g., `0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb`)

2. **Configure Backend**
   - Edit `server/.env`
   - Set: `ADMIN_WALLET_ADDRESS=0xYourWalletAddressHere`
   - Save the file

3. **Restart Backend**
   ```bash
   # Stop the server (Ctrl+C)
   # Start it again
   npm run dev
   ```

4. **Login as Admin**
   - Go to http://localhost:5173
   - Connect your wallet (the one you set as admin)
   - Sign the message
   - You now have **Government Authority** role automatically!

### How It Works

When a user logs in for the first time:
- System checks if wallet address matches `ADMIN_WALLET_ADDRESS`
- If YES → User gets `GovernmentAuthority` role
- If NO → User gets `Citizen` role (default)

The code is in `server/controllers/authController.js`:
```javascript
const adminWallet = process.env.ADMIN_WALLET_ADDRESS?.toLowerCase();
const role = normalizedAddress === adminWallet ? 'GovernmentAuthority' : 'Citizen';
```

### Admin Capabilities

As Government Authority, you can:
- ✅ Create contracts
- ✅ Activate contracts
- ✅ Approve milestones
- ✅ Release payments
- ✅ Assign roles to other users
- ✅ View all users
- ✅ Access all features

### Assigning Roles to Others

1. Login as admin
2. Go to "Users" page
3. Find the user
4. Click "Edit Role"
5. Select new role
6. Click "Save"

Available roles:
- **Government Authority** - Full admin access
- **Contractor** - Can submit milestones
- **Auditor** - Can view everything
- **Citizen** - Can view public contracts

### Security Notes

- Only set trusted wallet addresses as admin
- Admin wallet address is stored in environment variable
- Never commit .env files to version control
- Change admin wallet for production deployment
- Consider using multiple admin wallets for redundancy

### Multiple Admins

To have multiple admins:
1. Set one wallet as `ADMIN_WALLET_ADDRESS`
2. That admin logs in first
3. Admin can then promote other users to Government Authority role
4. Now you have multiple admins!

### Testing with Different Roles

1. **Admin Wallet** - Set in ADMIN_WALLET_ADDRESS
2. **Test Contractor** - Use different MetaMask account
3. **Test Auditor** - Use another MetaMask account
4. **Test Citizen** - Use any other account

Admin can assign roles to all test accounts.

## Quick Reference

```env
# server/.env
ADMIN_WALLET_ADDRESS=0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb
```

That's it! Simple and secure admin setup. 🎉
