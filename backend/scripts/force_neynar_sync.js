const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

// Load .env from backend root
const envPath = path.join(__dirname, '../.env');
dotenv.config({ path: envPath });

const NEYNAR_API_KEY = process.env.NEYNAR_API_KEY;
const TARGETS_FILE = path.join(__dirname, '../data/targets.json');

// --- VERIFIED SYNC LOGIC (COPIED FROM INDEX.JS) ---
async function syncNeynarWebhook(newFid) {
    if (!NEYNAR_API_KEY) return;
    try {
        console.log(`[SYNC] Processing FID ${newFid}...`);

        // 1. Find Webhook
        const listRes = await fetch(`https://api.neynar.com/v2/farcaster/webhook/list`, {
            headers: { 'accept': 'application/json', 'api_key': NEYNAR_API_KEY }
        });
        const listData = await listRes.json();
        const myHook = (listData.webhooks || []).find(h => h.target_url && h.target_url.includes("drown.bushleague.xyz"));

        if (!myHook) {
            console.error("❌ No Drown webhook found.");
            return;
        }

        // 2. Parse
        const sub = myHook.subscription || {};
        const filters = sub.filters || sub;
        const tradeSub = filters["trade.created"] || { fids: [] };
        const currentFids = tradeSub.fids || [];

        if (currentFids.includes(Number(newFid))) {
            console.log(`✅ FID ${newFid} already tracked.`);
            return;
        }

        // 3. Update
        console.log(`⏳ Adding FID ${newFid} to upstream...`);
        const newFilters = { ...filters };
        newFilters["trade.created"] = { ...tradeSub, fids: [...currentFids, Number(newFid)] };

        const payload = {
            webhook_id: myHook.webhook_id,
            name: "ionoi",
            url: myHook.target_url,
            subscription: newFilters
        };

        const updateRes = await fetch(`https://api.neynar.com/v2/farcaster/webhook`, {
            method: 'PUT',
            headers: { 'accept': 'application/json', 'api_key': NEYNAR_API_KEY, 'content-type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (updateRes.ok) {
            console.log(`🎉 SUCCESS: Synced FID ${newFid}`);
        } else {
            console.error(`❌ FAILED: ${await updateRes.text()}`);
        }

    } catch (e) {
        console.error("Error:", e);
    }
}

// --- MAIN EXECUTION ---
async function run() {
    if (!fs.existsSync(TARGETS_FILE)) {
        console.log("No targets.json found locally.");
        return;
    }
    const targets = JSON.parse(fs.readFileSync(TARGETS_FILE, 'utf-8'));
    console.log(`Found ${targets.length} targets locally.`);

    for (const t of targets) {
        await syncNeynarWebhook(t.fid);
    }
}

run();
