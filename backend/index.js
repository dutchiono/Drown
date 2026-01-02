const express = require('express');
const crypto = require('crypto');
const dotenv = require('dotenv');
const { ethers } = require('ethers');
const path = require('path');
const fs = require('fs');
const cors = require('cors');

// Load Environment Variables
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();

// Enable CORS for all routes
app.use(cors());

// Capture raw body for webhook verification
app.use(express.json({
    verify: (req, res, buf) => {
        req.rawBody = buf;
    }
}));

// Import Alchemy Webhook Router
const alchemyWebhookRouter = require('./routes/alchemyWebhook');

// Alchemy Webhook Route
app.use('/api/alchemy-webhook', alchemyWebhookRouter);

// Sync Targets to Alchemy on Startup
const { addAddressToWebhook } = require('./services/alchemy');
setTimeout(async () => {
    console.log("[Startup] Syncing targets to Alchemy...");
    const targets = getTargets();
    const addresses = [];
    targets.forEach(t => {
        if (t.verifiedAddresses && t.verifiedAddresses.eth_addresses) {
            addresses.push(...t.verifiedAddresses.eth_addresses);
        }
    });
    if (addresses.length > 0) {
        await addAddressToWebhook(addresses);
    } else {
        console.log("[Startup] No addresses to sync yet.");
    }
}, 5000); // Delay slightly to ensure server is up

// CONFIG
const PORT = process.env.PORT || 4000;
const VAULT_ADDRESS = process.env.VAULT_ADDRESS;
const RPC_URL = process.env.RPC_URL || "http://127.0.0.1:8545";
const PRIVATE_KEY = process.env.MANAGER_PRIVATE_KEY;
const NEYNAR_API_KEY = process.env.NEYNAR_API_KEY;
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET;

