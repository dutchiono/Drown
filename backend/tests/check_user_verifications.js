require('dotenv').config({ path: '../.env' });
const fetch = require('node-fetch');

const FID = 474867;
const TARGET_ADDR = "0x8dfbdeec8c5d4970bb5f481c6ec7f73fa1c65be5";

async function run() {
    const url = `https://api.neynar.com/v2/farcaster/user/bulk?fids=${FID}`;
    const res = await fetch(url, { headers: { api_key: process.env.NEYNAR_API_KEY } });
    const json = await res.json();

    // console.log(JSON.stringify(json, null, 2));

    if (json.users && json.users.length > 0) {
        const user = json.users[0];
        console.log(`User: ${user.username} (FID: ${user.fid})`);

        const ethAddrs = user.verified_addresses.eth_addresses;
        console.log(`Verified Addresses (${ethAddrs.length}):`, ethAddrs);

        const match = ethAddrs.find(a => a.toLowerCase() === TARGET_ADDR.toLowerCase());
        if (match) {
            console.log("\n✅ Address IS verified by this FID.");
        } else {
            console.log("\n❌ Address is NOT verified by this FID.");
            console.log(`Target: ${TARGET_ADDR}`);
        }
    } else {
        console.log("User not found.");
    }
}

run();
