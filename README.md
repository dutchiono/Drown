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
Automated via Powershell:
```powershell
./deploy_to_server.ps1
```

## Server Configuration (BushLeague.xyz)
- **Path**: `/var/www/drown`
- **Nginx**: Handles SSL and Reverse Proxy (`/api` -> `localhost:4000`)
- **PM2**: Manages Backend process (`copytrader-backend`)

### Secrets (`backend/.env`)
Required on server:
- `MANAGER_PRIVATE_KEY`: (Wallet w/ permissions to execute swaps)
- `NEYNAR_API_KEY`: (For fetching Farcaster user data)
- `RPC_URL`: (Base/Optimism Provider)
- `VAULT_ADDRESS`: (Deployed Contract)

## Architecture
1. **Frontend** polls `/api/target` for User Data & Recent Trades.
2. **Backend** listens for Webhooks (`/api/webhook`) from Neynar (Future Impl).
3. **Backend** executes `executeSwap()` on **Vault** when target trades.
