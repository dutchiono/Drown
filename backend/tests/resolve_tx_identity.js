const { ethers } = require('ethers');
const dotenv = require('dotenv');
const path = require('path');

const envPath = path.join(__dirname, '../.env');
dotenv.config({ path: envPath });

const NEYNAR_API_KEY = process.env.NEYNAR_API_KEY;
const TX_HASH = "0x63d5afbe9b555a03b59c211a10258d23c8276d2307ce2ca57516059d321b67d3"; // User provided
const BASE_RPC = "https://mainnet.base.org";

// FIDs to check against
const SUSPECTS = {
    "ionoi.eth": 474867,
    "beenakirola": 929646,
    "swim": 268455
};

async function run() {
    try {
        // 1. Get Transaction Signer
        console.log(`1. Fetching TX from Base: ${TX_HASH}...`);
        const provider = new ethers.JsonRpcProvider(BASE_RPC);
        const tx = await provider.getTransaction(TX_HASH);

        if (!tx) {
            console.error("❌ Transaction not found on Base Mainnet.");
            return;
        }

        const signerAddress = tx.from.toLowerCase();
        console.log(`✅ TX Signer: ${signerAddress}`);

        // 2. Fetch User Verifications from Neynar
        if (!NEYNAR_API_KEY) {
            console.warn("⚠️ No Neynar API Key found. Cannot check verifications.");
            return;
        }

        const fids = Object.values(SUSPECTS).join(",");
        console.log(`\n2. Checking Verifications for FIDs: ${fids}...`);

        const url = `https://api.neynar.com/v2/farcaster/user/bulk?fids=${fids}`;
        const res = await fetch(url, { headers: { 'accept': 'application/json', 'api_key': NEYNAR_API_KEY } });
        const data = await res.json();
        const users = data.users || [];

        let matchFound = false;

        users.forEach(u => {
            const verifications = (u.verifications || []).map(v => v.toLowerCase());
            // Also check custody address
            if (u.custody_address) verifications.push(u.custody_address.toLowerCase());
            // Also check verified_addresses object if structure differs
            if (u.verified_addresses) {
                u.verified_addresses.eth_addresses.forEach(a => verifications.push(a.toLowerCase()));
            }

            const isSigner = verifications.includes(signerAddress);
            const status = isSigner ? "✅ MATCH" : "❌ No match";

            console.log(`\nUser: @${u.username} (FID ${u.fid})`);
            console.log(`Status: ${status}`);
            if (isSigner) {
                matchFound = true;
                console.log(`🎉 PROOF: This transaction was signed by @${u.username}'s verified address.`);
            }
        });

        if (!matchFound) {
            console.log("\n⚠️ Mystery: The signer address is NOT verified by swim, ionoi.eth, or beenakirola.");
        }

    } catch (e) {
        console.error("Error:", e);
    }
}

run();
