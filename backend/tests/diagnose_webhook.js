const dotenv = require('dotenv');
const path = require('path');

const envPath = path.join(__dirname, '../.env');
dotenv.config({ path: envPath });

const NEYNAR_API_KEY = process.env.NEYNAR_API_KEY;

async function diagnose() {
    console.log("🔍 DIAGNOSING NEYNAR WEBHOOK ISSUES...\n");

    if (!NEYNAR_API_KEY) {
        console.error("❌ NEYNAR_API_KEY not set!");
        return;
    }

    // 1. Check webhook exists and configuration
    console.log("[1] Checking webhook configuration...");
    const listRes = await fetch(`https://api.neynar.com/v2/farcaster/webhook/list`, {
        headers: { accept: 'application/json', api_key: NEYNAR_API_KEY }
    });

    if (!listRes.ok) {
        console.error(`❌ Failed to list webhooks: ${listRes.status}`);
        const text = await listRes.text();
        console.error(text);
        return;
    }

    const listData = await listRes.json();
    const myHook = (listData.webhooks || []).find(h => h.target_url && h.target_url.includes("drown.bushleague.xyz"));

    if (!myHook) {
        console.error("❌ No Drown webhook found!");
        return;
    }

    console.log(`✅ Webhook Found: ${myHook.webhook_id}`);
    console.log(`   Name: ${myHook.name || 'N/A'}`);
    console.log(`   URL: ${myHook.target_url}`);
    console.log(`   Active: ${myHook.active !== false ? 'YES ✅' : 'NO ❌'}`);
    console.log(`   Status: ${myHook.status || 'N/A'}`);

    // 2. Check subscription structure
    console.log("\n[2] Checking subscription structure...");
    const sub = myHook.subscription || {};
    const filters = sub.filters || sub;

    console.log("Full subscription:", JSON.stringify(sub, null, 2));
    console.log("\nFilters:", JSON.stringify(filters, null, 2));

    const tradeSub = filters["trade.created"];
    if (!tradeSub) {
        console.error("❌ 'trade.created' subscription is MISSING!");
        console.log("Available event types:", Object.keys(filters));
        return;
    }

    console.log(`✅ 'trade.created' subscription exists`);
    console.log(`   FIDs: ${JSON.stringify(tradeSub.fids || [])}`);
    console.log(`   FID Count: ${(tradeSub.fids || []).length}`);

    // 3. Check webhook URL format
    console.log("\n[3] Checking webhook URL...");
    const expectedUrl = "https://drown.bushleague.xyz/api/webhook";
    if (myHook.target_url !== expectedUrl && !myHook.target_url.includes("/api/webhook")) {
        console.warn(`⚠️  Webhook URL might be wrong:`);
        console.warn(`   Current: ${myHook.target_url}`);
        console.warn(`   Expected: ${expectedUrl}`);
    } else {
        console.log(`✅ Webhook URL looks correct: ${myHook.target_url}`);
    }

    // 4. Test if endpoint is reachable
    console.log("\n[4] Testing endpoint reachability...");
    try {
        const testRes = await fetch(myHook.target_url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type: 'test', data: {} })
        });
        console.log(`   Status: ${testRes.status}`);
        if (testRes.status === 200 || testRes.status === 401) {
            console.log("✅ Endpoint is reachable (401 is expected without signature)");
        } else {
            console.warn(`⚠️  Unexpected status: ${testRes.status}`);
        }
    } catch (e) {
        console.error(`❌ Endpoint not reachable: ${e.message}`);
    }

    // 5. Check for webhook status/health endpoint
    console.log("\n[5] Checking webhook details...");
    try {
        const detailRes = await fetch(`https://api.neynar.com/v2/farcaster/webhook?webhook_id=${myHook.webhook_id}`, {
            headers: { accept: 'application/json', api_key: NEYNAR_API_KEY }
        });
        if (detailRes.ok) {
            const detailData = await detailRes.json();
            console.log("Webhook details:", JSON.stringify(detailData, null, 2));
        }
    } catch (e) {
        console.warn(`Could not fetch webhook details: ${e.message}`);
    }

    console.log("\n📋 SUMMARY:");
    console.log(`   - Webhook ID: ${myHook.webhook_id}`);
    console.log(`   - Active: ${myHook.active !== false ? 'YES' : 'NO'}`);
    console.log(`   - URL: ${myHook.target_url}`);
    console.log(`   - Tracked FIDs: ${(tradeSub.fids || []).length}`);
    console.log(`   - FIDs: ${JSON.stringify(tradeSub.fids || [])}`);
}

diagnose().catch(console.error);

