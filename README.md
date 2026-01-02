# Farcaster Copytrading Vault

A mathematically sound, non-custodial(ish) Copytrading Vault.
Users deposit ETH, receive Shares. A Bot (Manager) copies trades from a Target.
Withdrawals are "In-Kind" (proportional basket of assets) to ensure solvency without Oracles.

## Structure
- `contracts/`: Solidity Smart Contracts (Hardhat).
- `backend/`: Node.js Service (Neynar Webhook Listener + Vault Executor).
- `frontend/`: React MiniApp (Deposit/Withdraw UI).

## 1. Contracts (The Core)
The Vault logic is verified by Invariant Tests.

```bash
cd contracts
npm install
npx hardhat test
```
**Key Invariants Verified:**
1. **Solvency**: Total Shares always track user deposits.
2. **In-Kind Redemption**: Withdrawal returns exact % of ETH and Tokens.
3. **Safety**: Manager cannot withdraw funds, only Swap.

## 2. Backend (The Manager)
Listens for Neynar Webhooks and calls `executeSwap` on the Vault.

```bash
cd backend
npm install
# Edit .env (See .env.example)
npm start
```

## 3. Frontend (The UI)
User interface for specific Vault interaction.

```bash
cd frontend
npm install
npm run dev
```

## Next Steps for Production
1. Deploy `CopyVault.sol` to Base Mainnet.
2. Verify Contract on Basescan.
3. Set `VAULT_ADDRESS` in `backend/.env`.
4. Register Neynar Webhook pointing to `backend/api/webhook`.

## 6. Server Deployment (Bare Metal / Shared)

**Prerequisites on Server:**
- Node.js 18+
- Nginx
- PM2 (`npm install -g pm2`)

**A. DNS Setup**
- Point `drown.bushleague.xyz` (A Record) to your Server IP.

**B. Deploy Code**
```bash
# On your Server (Logged in as root)
cd /root
git clone <YOUR_REPO_URL> drown_app
cd drown_app

# 1. Backend
cd backend
npm install
cp .env.example .env # EDIT THIS FILE
pm2 start ../ecosystem.config.js

# 2. Frontend (Static Build)
cd ../frontend
npm install
npm run build
# Files are now in /root/drown_app/frontend/dist/
```

**C. Nginx Configuration (Safety Check)**
1. Review `deployment/drown_bushleague_xyz.conf`. 
   - Ensure `root` path matches where you cloned the repo (e.g., `/home/user/drown_app/frontend/dist`).
2. **Check for conflicts**: `ls /etc/nginx/sites-enabled/`
3. Link and Restart:
```bash
sudo cp deployment/drown_bushleague_xyz.conf /etc/nginx/sites-available/drown_bushleague_xyz
sudo ln -s /etc/nginx/sites-available/drown_bushleague_xyz /etc/nginx/sites-enabled/
sudo nginx -t # VERIFY CONFIG IS VALID
sudo systemctl reload nginx
```


