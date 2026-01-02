const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

const envPath = path.join(__dirname, '../.env');
dotenv.config({ path: envPath });

const NEYNAR_API_KEY = process.env.NEYNAR_API_KEY;
const TARGETS_FILE = path.join(__dirname, '../data/targets.json');

function getTargets() {
    if (!fs.existsSync(TARGETS_FILE)) return [];
    return JSON.parse(fs.readFileSync(TARGETS_FILE, 'utf-8'));
}

async function forceSync() {
    if (!NEYNAR_API_KEY) return;
    try {
        console.log("Forcing Webhook Sync...");

        // 1. Get All FIDs
        const targets = getTargets();
        const allFids = new Set();
        targets.forEach(t => {
            allFids.add(t.fid);
            if (t.shadowFids) t.shadowFids.forEach(sf => allFids.add(sf));
        });
        const desiredFids = Array.from(allFids);
        console.log(`Desired FIDs (${desiredFids.length}): ${desiredFids.join(", ")}`);

        // 2. Get Hook
        const listRes = await fetch(`https://api.neynar.com/v2/farcaster/webhook/list`, {
            headers: { 'accept': 'application/json', 'api_key': NEYNAR_API_KEY }
        });
        const listData = await listRes.json();
        const myHook = listData.webhooks.find(h => h.target_url && h.target_url.includes("drown.bushleague.xyz"));

        if (!myHook) {
            console.error("No webhook found for drown.bushleague.xyz");
            return;
        }

        console.log(`Updating Webhook: ${myHook.webhook_id}`);

        // 3. Update
        const body = {
            webhook_id: myHook.webhook_id,
            name: myHook.name || "Drown Webhook",
            url: myHook.target_url,
            url: myHook.target_url,
            subscription: {
                "trade.created": {
                    fids: desiredFids
                }
            }
        };

        const updateRes = await fetch(`https://api.neynar.com/v2/farcaster/webhook`, {
            method: 'PUT',
            headers: {
                'accept': 'application/json',
                'api_key': NEYNAR_API_KEY,
                'content-type': 'application/json'
            },
            body: JSON.stringify(body)
        });

        if (updateRes.ok) {
            console.log("✅ SYNC SUCCESS! Webhook updated.");
        } else {
            console.log("❌ SYNC FAILED:", await updateRes.text());
        }

    } catch (e) {
        console.error(e);
    }
}

forceSync();
