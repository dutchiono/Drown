const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

// Load .env from backend root
const envPath = path.join(__dirname, '../.env');
dotenv.config({ path: envPath });

const NEYNAR_API_KEY = process.env.NEYNAR_API_KEY;
// IONOI FID from screenshot
const IONOI_FID = 474867;

async function drive() {
    console.log(`[MANUAL] Force Adding 'ionoi' (${IONOI_FID})...`);

    // 1. GET LIST
    const listRes = await fetch(`https://api.neynar.com/v2/farcaster/webhook/list`, {
        headers: { accept: 'application/json', api_key: NEYNAR_API_KEY }
    });
    const listData = await listRes.json();
    const myHook = (listData.webhooks || []).find(h => h.target_url && h.target_url.includes("drown.bushleague.xyz"));

    if (!myHook) {
        console.error("❌ No Webhook found for Drown.");
        process.exit(1);
    }

    // 2. PREPARE SUBSCRIPTION with PROVEN SCHEMA
    const sub = myHook.subscription || {};
    const filters = sub.filters || sub;
    const tradeSub = filters["trade.created"] || { fids: [] };

    const currentFids = tradeSub.fids || [];
    if (currentFids.includes(IONOI_FID)) {
        console.log("✅ IONOI Already Tracked.");
        return;
    }

    console.log("Current FIDs:", currentFids);
    const newFids = [...currentFids, IONOI_FID];

    const newFilters = { ...filters };
    newFilters["trade.created"] = { ...tradeSub, fids: newFids };

    // 3. PUT
    const payload = {
        webhook_id: myHook.webhook_id,
        name: "ionoi",
        url: myHook.target_url,
        subscription: newFilters // Flattened filters logic
    };

    const updateRes = await fetch(`https://api.neynar.com/v2/farcaster/webhook`, {
        method: 'PUT',
        headers: {
            'accept': 'application/json',
            'api_key': NEYNAR_API_KEY,
            'content-type': 'application/json'
        },
        body: JSON.stringify(payload)
    });

    if (updateRes.ok) {
        const data = await updateRes.json();
        const resFilters = data.webhook.subscription.filters || data.webhook.subscription;
        if (resFilters["trade.created"].fids.includes(IONOI_FID)) {
            console.log(`🎉 SUCCESS: Added 'ionoi' (${IONOI_FID}).`);
        } else {
            console.log("⚠️ POST-CHECK: Server OK but ID not in instant response (might be async).");
        }
    } else {
        console.error(`❌ FAILED: ${await updateRes.text()}`);
    }
}

drive();
