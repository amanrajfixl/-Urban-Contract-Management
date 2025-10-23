# Quick Setup Guide

## Step-by-Step Setup

### 1. Install Dependencies

```bash
# Install blockchain dependencies
cd blockchain
npm install

# Install server dependencies
cd ../server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Configure Environment Variables

**Blockchain (.env):**
```bash
cd blockchain
cp .env.example .env
# No changes needed for local development
```

**Server (.env):**
```bash
cd server
cp .env.example .env
```

Edit `server/.env` and set:
- `ADMIN_WALLET_ADDRESS` - Your MetaMask wallet address (will become admin)
- `JWT_SECRET` - Any random secure string
- `MONGODB_URI` - Your MongoDB connection string (default works for local MongoDB)

**Client (.env):**
```bash
cd client
cp .env.example .env
# No changes needed for local development initially
```

### 3. Start MongoDB

Make sure MongoDB is running locally:
```bash
# Windows
net start MongoDB

# Mac/Linux
sudo systemctl start mongod
# or
brew services start mongodb-community
```

### 4. Deploy Smart Contract

Open **Terminal 1**:
```bash
cd blockchain
npm run node
```

Keep this running. Open **Terminal 2**:
```bash
cd blockchain
npm run deploy:local
```

After deployment, you'll see output like:
```
ContractManager deployed to: 0x5FbDB2315678afecb367f032d93F642f64180aa3
```

Copy this address and update:
- `server/.env` → `CONTRACT_ADDRESS=0x5FbDB...`
- `client/.env` → `VITE_CONTRACT_ADDRESS=0x5FbDB...`

### 5. Start Backend Server

Open **Terminal 3**:
```bash
cd server
npm run dev
```

Server will start on `http://localhost:5000`

### 6. Start Frontend

Open **Terminal 4**:
```bash
cd client
npm run dev
```

Frontend will open at `http://localhost:5173`

### 7. First Login

1. Open `http://localhost:5173` in your browser
2. Click "Login"
3. Connect your MetaMask wallet
4. Make sure MetaMask is on "Localhost 8545" network
5. Click "Sign Message to Login"
6. Sign the message in MetaMask

If your wallet address matches `ADMIN_WALLET_ADDRESS` in server/.env, you'll have Government Authority role!

## Testing the System

### As Government Authority (Admin):

1. **Create a Contract:**
   - Go to "Create Contract"
   - Fill in all details
   - Add milestones (total must equal budget)
   - Enter your private key (from MetaMask: Settings → Security & Privacy → Show Private Key)
   - Submit

2. **Activate Contract:**
   - Go to Dashboard
   - Click on your contract
   - Click "Activate Contract"
   - Enter private key and confirm

3. **Manage Users:**
   - Go to "Users" page
   - Change user roles as needed

### As Contractor:

1. Login with a different wallet
2. Admin must assign you "Contractor" role
3. View contracts where you're the contractor
4. Submit milestone completions
5. Receive payments when approved

### As Citizen:

1. Visit `/public` (no login needed)
2. View all public contracts
3. Monitor progress and spending

## Important Notes

### Private Keys
- Your private key is ONLY used to sign blockchain transactions
- It's never stored or sent to the server
- Only enter it when making blockchain transactions
- For testing, use a test wallet with test ETH

### Admin Setup
The wallet address in `ADMIN_WALLET_ADDRESS` automatically gets Government Authority role on first login. This is the main admin account.

### Network Configuration
For local development:
- Hardhat Network: `http://127.0.0.1:8545`
- Chain ID: 1337
- Add this network to MetaMask manually if needed

### Getting Test ETH
When running local Hardhat node, you get 20 test accounts with 10000 ETH each. Import any of these into MetaMask for testing.

## Troubleshooting

**"Contract not initialized" error:**
- Make sure you deployed the contract
- Check CONTRACT_ADDRESS is set correctly in server/.env
- Restart the server after updating .env

**"Network mismatch" in MetaMask:**
- Switch MetaMask to "Localhost 8545"
- Chain ID should be 1337

**"Authentication failed":**
- Make sure backend server is running
- Check JWT_SECRET is set in server/.env
- Try logging out and back in

**"Transaction failed":**
- Make sure you have enough ETH for gas
- Check you're on the correct network
- Verify contract address is correct

## Next Steps

Once everything works locally:

1. **Deploy to Testnet** (Sepolia):
   - Get Sepolia ETH from faucet
   - Update blockchain/.env with Sepolia RPC URL
   - Deploy: `npx hardhat run scripts/deploy.js --network sepolia`
   - Update server and client .env files

2. **Production Deployment**:
   - Use production MongoDB (MongoDB Atlas)
   - Deploy backend to cloud (Heroku, AWS, etc.)
   - Deploy frontend to Vercel/Netlify
   - Use mainnet for real contracts

## Support

Check README.md for detailed documentation and architecture information.
