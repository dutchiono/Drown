const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

// Load .env from backend root
const envPath = path.join(__dirname, '../.env');
console.log(`[DEBUG] Loading .env from: ${envPath}`);

if (fs.existsSync(envPath)) {
    console.log("[DEBUG] File exists ✅");
} else {
    console.error("[DEBUG] File DOES NOT EXIST ❌");
    // Try current dir just in case
    console.log(`[DEBUG] CWD: ${process.cwd()}`);
}

const result = dotenv.config({ path: envPath });
if (result.error) {
    console.error("[DEBUG] dotenv error:", result.error);
}

const NEYNAR_API_KEY = process.env.NEYNAR_API_KEY;

if (!NEYNAR_API_KEY) {
    console.error("❌ CRITICAL: NEYNAR_API_KEY is undefined in process.env");
    console.log("[DEBUG] Env Keys found:", Object.keys(process.env).filter(k => k.startsWith('NEYNAR')));
    process.exit(1);
} else {
    console.log(`[DEBUG] Key Loaded: ${NEYNAR_API_KEY.slice(0, 5)}...${NEYNAR_API_KEY.slice(-5)} (Length: ${NEYNAR_API_KEY.length})`);
}

const BASE_URL = "https://api.neynar.com/v2/farcaster/webhook";

async function verifyContract() {
    console.log("🔍 Starting Neynar Contract Verification...");

    // 1. GET LIST
    console.log("\n[1] Fetching Webhook List...");
    const listRes = await fetch(`${BASE_URL}/list`, {
        headers: { accept: 'application/json', api_key: NEYNAR_API_KEY }
    });

    if (!listRes.ok) {
        throw new Error(`Failed to list webhooks: ${listRes.status} ${await listRes.text()}`);
    }

    const listData = await listRes.json();
    const hooks = listData.webhooks || [];
    console.log(`✅ Found ${hooks.length} webhooks.`);

    // 2. FIND TARGET WEBHOOK
    const myHook = hooks.find(h => h.target_url && h.target_url.includes("drown.bushleague.xyz"));
    if (!myHook) {
        console.error("❌ Could not find Drown webhook (drown.bushleague.xyz). Aborting.");
        process.exit(1);
    }
    console.log(`✅ Identified Webhook ID: ${myHook.webhook_id}`);

    // IMPORTANT: Neynar V2 vs Standard structure
    // The previous log showed: { subscription: { filters: { "trade.created": ... } } }
    // So we must handle `filters`.

    const sub = myHook.subscription || {};
    const filters = sub.filters || sub; // Fallback if structure flat

    console.log("📜 Current Filters Schema:");
    console.log(JSON.stringify(filters, null, 2));

    // CHECK SCHEMA
    const tradeSub = filters["trade.created"];
    if (!tradeSub) {
        console.warn("⚠️ 'trade.created' key is MISSING from subscription filters. We need to add it.");
    } else {
        console.log("ℹ️ 'trade.created' exists. FIDs:", tradeSub.fids);
    }

    // 3. ATTEMPT UPDATE (The Contract Test)
    const TEST_FID = 3;
    let currentFids = tradeSub?.fids || [];
    const isAlreadyTracked = currentFids.map(Number).includes(TEST_FID);

    if (isAlreadyTracked) {
        console.log("ℹ️ Test FID (3) already tracked. Skipping update to avoid redundancy.");
        // We will TRY REMOVING IT then to prove control? No, let's just assert structure for now.
    } else {
        console.log(`\n[2] Attempting to ADD FID ${TEST_FID} to 'subscription.filters.trade.created.fids'...`);

        // CONSTRUCT PAYLOAD
        // We need to keep existing filters
        const newFilters = { ...filters };

        // Ensure trade.created object exists
        if (!newFilters["trade.created"]) {
            newFilters["trade.created"] = {};
        }

        // Update FIDs
        newFilters["trade.created"].fids = [...currentFids, TEST_FID];

        // Prepare Subscription Object (nesting filters)
        // If the API demands 'subscription: { trade.created: ... }' vs 'subscription: { filters: ... }'
        // Docs usually imply top-level keys in subscription. Let's try matching the GET structure first.

        // Actually, based on GET response: "subscription": { "filters": { ... } }
        // BUT standard PUT usually takes "subscription": { "trade.created": ... } directly?
        // Let's try formatting it EXACTLY as the GET response gave it to us (Safest Contract)

        const newSubscription = { ...sub };
        newSubscription.filters = newFilters;

        // NOTE: Some APIs flatten filters on PUT. If this fails, we try flattening.

        const payload = {
            webhook_id: myHook.webhook_id,
            name: "ionoi", // Explicitly Set Name
            url: myHook.target_url, // Explicitly Set URL
            subscription: newFilters // TRYING FLATTENED FIRST (Docs usually show subscription keys directly)
            // Wait, the doc example showed "subscription": { "cast.created": ... }
            // But GET returned "subscription": { "filters": ... }
            // Let's try sending the filters OBJECT as the subscription value.
        };

        console.log("📤 Sending PUT Payload:", JSON.stringify(payload, null, 2));

        const updateRes = await fetch(BASE_URL, {
            method: 'PUT',
            headers: {
                'accept': 'application/json',
                'api_key': NEYNAR_API_KEY,
                'content-type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        if (!updateRes.ok) {
            throw new Error(`❌ PUT Failed: ${updateRes.status} ${await updateRes.text()}`);
        }

        const updateData = await updateRes.json();
        // Check new structure
        // Verify response structure (it might return nested filters again)
        const resSub = updateData.webhook.subscription || {};
        const resFilters = resSub.filters || resSub;

        console.log("✅ PUT Success. Response Filters:", JSON.stringify(resFilters["trade.created"], null, 2));

        // Verify it stuck
        const confirmedFids = resFilters["trade.created"].fids.map(Number);
        if (confirmedFids.includes(TEST_FID)) {
            console.log("🎉 CONTRACT VERIFIED: New FID accepted.");
        } else {
            console.error("❌ CONTRACT FAILURE: Server returned success but FID is missing.");
            process.exit(1);
        }
    }
}

verifyContract().catch(e => {
    console.error(e);
    process.exit(1);
});
