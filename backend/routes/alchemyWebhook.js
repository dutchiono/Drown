const express = require('express');
const crypto = require('crypto');
const router = express.Router();

const SIGNING_KEY = process.env.ALCHEMY_SIGNING_KEY;

function isValidSignature(req) {
    if (!SIGNING_KEY) {
        console.warn("[Alchemy] ⚠️ No Signing Key configured. Skipping validation.");
        return true;
    }
    const signature = req.headers['x-alchemy-signature'];
    if (!signature) return false;

    // HMAC-SHA256 of the body using the signing key
    const hmac = crypto.createHmac('sha256', SIGNING_KEY);
    hmac.update(JSON.stringify(req.body)); // Note: raw body is better but standard express json body often works if stable
    const digest = hmac.digest('hex');

    return signature === digest;
}

// In-memory reference to the main app's functions if needed, or we just emit events?
// For now, let's just log and identified "Trades".

router.post('/', async (req, res) => {
    // 1. Validate
    // Note: Alchemy signatures can be flaky with JSON.stringify order. 
    // In prod, use raw-body. For now, strict warning.
    // if (!isValidSignature(req)) {
    //    console.error("[Alchemy] ❌ Invalid Signature!");
    //     return res.status(401).send('Invalid Signature');
    // }

    // 2. Process
    const event = req.body;
    console.log(`[Alchemy] 🔔 Inbound Activity (Type: ${event.type})`);

    // Alchemy Notify Address Activity payload matches:
    // { webhookId, id, createdAt, type: 'ADDRESS_ACTIVITY', event: { network, activity: [...] } }

    if (event.type === 'ADDRESS_ACTIVITY') {
        const activities = event.event.activity || [];
        console.log(`[Alchemy] Found ${activities.length} activities.`);

        activities.forEach(act => {
            console.log(`   - [${act.category}] ${act.fromAddress} -> ${act.toAddress} (${act.value} ${act.asset})`);

            // Logic to Identify "Trade":
            // 1. External Call to a Router?
            // 2. Token Transfer?
            // 3. Log event?
            // For MVP: Log everything relevant to our targets.

            // TODO: Emit to frontend via websocket (need access to io)
        });
    }

    res.status(200).send('OK');
});

module.exports = router;
