require('dotenv').config({ path: '../.env' });
const fetch = require('node-fetch');

const AUTH_TOKEN = process.env.ALCHEMY_AUTH_TOKEN;

if (!AUTH_TOKEN) {
    console.error('❌ ALCHEMY_AUTH_TOKEN not set in environment');
    process.exit(1);
}

async function run() {
    console.log("Checking Alchemy Webhooks...");
    const url = 'https://dashboard.alchemy.com/api/team-webhooks';

    try {
        const res = await fetch(url, {
            headers: { 'X-Alchemy-Token': AUTH_TOKEN }
        });

        if (res.status !== 200) {
            console.log(`Error: ${res.status} ${res.statusText}`);
            console.log(await res.text());
            return;
        }

        const json = await res.json();
        console.log("Webhooks Found:", json.data.length);

        json.data.forEach(h => {
            console.log("HOOK OBJECT:", JSON.stringify(h, null, 2));
        });

    } catch (e) {
        console.error("Fetch failed:", e);
    }
}

run();
