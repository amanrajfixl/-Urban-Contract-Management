# Urban Contract Management System

A blockchain-integrated framework for transparent urban public contract management built with Solidity, Node.js, and React.

## 🏗️ Architecture

The system consists of three main components:

1. **Smart Contracts** (Solidity + Hardhat) - Immutable contract storage and automated payments
2. **Backend API** (Node.js + Express + MongoDB) - Role-based access control and metadata management
3. **Frontend Client** (React + Vite + RainbowKit) - Modern user interface with wallet authentication

## 📋 Prerequisites

- Node.js v18+ and npm
- MongoDB (local or Atlas)
- MetaMask or compatible Web3 wallet
- Pinata account for IPFS storage (optional)

## 🚀 Quick Start

### 1. Smart Contract Deployment

```bash
cd blockchain
npm install
cp .env.example .env
# Edit .env with your configuration

# Compile contracts
npm run compile

# Deploy to local network
npm run node  # In one terminal
npm run deploy:local  # In another terminal
```

After deployment, note the contract address from `blockchain/deployments/localhost.json`.

### 2. Backend Setup

```bash
cd server
npm install
cp .env.example .env
```

Edit `server/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/urban-contracts
JWT_SECRET=your_secure_random_string_here
JWT_EXPIRES_IN=7d

BLOCKCHAIN_RPC_URL=http://127.0.0.1:8545
CONTRACT_ADDRESS=<your_deployed_contract_address>
NETWORK=localhost

# Set your admin wallet address (this user will have GovernmentAuthority role)
ADMIN_WALLET_ADDRESS=0xYourWalletAddressHere

# Optional: Pinata for IPFS
PINATA_JWT=your_pinata_jwt_token
```

Start the server:
```bash
npm start
# or for development
npm run dev
```

### 3. Frontend Setup

```bash
cd client
npm install
cp .env.example .env
```

Edit `client/.env`:
```env
VITE_API_URL=http://localhost:5000/api
VITE_CONTRACT_ADDRESS=<your_deployed_contract_address>
VITE_CHAIN_ID=1337
VITE_NETWORK_NAME=localhost
```

Start the development server:
```bash
npm run dev
```

The application will open at `http://localhost:5173`.

## 👥 User Roles

### Government Authority (Admin)
- Create and manage public contracts
- Approve milestones and release payments
- Assign roles to other users
- Full system access

**Setup**: The wallet address specified in `ADMIN_WALLET_ADDRESS` will automatically receive the GovernmentAuthority role on first login.

### Contractor
- View assigned contracts
- Submit milestone completions
- Track payment history

### Auditor
- View all contracts and transactions
- Access user management
- Monitor compliance

### Citizen
- View public contracts
- Track project progress
- Monitor public fund utilization

## 🔑 Authentication Flow

1. Connect your Web3 wallet (MetaMask, etc.)
2. Click "Sign Message to Login"
3. Sign the authentication message
4. System creates/retrieves your user profile
5. Access granted based on your role

## 📝 Creating a Contract

1. Login as Government Authority
2. Navigate to "Create Contract"
3. Fill in contract details:
   - Title and description
   - Total budget (in ETH)
   - Contractor wallet address
   - Start and end dates
   - Milestones with payment amounts and deadlines
4. Enter your private key to sign the transaction
5. Contract is created on blockchain

**Note**: Total milestone payments must equal the total budget.

## 💰 Milestone Workflow

1. **Contractor** submits milestone completion
2. **Government Authority** reviews and approves
3. Payment automatically released to contractor
4. Progress tracked on blockchain
5. Contract auto-completes when all milestones approved

## 🔧 Development

### Smart Contract Testing
```bash
cd blockchain
npm test
npm run test:coverage
```

### Backend Testing
```bash
cd server
npm test
```

### Build for Production

**Smart Contracts:**
```bash
cd blockchain
npm run compile
```

**Backend:**
```bash
cd server
npm start
```

**Frontend:**
```bash
cd client
npm run build
npm run preview
```

## 🌐 Deployment

### Deploy to Sepolia Testnet

1. Get Sepolia ETH from faucet
2. Update `blockchain/.env`:
```env
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_KEY
PRIVATE_KEY=your_private_key
ETHERSCAN_API_KEY=your_etherscan_key
```

3. Deploy:
```bash
cd blockchain
npx hardhat run scripts/deploy.js --network sepolia
```

4. Update backend and frontend `.env` files with new contract address

### Production Considerations

- Use environment-specific MongoDB instances
- Enable HTTPS for backend API
- Configure CORS properly
- Use production-grade JWT secrets
- Set up proper logging and monitoring
- Consider using a process manager (PM2) for Node.js
- Deploy frontend to CDN (Vercel, Netlify, etc.)

## 📁 Project Structure

```
.
├── blockchain/              # Smart contracts
│   ├── contracts/          # Solidity contracts
│   ├── scripts/            # Deployment scripts
│   ├── test/               # Contract tests
│   └── deployments/        # Deployment artifacts
│
├── server/                 # Backend API
│   ├── controllers/        # Request handlers
│   ├── models/            # MongoDB schemas
│   ├── routes/            # API routes
│   ├── middleware/        # Auth & RBAC
│   └── services/          # Business logic
│
└── client/                # Frontend app
    ├── src/
    │   ├── components/    # Reusable components
    │   ├── pages/         # Page components
    │   ├── contexts/      # React contexts
    │   ├── services/      # API services
    │   └── config/        # Configuration
    └── public/
```

## 🔐 Security Notes

- Private keys are never stored, only used for transaction signing
- JWT tokens expire after 7 days (configurable)
- All blockchain transactions are immutable and transparent
- Role-based access control enforced at API level
- Smart contracts use OpenZeppelin security patterns

## 🐛 Troubleshooting

**Contract deployment fails:**
- Ensure you have enough ETH for gas
- Check RPC URL is correct
- Verify network configuration

**Authentication fails:**
- Ensure wallet is connected to correct network
- Check backend is running and accessible
- Verify JWT_SECRET is set

**Transactions fail:**
- Check you have enough ETH for gas
- Verify contract address is correct
- Ensure you're on the right network

## 📄 License

MIT

## 🤝 Contributing

This is a production system for government use. Contributions should follow security best practices and include comprehensive tests.

## 📞 Support

For issues and questions, please refer to the project documentation or contact the development team.
