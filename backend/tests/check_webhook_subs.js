const dotenv = require('dotenv');
const path = require('path');

const envPath = path.join(__dirname, '../.env');
dotenv.config({ path: envPath });

const NEYNAR_API_KEY = process.env.NEYNAR_API_KEY;

async function checkSubs() {
    if (!NEYNAR_API_KEY) return;
    try {
        console.log("Fetching Webhooks...");
        const listRes = await fetch(`https://api.neynar.com/v2/farcaster/webhook/list`, {
            headers: { 'accept': 'application/json', 'api_key': NEYNAR_API_KEY }
        });
        const listData = await listRes.json();
        const myHook = (listData.webhooks || []).find(h => h.target_url && h.target_url.includes("drown.bushleague.xyz"));

        if (!myHook) {
            console.log("❌ No Drown Webhook found.");
            return;
        }

        console.log(`✅ Found Webhook: ${myHook.name} (${myHook.webhook_id})`);

        // Handle different subscription structures (Neynar API varies)
        const sub = myHook.subscription || {};
        const filters = sub.filters || sub;

        if (filters["trade.created"]) {
            const fids = filters["trade.created"].fids || [];
            console.log(`\n🎯 Tracked FIDs for 'trade.created': [${fids.length}]`);
            console.log(fids.join(", "));
        } else {
            console.log("❌ No 'trade.created' filter found.");
        }

    } catch (e) {
        console.error(e);
    }
}

checkSubs();
