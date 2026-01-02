const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

const envPath = path.join(__dirname, '../.env');
dotenv.config({ path: envPath });

const NEYNAR_API_KEY = process.env.NEYNAR_API_KEY;

async function check() {
    console.log("🔍 Checking Upstream Webhook State...");
    const listRes = await fetch(`https://api.neynar.com/v2/farcaster/webhook/list`, {
        headers: { accept: 'application/json', api_key: NEYNAR_API_KEY }
    });
    const listData = await listRes.json();
    const myHook = (listData.webhooks || []).find(h => h.target_url && h.target_url.includes("drown.bushleague.xyz"));

    if (!myHook) {
        console.error("❌ No Drown webhook found!");
        return;
    }

    console.log(`✅ Webhook Found: ${myHook.webhook_id}`);
    console.log(`   Name: ${myHook.name || myHook.title}`);
    console.log(`   URL:  ${myHook.target_url}`);

    const sub = myHook.subscription || {};
    const filters = sub.filters || sub;
    const tradeSub = filters["trade.created"];

    if (!tradeSub) {
        console.error("❌ 'trade.created' subscription SHOULD EXIST but is missing.");
    } else {
        console.log(`✅ 'trade.created' Active. FIDs: ${JSON.stringify(tradeSub.fids)}`);

        // Check for swim & ionoi
        const swim = tradeSub.fids.includes(268455);
        const ionoi = tradeSub.fids.includes(474867);
        console.log(`   - swim (268455): ${swim ? "TRACKED" : "MISSING ❌"}`);
        console.log(`   - ionoi (474867): ${ionoi ? "TRACKED" : "MISSING ❌"}`);
    }
}

check();
