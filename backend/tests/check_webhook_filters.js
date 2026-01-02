const dotenv = require('dotenv');
const path = require('path');

const envPath = path.join(__dirname, '../.env');
dotenv.config({ path: envPath });

const NEYNAR_API_KEY = process.env.NEYNAR_API_KEY;

async function checkFilters() {
    console.log("🔍 Checking for restrictive webhook filters...\n");

    const listRes = await fetch(`https://api.neynar.com/v2/farcaster/webhook/list`, {
        headers: { accept: 'application/json', api_key: NEYNAR_API_KEY }
    });

    const listData = await listRes.json();
    const myHook = (listData.webhooks || []).find(h => h.target_url && h.target_url.includes("drown.bushleague.xyz"));

    if (!myHook) {
        console.error("❌ No webhook found!");
        return;
    }

    const sub = myHook.subscription || {};
    const filters = sub.filters || sub;
    const tradeSub = filters["trade.created"];

    if (!tradeSub) {
        console.error("❌ No trade.created subscription!");
        return;
    }

    console.log("Current trade.created filters:");
    console.log(JSON.stringify(tradeSub, null, 2));

    // Check for restrictive filters
    const issues = [];

    if (tradeSub.minimum_trader_neynar_score !== undefined && tradeSub.minimum_trader_neynar_score > 0) {
        issues.push(`⚠️  minimum_trader_neynar_score is set to ${tradeSub.minimum_trader_neynar_score} - this might filter out trades!`);
    }

    if (tradeSub.minimum_token_amount_usdc !== undefined && tradeSub.minimum_token_amount_usdc > 0) {
        issues.push(`⚠️  minimum_token_amount_usdc is set to ${tradeSub.minimum_token_amount_usdc} - this might filter out trades!`);
    }

    if (issues.length > 0) {
        console.log("\n❌ POTENTIAL ISSUES FOUND:");
        issues.forEach(i => console.log(i));
        console.log("\n💡 Consider removing these filters or setting them to 0 to receive all trades.");
    } else {
        console.log("\n✅ No restrictive filters found - all trades should be received.");
    }

    console.log(`\n📊 Tracked FIDs: ${JSON.stringify(tradeSub.fids || [])}`);
}

checkFilters().catch(console.error);

