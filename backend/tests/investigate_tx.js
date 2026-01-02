require('dotenv').config({ path: '../.env' });
const { ethers } = require('ethers');
const fetch = require('node-fetch'); // Ensure node-fetch is available or use native fetch

const TX_HASH = "0x9e4a85f79bb3156b3a19d17a451907c1f99687f0e946e8753883837c6c3eaa37";
const NEYNAR_API_KEY = process.env.NEYNAR_API_KEY;

async function run() {
    console.log(`🔍 Investigating TX: ${TX_HASH}`);

    // 1. Get TX Details (Signer)
    const provider = new ethers.JsonRpcProvider(process.env.RPC_URL || "https://mainnet.base.org");
    const tx = await provider.getTransaction(TX_HASH);

    if (!tx) {
        console.error("❌ TX Not Found on Network. Wrong chain?");
        return;
    }

    console.log(`\n✅ TX Found!`);
    console.log(`From (Signer): ${tx.from}`);
    console.log(`To (Interacted): ${tx.to}`);
    console.log(`Value: ${ethers.formatEther(tx.value)} ETH`);
    console.log(`Data (First 64 chars): ${tx.data.slice(0, 64)}...`);

    // 2. Ask Neynar: Who owns this address?
    console.log(`\n🕵️ Asking Neynar to identify: ${tx.from}`);
    const start = Date.now();

    // We can't query by address directly in all endpoints easily, but let's try user/bulk or search?
    // Actually user/by_verified_address is best (if available in sdk) or just check if it matches our targets.

    // Better strategy: Check if this address is verified by ANY of our tracked user's FIDs?
    // Or just reverse lookup.
    // Let's use the 'user/bulk' endpoint with 'custody_address' IF that works, or 'verified_address' which is tricky.
    // Neynar v2 has 'user/bulk' which accepts FIDs or addresses? No, mostly FIDs.
    // But wait, we can just check if this address matches our known Shadow FID's verifications.

    const url = `https://api.neynar.com/v2/farcaster/user/search?q=${tx.from}&viewer_fid=3`;
    // Searching the address often finds the user.

    try {
        const res = await fetch(url, { headers: { api_key: NEYNAR_API_KEY } });
        const json = await res.json();

        console.log("--- Neynar Search Result ---");
        // console.log(JSON.stringify(json, null, 2));

        if (json.result && json.result.users && json.result.users.length > 0) {
            json.result.users.forEach(u => {
                console.log(`IDENTIFIED USER: @${u.username} (FID: ${u.fid})`);
                console.log(`Verifications: ${u.verifications ? u.verifications.length : 0}`);
                if (u.fid === 929646) console.log("🎯 MATCHES SHADOW FID!");
                if (u.fid === 474867) console.log("🎯 MATCHES PRIMARY FID!");
            });
        } else {
            console.log("⚠️ No direct user found via search for this address.");
        }

    } catch (e) {
        console.error("Neynar API Error:", e);
    }

}

run();
