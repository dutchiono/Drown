const fetch = require('node-fetch'); // unlikely to be needed in Node 18+ but generic node-fetch usage or native fetch if node 18+

// Using native fetch if available (Node 18+) or standard http request if not, 
// but to be safe and dependency-free for a quick test, let's use http module.
const https = require('https');

const data = JSON.stringify({
    type: 'ping',
    data: { msg: 'sanity_check_from_script' }
});

const options = {
    hostname: 'drown.bushleague.xyz',
    port: 443,
    path: '/api/webhook',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': data.length
    }
};

const req = https.request(options, (res) => {
    console.log(`STATUS: ${res.statusCode}`);
    res.on('data', (d) => {
        process.stdout.write(d);
    });
});

req.on('error', (error) => {
    console.error('ERROR:', error);
});

req.write(data);
req.end();
