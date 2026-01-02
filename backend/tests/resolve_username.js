require('dotenv').config({ path: 'backend/.env' });
const fetch = require('node-fetch');

async function run() {
    // 1. Check known good (3)
    console.log("Checking FID 3 (dwr)...");
    let res = await fetch(`https://api.neynar.com/v2/farcaster/user/bulk?fids=3`, { headers: { api_key: process.env.NEYNAR_API_KEY } });
    let json = await res.json();
    if (json.users && json.users.length > 0) console.log("✅ FID 3 Succeeded.");
    else console.log("❌ FID 3 Failed.");

    // 2. Check ionoi.eth by username
    console.log("\nChecking username 'ionoi.eth'...");
    res = await fetch(`https://api.neynar.com/v2/farcaster/user/search?q=ionoi.eth&viewer_fid=3`, { headers: { api_key: process.env.NEYNAR_API_KEY } });
    json = await res.json();

    if (json.result && json.result.users) {
        const user = json.result.users.find(u => u.username === 'ionoi.eth');
        if (user) {
            console.log(`FOUND: @${user.username}`);
            console.log(`FID: ${user.fid}`);
            console.log(`Verifications:`, user.verifications || "None");
        } else {
            console.log("User 'ionoi.eth' not found in search results.");
            // Dump partials
            json.result.users.forEach(u => console.log(`- @${u.username} (${u.fid})`));
        }
    }
}
run();
