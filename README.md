# DROWN // SYSTEM

Automated Farcaster Copy-Trading Vault.
Deployed at: **[https://drown.bushleague.xyz](https://drown.bushleague.xyz)**

## System Status
- **Frontend**: React/Vite (Target Monitor & Vault Controls)
- **Backend**: Express (API Proxy, Webhooks, Transaction Manager)
- **Vault**: Solidity Smart Contract (Deposits, Swaps, Share Calculation)

## Target
Tracking **@swim** (FID: `268455`).
System automatically mirrors swaps made by this target.

## Deployment
Deploy manually to `/var/www/drown` on the server.

## Server Configuration (BushLeague.xyz)
- **Path**: `/var/www/drown`
- **Nginx**: Handles SSL and Reverse Proxy (`/api` -> `localhost:4000`)
- **PM2**: Manages Backend process (`copytrader-backend`)

### Secrets (`backend/.env`)
**Required on server:**

Core Configuration:
- `PORT`: Server port (default: 4000)
- `RPC_URL`: Blockchain RPC endpoint (e.g., `https://mainnet.base.org`)
- `VAULT_ADDRESS`: Deployed CopyVault contract address
- `MANAGER_PRIVATE_KEY`: Wallet private key with permissions to execute swaps on Vault
- `NEYNAR_API_KEY`: Neynar API key for Farcaster user data
- `WEBHOOK_SECRET`: Webhook signature verification secret

Copy Trade Agent (NEW):
- `OPENAI_API_KEY`: OpenAI API key for transaction parsing (required for copy trading)

Note: Buy percentage, gas reserve, and sell delay are configurable via the frontend UI and stored in `backend/data/globalSettings.json` (NOT in .env)

Optional:
- `ALCHEMY_AUTH_TOKEN`: Alchemy API auth token (for address activity webhooks)
- `ALCHEMY_SIGNING_KEY`: Alchemy webhook signing key

**Example `.env` file:**
```env
PORT=4000
RPC_URL=https://mainnet.base.org
VAULT_ADDRESS=0x...
MANAGER_PRIVATE_KEY=0x...
NEYNAR_API_KEY=your_key_here
WEBHOOK_SECRET=your_secret_here
OPENAI_API_KEY=sk-...
```

Global copy trade settings (buy percentage, gas reserve, sell delay) are configured via the frontend UI and stored in `backend/data/globalSettings.json`.

## Architecture
1. **Frontend** polls `/api/target` for User Data & Recent Trades.
2. **Backend** listens for Webhooks (`/api/webhook`) from Neynar (Future Impl).
3. **Backend** executes `executeSwap()` on **Vault** when target trades.
