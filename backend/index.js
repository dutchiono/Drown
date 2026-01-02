require('dotenv').config();
const express = require('express');
const { ethers } = require('ethers');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());

// CONFIG
const PORT = process.env.PORT || 4000;
const VAULT_ADDRESS = process.env.VAULT_ADDRESS;
const RPC_URL = process.env.RPC_URL || "http://127.0.0.1:8545"; // Default hardhat
const PRIVATE_KEY = process.env.MANAGER_PRIVATE_KEY; // 0x...

// Load ABI (Assumes contracts are compiled)
const ABI_PATH = path.join(__dirname, '../contracts/artifacts/contracts/CopyVault.sol/CopyVault.json');
let VAULT_ABI = [];
try {
    const artifact = JSON.parse(fs.readFileSync(ABI_PATH, 'utf8'));
    VAULT_ABI = artifact.abi;
} catch (e) {
    console.warn("Artifact not found, please compile contracts first");
}

let provider, wallet, vaultContract;

async function init() {
    if (PRIVATE_KEY && VAULT_ADDRESS) {
        provider = new ethers.JsonRpcProvider(RPC_URL);
        wallet = new ethers.Wallet(PRIVATE_KEY, provider);
        vaultContract = new ethers.Contract(VAULT_ADDRESS, VAULT_ABI, wallet);
        console.log("Executor initialized for Vault:", VAULT_ADDRESS);
    }
}

// WEBHOOK
app.post('/api/webhook', async (req, res) => {
    // 1. Validate Signature (TODO)
    const { type, data } = req.body;

    console.log("Webhook received:", type);

    if (type === 'transaction') {
        const tx = data; // Simplified structure
        // Logic: Did the Target buy something?
        // if (tx.to === UNISWAP_ROUTER) ... 

        console.log("Target Transaction observed:", tx.hash);

        // EXECUTE COPY
        // await vaultContract.executeSwap(...)
    }

    res.json({ received: true });
});

app.listen(PORT, async () => {
    console.log(`Backend running on port ${PORT}`);
    await init();
});
