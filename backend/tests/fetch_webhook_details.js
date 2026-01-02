const dotenv = require('dotenv');
const path = require('path');

const envPath = path.join(__dirname, '../.env');
dotenv.config({ path: envPath });

const NEYNAR_API_KEY = process.env.NEYNAR_API_KEY;
const WEBHOOK_ID = "01KDY12F9XFHGHT57SJRYKX79E"; // The specific Drown webhook ID found earlier

async function fetchWebhookDetails() {
    if (!NEYNAR_API_KEY) return;
    try {
        console.log(`fetching details for webhook: ${WEBHOOK_ID}...`);
        const url = `https://api.neynar.com/v2/farcaster/webhook?webhook_id=${WEBHOOK_ID}`;
        const res = await fetch(url, {
            headers: { 'accept': 'application/json', 'api_key': NEYNAR_API_KEY }
        });

        if (!res.ok) {
            console.error(`❌ FAILED: ${res.status} ${res.statusText}`);
            console.error(await res.text());
            return;
        }

        const data = await res.json();
        const hook = data.webhook;

        console.log("RAW RESPONSE:", JSON.stringify(data, null, 2));

    } catch (e) {
        console.error("Error:", e);
    }
}

fetchWebhookDetails();
