const fetch = require('node-fetch');

const ALCHEMY_AUTH_TOKEN = process.env.ALCHEMY_AUTH_TOKEN;
const WEBHOOK_ID = 'wh_6i5j8n9k...'; // Wait, I don't have the Webhook ID yet. The user didn't provide it, only the keys.
// ACTUALLY, the user creates the webhook and gets the keys. They usually get a specific webhook ID too for PATCHing.
// BUT, if I don't have the ID, I can't patch it.
// Wait, the user provided "Auth Token" and "Signing Key".
// The "Auth Token" usually allows me to query all webhooks and find the right one, OR I need the specific Webhook ID.
// Let's assume I need to fetch the webhooks first to find the ID.

// Let's write a service that first finds the webhook by URL, then updates it.

async function getWebhookId() {
    const url = 'https://dashboard.alchemy.com/api/graphql';
    // Alchemy's API for webhooks is usually REST or GraphQL.
    // Actually, the standard wrapper is easier.
    // Let's use standard REST endpoint if available or assume we need to list them.
    // https://docs.alchemy.com/reference/notify-api-quickstart
    // GET https://dashboard.alchemy.com/api/team-webhooks

    // For now, let's create a dynamic fetcher.
}

// SIMPLER: Just ask the user for the Webhook ID? No, they might struggle.
// I can list webhooks using the Auth Token.

const ALCHEMY_API_URL = 'https://dashboard.alchemy.com/api';

async function getDrownWebhookId() {
    try {
        const response = await fetch(`${ALCHEMY_API_URL}/team-webhooks`, {
            headers: {
                'X-Alchemy-Token': ALCHEMY_AUTH_TOKEN
            }
        });
        const data = await response.json();
        const hook = data.data.find(h => h.webhook_url && h.webhook_url.includes('/api/alchemy-webhook'));
        return hook ? hook.id : null;
    } catch (e) {
        console.error("Error fetching Alchemy Webhooks:", e);
        return null;
    }
}

async function addAddressToWebhook(addresses) {
    const webhookId = await getDrownWebhookId();
    if (!webhookId) {
        console.error("❌ Drown Webhook not found on Alchemy!");
        return;
    }

    const url = `${ALCHEMY_API_URL}/update-webhook-addresses`;
    const body = {
        webhook_id: webhookId,
        addresses_to_add: addresses,
        addresses_to_remove: []
    };

    try {
        const res = await fetch(url, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'X-Alchemy-Token': ALCHEMY_AUTH_TOKEN
            },
            body: JSON.stringify(body)
        });
        const json = await res.json();
        console.log(`[Alchemy] Added ${addresses.length} addresses. Result:`, json);
    } catch (e) {
        console.error("[Alchemy] Failed to add addresses:", e);
    }
}

module.exports = { addAddressToWebhook };
