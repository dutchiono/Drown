const dotenv = require('dotenv');
const path = require('path');

const envPath = path.join(__dirname, '../.env');
dotenv.config({ path: envPath });

const NEYNAR_API_KEY = process.env.NEYNAR_API_KEY;

// IDs found in previous step that are NOT Drown
const ROGUE_IDS = [
    "01KACGQHPEPM3V33TQNM3C1S2F", // badtraders.xyz
    "01KA5CN4ERJQPYW2G50EZ1GQX3"  // ngrok
];

async function deleteRogues() {
    if (!NEYNAR_API_KEY) return;

    console.log(`[CLEANUP] Removing ${ROGUE_IDS.length} stale webhooks...`);

    for (const id of ROGUE_IDS) {
        try {
            const res = await fetch(`https://api.neynar.com/v2/farcaster/webhook?webhook_id=${id}`, {
                method: 'DELETE',
                headers: { 'accept': 'application/json', 'api_key': NEYNAR_API_KEY }
            });

            if (res.ok) {
                console.log(`✅ Deleted ${id}`);
            } else {
                console.log(`⚠️ Failed to delete ${id}: ${res.status}`);
            }
        } catch (e) {
            console.error(`Error deleting ${id}:`, e);
        }
    }
}

deleteRogues();
