const dotenv = require('dotenv');
const path = require('path');

const envPath = path.join(__dirname, '../.env');
dotenv.config({ path: envPath });

const NEYNAR_API_KEY = process.env.NEYNAR_API_KEY;

async function checkFid(fid) {
    if (!NEYNAR_API_KEY) return;
    try {
        console.log(`Checking FID: ${fid}...`);
        const url = `https://api.neynar.com/v2/farcaster/user/bulk?fids=${fid}`;
        const res = await fetch(url, { headers: { 'accept': 'application/json', 'api_key': NEYNAR_API_KEY } });
        const data = await res.json();
        const user = data.users ? data.users[0] : null;
        if (user) {
            console.log(`FID ${fid} => Username: @${user.username} | Display: ${user.display_name}`);
        } else {
            console.log(`FID ${fid} => Not Found`);
        }
    } catch (e) {
        console.error(e);
    }
}

async function run() {
    await checkFid(474867); // From Screenshot
    await checkFid(929646); // From Logs
}

run();
