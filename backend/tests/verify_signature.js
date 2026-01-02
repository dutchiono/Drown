const crypto = require('crypto');
const fetch = require('node-fetch'); // Assuming node-fetch or native fetch in Node 18+
const dotenv = require('dotenv');

dotenv.config({ path: require('path').join(__dirname, '../.env') });

const SECRET = process.env.WEBHOOK_SECRET;
const URL = 'http://127.0.0.1:4000/api/webhook';

if (!SECRET) {
    console.error('❌ WEBHOOK_SECRET not set in environment');
    process.exit(1);
}

async function test() {
    console.log("🔒 Verify Signature Logic...");
    const payload = JSON.stringify({ type: 'ping', data: { message: 'verification test' } });

    // 1. Generate Signature
    const hmac = crypto.createHmac('sha512', SECRET);
    hmac.update(payload);
    const signature = hmac.digest('hex');

    // 2. Send Valid Request
    try {
        const res = await fetch(URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Neynar-Signature': signature
            },
            body: payload
        });

        if (res.status === 200) {
            console.log("✅ Valid Signature: ACCEPTED (200 OK)");
        } else {
            console.log(`❌ Valid Signature: FAILED (${res.status}) - ${await res.text()}`);
        }
    } catch (e) {
        console.error("Connection Error", e);
    }

    // 3. Send Invalid Request (Wrong Sig)
    try {
        const res = await fetch(URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Neynar-Signature': 'bad_signature'
            },
            body: payload
        });

        if (res.status === 401 || res.status === 403) {
            console.log(`✅ Invalid Signature: REJECTED (${res.status})`);
        } else {
            console.log(`❌ Invalid Signature: FAILED - Expected 401/403 but got ${res.status}`);
        }
    } catch (e) {
        console.error("Connection Error", e);
    }

    // 4. Send Missing Sig
    try {
        const res = await fetch(URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: payload
        });

        if (res.status === 401) {
            console.log(`✅ Missing Signature: REJECTED (401)`);
        } else {
            console.log(`❌ Missing Signature: FAILED - Expected 401 but got ${res.status}`);
        }
    } catch (e) {
        console.error("Connection Error", e);
    }
}

test();
