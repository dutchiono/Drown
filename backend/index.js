const express = require('express');
const dotenv = require('dotenv');
const { ethers } = require('ethers');
const path = require('path');
const { NeynarAPIClient } = require("@neynar/nodejs-sdk");

// Load Environment Variables
dotenv.config();

const app = express();
app.use(express.json());

// CONFIG
const PORT = process.env.PORT || 4000;
const VAULT_ADDRESS = process.env.VAULT_ADDRESS;
const RPC_URL = process.env.RPC_URL || "http://127.0.0.1:8545";
const PRIVATE_KEY = process.env.MANAGER_PRIVATE_KEY;
const NEYNAR_API_KEY = process.env.NEYNAR_API_KEY;

// TARGET CONFIG
const TARGET_FID = 268455; // @swim

// Neynar Client
let neynarClient;
if (NEYNAR_API_KEY) {
    try {
        neynarClient = new NeynarAPIClient(NEYNAR_API_KEY);
    } catch (e) {
        console.warn("Neynar Client Init Failed (Missing Key?)", e);
    }
}

// Load ABI (Assumes contracts are compiled)
// In a real build, we'd copy the ABI to backend/abi.json
const ABI_PATH = path.join(__dirname, '../contracts/artifacts/contracts/CopyVault.sol/CopyVault.json');
let vaultContract;

try {
    const artifact = require(ABI_PATH);
    const provider = new ethers.JsonRpcProvider(RPC_URL);

    // Only connect signer if we have a valid key (check length)
    if (PRIVATE_KEY && PRIVATE_KEY.length > 60 && !PRIVATE_KEY.includes("0x...")) {
        const wallet = new ethers.Wallet(PRIVATE_KEY, provider);
        vaultContract = new ethers.Contract(VAULT_ADDRESS, artifact.abi, wallet);
        console.log("Vault Contract: Connected (Read/Write)");
    } else {
        vaultContract = new ethers.Contract(VAULT_ADDRESS, artifact.abi, provider);
        console.log("Vault Contract: Connected (Read-Only)");
    }
} catch (e) {
    console.warn("Contract ABI not found or Provider Error. Skipping contract init.", e.message);
}

// ------------------------------------------------------------------
// API ENDPOINTS
// ------------------------------------------------------------------

// API: Get Target Info (PFP, Stats)
app.get('/api/target', async (req, res) => {
    try {
        let pfpUrl = "https://wrapcast.com/avatar.png"; // Default
        let username = "swim";

        // If Neynar Key is present, fetch real data
        if (neynarClient) {
            try {
                const user = await neynarClient.fetchBulkUsers([TARGET_FID]);
                if (user && user.users && user.users[0]) {
                    pfpUrl = user.users[0].pfp_url;
                    username = user.users[0].username;
                }
            } catch (e) {
                console.warn("Neynar Fetch Failed", e.message);
            }
        }

        // Mock Trades (until webhook DB is built)
        const recentTrades = [
            { hash: "0x3a...91b", type: "BUY", token: "DEGEN", amount: "420.0" },
            { hash: "0x88...22a", type: "SELL", token: "ETH", amount: "0.5" }
        ];

        res.json({
            fid: TARGET_FID,
            username,
            pfpUrl,
            status: "TRACKING_ACTIVE",
            recentTrades
        });
    } catch (e) {
        console.error("Error fetching target:", e);
        res.status(500).json({ error: "Failed to fetch target data" });
    }
});

// WEBHOOK: Target Executed a Trade
app.post('/api/webhook', async (req, res) => {
    console.log("Webhook Received:", req.body);

    const event = req.body;

    // TODO: Verify Webhook Signature (Security)

    // Check if it's a swap from our Target
    if (event.type === 'swap') {
        // Logic:
        // 1. Parse TokenIn, TokenOut, Amount
        // 2. Call Vault.executeSwap() via Ethers
        console.log("Target Swapped! Executing Copy...");

        if (vaultContract && PRIVATE_KEY) {
            try {
                // MOCK EXECUTION
                // const tx = await vaultContract.executeSwap(...);
                // await tx.wait();
                console.log("Swap Executed on Vault");
            } catch (e) {
                console.error("Vault Execution Failed", e);
            }
        }
    }

    res.status(200).send('OK');
});

app.listen(PORT, () => {
    console.log(`CopyTrader Backend running on port ${PORT}`);
});
