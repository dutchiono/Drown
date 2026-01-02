const dotenv = require('dotenv');
const path = require('path');

const envPath = path.join(__dirname, '../.env');
dotenv.config({ path: envPath });

const NEYNAR_API_KEY = process.env.NEYNAR_API_KEY;

async function checkSubs() {
    if (!NEYNAR_API_KEY) return;
    try {
        console.log("Fetching Full Webhook List...");
        const listRes = await fetch(`https://api.neynar.com/v2/farcaster/webhook/list`, {
            headers: { 'accept': 'application/json', 'api_key': NEYNAR_API_KEY }
        });
        const listData = await listRes.json();

        console.log(`\nFound ${listData.webhooks.length} Total Webhooks:`);

        listData.webhooks.forEach(h => {
            console.log(`\n------------------------------------------------`);
            console.log(`ID:   ${h.webhook_id}`);
            console.log(`Name: ${h.name}`);
            console.log(`URL:  ${h.target_url}`);
            console.log(`Status: ${h.status}`);

            const sub = h.subscription || {};
            const filters = sub.filters || sub;
            const tradeFilters = filters["trade.created"];

            if (tradeFilters) {
                const fids = tradeFilters.fids || [];
                console.log(`Filters: 'trade.created' checking [${fids.length}] FIDs`);
                if (fids.length > 0 && fids.length < 10) {
                    console.log(`FIDs: ${fids.join(", ")}`);
                } else if (fids.length === 0) {
                    console.log(`⚠️  FIDs: EMPTY (Might track ALL?)`);
                } else {
                    console.log(`FIDs: (Too many to list)`);
                }
            } else {
                console.log("Filters: No 'trade.created' filter.");
            }
        });

    } catch (e) {
        console.error(e);
    }
}

checkSubs();
