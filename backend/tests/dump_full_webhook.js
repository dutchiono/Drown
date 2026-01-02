const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: '/var/www/drown/backend/.env' });

async function dump() {
    const res = await fetch("https://api.neynar.com/v2/farcaster/webhook/list", {
        headers: { api_key: process.env.NEYNAR_API_KEY }
    });
    const data = await res.json();
    const myHook = data.webhooks.find(h => h.target_url.includes("drown"));
    console.log(JSON.stringify(myHook, null, 2));
}

dump();