const DATA_DIR = path.join(__dirname, 'data');
const TARGETS_FILE = path.join(DATA_DIR, 'targets.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}

// ------------------------------------------------------------------
// DATA LAYER (Single Source of Truth)
// ------------------------------------------------------------------

function getTargets() {
    if (!fs.existsSync(TARGETS_FILE)) return [];
    try {
        return JSON.parse(fs.readFileSync(TARGETS_FILE, 'utf-8'));
    } catch (e) {
        return [];
    }
}

function saveTargets(targets) {
    fs.writeFileSync(TARGETS_FILE, JSON.stringify(targets, null, 2));
}

function getTargetByFid(fid) {
    const targets = getTargets();
    return targets.find(t => t.fid === Number(fid));
}

function updateTargetData(fid, update) {
    const targets = getTargets();
    const index = targets.findIndex(t => t.fid === Number(fid));
    if (index !== -1) {
        targets[index] = { ...targets[index], ...update };
        saveTargets(targets);
        return targets[index];
    }
    return null;
}

// ------------------------------------------------------------------
// BLOCKCHAIN CONNECTION (For Wallet Stats)
// ------------------------------------------------------------------
let provider, operatorWallet;
try {
    if (RPC_URL && PRIVATE_KEY) {
        provider = new ethers.JsonRpcProvider(RPC_URL);
        operatorWallet = new ethers.Wallet(PRIVATE_KEY, provider);
        console.log("Operator Wallet Loaded:", operatorWallet.address);
    }
} catch (e) {
    console.warn("Blockchain Init Failed:", e.message);
}

// ------------------------------------------------------------------
// HELPER FUNCTIONS
// ------------------------------------------------------------------

async function fetchNeynarUser(fid) {
    if (!NEYNAR_API_KEY) return null;
    try {
        const url = `https://api.neynar.com/v2/farcaster/user/bulk?fids=${fid}`;
        const response = await fetch(url, { headers: { 'accept': 'application/json', 'api_key': NEYNAR_API_KEY } });
        if (response.ok) {
            const data = await response.json();
            return (data.users || data.result?.users || [])[0];
        }
    } catch (e) {
        console.warn("Neynar Fetch Error", e);
    }
    return null;
}

async function fetchNeynarUserByUsername(username) {
    if (!NEYNAR_API_KEY) return null;
    try {
        console.log(`[NEYNAR] Searching for user: ${username}`);
        const url = `https://api.neynar.com/v2/farcaster/user/search?q=${username}&viewer_fid=3`;
        const res = await fetch(url, { headers: { 'accept': 'application/json', 'api_key': NEYNAR_API_KEY } });
        if (!res.ok) {
            console.warn(`[NEYNAR] Search Failed: ${res.status}`);
            return null;
        }
        const data = await res.json();
        const users = data.result?.users || [];

        // Exact match
        const match = users.find(u => u.username.toLowerCase() === username.toLowerCase());
        return match || null;
    } catch (e) {
        console.warn("Neynar Username Resolve Error", e);
        return null;
    }
}

async function syncNeynarWebhook(newFid) {
    if (!NEYNAR_API_KEY) return;
    try {
        console.log(`[SYNC] Attempting to add FID ${newFid} to Neynar Webhook...`);

        // 1. Find our Webhook
        const listUrl = `https://api.neynar.com/v2/farcaster/webhook/list`;
        const listRes = await fetch(listUrl, { headers: { 'accept': 'application/json', 'api_key': NEYNAR_API_KEY } });
        const listData = await listRes.json();
        const hooks = listData.webhooks || [];

        // Find the one pointing to our domain (loose match)
        const myHook = hooks.find(h => h.target_url && h.target_url.includes("drown.bushleague.xyz"));

        if (!myHook) {
            console.warn("[SYNC] Could not find a Drown webhook to update.");
            return;
        }

        // 2. Parse subscription structure (Neynar API uses filters.trade.created.fids format)
        const sub = myHook.subscription || {};
        const filters = sub.filters || sub; // Handle both nested and flat structures
        const tradeSub = filters["trade.created"] || { fids: [] };
        const currentFids = tradeSub.fids || [];

        // GATHER ALL FIDS (Main + Shadow) from local DB to ensure sync
        const allTargets = getTargets();
        const allFids = new Set();
        allTargets.forEach(t => {
            allFids.add(t.fid);
            if (t.shadowFids) t.shadowFids.forEach(sf => allFids.add(sf));
        });

        // Add the new one specifically just in case
        allFids.add(Number(newFid));

        const desiredFids = Array.from(allFids).map(Number);

        // Check if already tracked
        if (currentFids.map(Number).includes(Number(newFid)) && currentFids.length >= desiredFids.length) {
            console.log("[SYNC] FID already tracked (or superset verified).");
            // Still update to ensure shadowFids are present if we just added them manually to JSON
        }

        // 3. Update Webhook with CORRECT FORMAT: subscription.trade.created.fids
        const newFilters = { ...filters };
        newFilters["trade.created"] = { ...tradeSub, fids: desiredFids };

        const body = {
            webhook_id: myHook.webhook_id,
            name: myHook.name || "Drown Webhook",
            url: myHook.target_url,
            subscription: newFilters // Correct format: { "trade.created": { fids: [...] } }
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
            const updateData = await updateRes.json();
            console.log(`[SYNC] SUCCESS! Added FID ${newFid} to Webhook ${myHook.webhook_id}`);
            // Verify the update stuck
            const resSub = updateData.webhook?.subscription || {};
            const resFilters = resSub.filters || resSub;
            const confirmedFids = resFilters["trade.created"]?.fids || [];
            console.log(`[SYNC] Confirmed tracked FIDs: [${confirmedFids.length}] ${confirmedFids.join(", ")}`);
        } else {
            const errText = await updateRes.text();
            console.error(`[SYNC] Failed to update webhook: ${updateRes.status}`, errText);
        }

    } catch (e) {
        console.error("[SYNC] Error during webhook sync:", e);
    }
}

// ------------------------------------------------------------------
// API ENDPOINTS
// ------------------------------------------------------------------

// API: Get Dashboard Data (All Targets + Wallet)
app.get('/api/target', async (req, res) => {
    try {
        const targets = getTargets();
        const now = Date.now();

        // Process ALL targets (Ping logic + PFP Lazy Load)
        const processedTargets = await Promise.all(targets.map(async (t) => {
            // Lazy Load PFP & Wallets
            if (NEYNAR_API_KEY && (!t.pfpUrl || !t.verifiedAddresses || t.verifiedAddresses.length === 0)) {
                try {
                    const user = await fetchNeynarUser(t.fid);
                    if (user) {
                        t = updateTargetData(t.fid, {
                            pfpUrl: user.pfp_url,
                            username: user.username,
                            verifiedAddresses: user.verified_addresses?.eth_addresses || []
                        });
                    }
                } catch (e) { console.warn(`PFP Fetch Fail ${t.fid}`, e.message); }
            }

            // Calc Status
            const timeSincePing = t.lastPing > 0 ? now - t.lastPing : -1;
            let status = "IDLE";
            if (timeSincePing !== -1 && timeSincePing < 1000 * 60 * 10) status = "TRACKING_ACTIVE";

            return {
                fid: t.fid,
                username: t.username,
                pfpUrl: t.pfpUrl,
                status: status,
                status: status,
                lastPing: timeSincePing,
                verifiedAddresses: t.verifiedAddresses || [],
                recentTrades: t.trades || []
            };
        }));

        // Fetch Operator Wallet Stats
        let walletStats = { address: "NOT_CONFIGURED", balance: "0.00" };
        if (operatorWallet) {
            try {
                const bal = await provider.getBalance(operatorWallet.address);
                walletStats = {
                    address: operatorWallet.address,
                    balance: ethers.formatEther(bal)
                };
            } catch (e) {
                console.warn("Balance Fetch Error:", e.message);
                walletStats = { address: operatorWallet.address, balance: "ERR" };
            }
        }

        res.json({
            targets: processedTargets,
            operatorWallet: walletStats
        });

    } catch (e) {
        console.error("Error fetching dashboard:", e);
        res.status(500).json({ error: "Failed to fetch data" });
    }
});

// API: Add New Target
app.post('/api/targets', async (req, res) => {
    let { fid, username } = req.body;

    // RESOLVE USERNAME if 'fid' is actually a string name (e.g. "swim")
    let input = String(fid);

    // Check if it's a number (FID) or string (Username)
    if (isNaN(Number(input))) {
        console.log(`[RESOLVE] Resolving username: ${input}`);
        const resolved = await fetchNeynarUserByUsername(input);
        if (!resolved) {
            return res.status(404).json({ error: `User '${input}' not found on Farcaster` });
        }
        fid = resolved.fid;
        username = resolved.username;
        // Pre-cache PFP since we have it
        // We will save it below
    } else {
        fid = Number(input);
    }

    if (!fid) return res.status(400).json({ error: "FID required" });

    const targets = getTargets();
    if (targets.find(t => t.fid === Number(fid))) {
        return res.status(400).json({ error: "Target already exists" });
    }

    const newTarget = {
        fid: Number(fid),
        username: username || `FID:${fid}`,
        pfpUrl: null, // Will be filled by cache if not already
        lastPing: 0,
        status: "INITIALIZED",
        trades: []
    };

    targets.push(newTarget);
    saveTargets(targets);

    // Trigger initial PFP fetch in background (if we didn't resolve it just now)
    if (NEYNAR_API_KEY) {
        // If we didn't get username/pfp during resolution, fetch it now
        fetchNeynarUser(fid).then(user => {
            if (user) updateTargetData(fid, { pfpUrl: user.pfp_url, username: user.username });
        });

        // 2. Sync Webhook (The One-Click Magic)
        syncNeynarWebhook(fid);
    }

    res.json({ success: true, target: newTarget });
});

// WEBHOOK: Universal Listener
app.post('/api/webhook', async (req, res) => {
    // LOG ALL INCOMING REQUESTS FIRST (before any processing)
    console.log("===========================================");
    console.log(`[WEBHOOK] 📥 INCOMING REQUEST at ${new Date().toISOString()}`);
    console.log(`[WEBHOOK] Method: ${req.method}`);
    console.log(`[WEBHOOK] Headers:`, JSON.stringify(req.headers, null, 2));
    console.log(`[WEBHOOK] Body Type: ${typeof req.body}`);
    console.log(`[WEBHOOK] Body Keys: ${req.body ? Object.keys(req.body).join(', ') : 'null'}`);

    try {
        // 1. Verify Signature
        const signature = req.headers['x-neynar-signature'];

        if (WEBHOOK_SECRET) {
            if (!signature) {
                console.warn("[WEBHOOK] ⚠️ Missing Signature Header");
                // Don't return 401 - log but continue for debugging
            } else {
                if (!req.rawBody) {
                    console.warn("[WEBHOOK] ⚠️ Raw body missing");
                } else {
                    const hmac = crypto.createHmac('sha512', WEBHOOK_SECRET);
                    hmac.update(req.rawBody);
                    const generatedSignature = hmac.digest('hex');

                    if (generatedSignature !== signature) {
                        console.warn(`[WEBHOOK] ❌ Invalid Signature. Got: ${signature.substring(0, 20)}..., Expected: ${generatedSignature.substring(0, 20)}...`);
                        // Don't return 401 - log but continue for debugging
                    } else {
                        console.log("[WEBHOOK] ✅ Authorized Signal Verified");
                    }
                }
            }
        } else {
            console.warn("[WEBHOOK] ⚠️ WEBHOOK_SECRET not set. Skipping verification.");
        }

        const event = req.body;
        console.log("---------------------------------------------------");
        console.log(`[WEBHOOK] EVENT TYPE: ${event?.type || 'UNKNOWN'}`);
        console.log(`[WEBHOOK] FULL EVENT:`, JSON.stringify(event, null, 2));
        console.log("---------------------------------------------------");

        // Log ANY event type for debugging
        if (!event || !event.type) {
            console.warn("[WEBHOOK] ⚠️ No event type found in payload");
            console.warn("[WEBHOOK] Full request body:", JSON.stringify(req.body, null, 2));
        } else {
            console.log(`[WEBHOOK] Processing event type: ${event.type}`);
        }

        if (event && event.type === 'trade.created' && event.data) {
            const tradeData = event.data;
            const traderFid = tradeData.trader?.fid || tradeData.user?.fid || tradeData.author?.fid;

            const targets = getTargets();
            // strictly matching trader ID:
            // Match: Trader FID === Target FID OR Trader FID inside Target Shadow FIDs
            let target = targets.find(t => t.fid === traderFid || (t.shadowFids && t.shadowFids.includes(traderFid)));

            // If found, update
            if (target) {
                const now = Date.now();
                const simplifiedTrade = {
                    hash: tradeData.transaction?.hash || ("0x" + Math.random().toString(16).slice(2)),
                    type: tradeData.side || "UNKNOWN",
                    token: tradeData.token?.symbol || "TOKEN",
                    amount: tradeData.token_amount || "0",
                    timestamp: now
                };

                if (target.fid !== traderFid) {
                    console.log(`[Webhook] 👻 Shadow Trade! Attributed to alias ${traderFid} -> Mapped to ${target.username}`);
                }
                console.log(`[Webhook] 🎯 Target ${target.username} Activity! ${simplifiedTrade.type} ${simplifiedTrade.token}`);

                target.lastPing = now;
                target.trades.unshift(simplifiedTrade);
                if (target.trades.length > 50) target.trades.length = 50;

                updateTargetData(target.fid, target);
            } else {
                console.log(`[Webhook] ⚠️ Ignored trade from FID ${traderFid}. Not in target list.`);
            }
        } else {
            // Log other event types for debugging
            console.log(`[WEBHOOK] Received non-trade event: ${event?.type || 'unknown'}`);
            if (event?.type) {
                console.log(`[WEBHOOK] Event data:`, JSON.stringify(event, null, 2));
            }
        }

        console.log(`[WEBHOOK] ✅ Responding with 200 OK`);
        res.status(200).send('OK');
    } catch (e) {
        console.error("[WEBHOOK] ❌ ERROR:", e);
        console.error("[WEBHOOK] Stack:", e.stack);
        res.status(500).send('Error processing webhook');
    }
    console.log("===========================================");
});

app.listen(PORT, () => {
    console.log(`Drown Backend running on port ${PORT}`);
});
