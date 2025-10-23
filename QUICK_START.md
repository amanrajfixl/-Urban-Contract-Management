# 🚀 Quick Start - Get Running in 5 Minutes

## Prerequisites Check
- ✅ Node.js installed? (`node --version`)
- ✅ MongoDB running? (`mongod --version`)
- ✅ MetaMask installed in browser?

## 1️⃣ Install Everything (2 minutes)

```bash
# Install all dependencies at once
cd blockchain && npm install && cd ../server && npm install && cd ../client && npm install && cd ..
```

## 2️⃣ Configure (1 minute)

```bash
# Copy environment files
cp blockchain/.env.example blockchain/.env
cp server/.env.example server/.env
cp client/.env.example client/.env
```

**IMPORTANT**: Edit `server/.env` and set your wallet address:
```env
ADMIN_WALLET_ADDRESS=0xYourMetaMaskWalletAddressHere
```

This wallet will be the admin!

## 3️⃣ Deploy Contract (1 minute)

**Terminal 1** - Start Hardhat node:
```bash
cd blockchain
npm run node
```

**Terminal 2** - Deploy contract:
```bash
cd blockchain
npm run deploy:local
```

Copy the contract address from output, then update:
- `server/.env` → `CONTRACT_ADDRESS=0x...`
- `client/.env` → `VITE_CONTRACT_ADDRESS=0x...`

## 4️⃣ Start Backend (30 seconds)

**Terminal 3**:
```bash
cd server
npm run dev
```

## 5️⃣ Start Frontend (30 seconds)

**Terminal 4**:
```bash
cd client
npm run dev
```

Browser opens automatically at `http://localhost:5173`

## 6️⃣ Login & Test

1. Click "Login"
2. Connect MetaMask (switch to "Localhost 8545" network)
3. Sign the message
4. You're in as admin! 🎉

## 🎯 First Actions

### Create Your First Contract
1. Click "Create Contract"
2. Fill in:
   - Title: "City Park Renovation"
   - Description: "Renovate central park facilities"
   - Budget: 10 (ETH)
   - Contractor: Any wallet address
   - Dates: Today to 30 days from now
   - Add 2 milestones (5 ETH each)
3. Enter your private key (MetaMask → Settings → Security → Show Private Key)
4. Submit!

### Activate & Test
1. Go to Dashboard
2. Click your contract
3. Click "Activate Contract"
4. Enter private key
5. Contract is now Active!

## 🔧 Troubleshooting

**Can't connect wallet?**
- Add Localhost network to MetaMask:
  - Network Name: Localhost 8545
  - RPC URL: http://127.0.0.1:8545
  - Chain ID: 1337
  - Currency: ETH

**"Contract not initialized"?**
- Make sure you updated CONTRACT_ADDRESS in server/.env
- Restart the server

**Need test ETH?**
- Hardhat gives you 20 accounts with 10000 ETH each
- Import any account from Hardhat node output

## 📚 Next Steps

- Read SYSTEM_OVERVIEW.md for complete system understanding
- Check README.md for detailed documentation
- Review SETUP.md for production deployment

## 🎉 You're All Set!

Your blockchain-based urban contract management system is running!

**4 Terminals Running:**
1. Hardhat Node (blockchain)
2. Deployment (can close after deploy)
3. Backend Server
4. Frontend Dev Server

**Access Points:**
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000
- Public View: http://localhost:5173/public

Enjoy your transparent, blockchain-powered contract management system! 🚀
