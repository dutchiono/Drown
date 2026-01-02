const { ethers } = require('ethers');

const BASE_RPC = "https://mainnet.base.org";
const TX_HASH = "0x63d5afbe9b555a03b59c211a10258d23c8276d2307ce2ca57516059d321b67d3";

async function run() {
    const provider = new ethers.JsonRpcProvider(BASE_RPC);
    const tx = await provider.getTransaction(TX_HASH);
    const receipt = await provider.getTransactionReceipt(TX_HASH);

    console.log(`TX: ${TX_HASH}`);
    console.log(`To: ${tx.to}`);
    console.log(`From: ${tx.from}`);
    console.log(`Data (Method ID): ${tx.data.slice(0, 10)}`);
    console.log(`Status: ${receipt.status === 1 ? 'SUCCESS' : 'FAILED'}`);

    console.log(`\nLogs: ${receipt.logs.length}`);
    receipt.logs.forEach((log, i) => {
        // Standard Transfer topic
        if (log.topics[0] === '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef') {
            console.log(`[${i}] Transfer Event`);
        } else if (log.topics[0] === '0xc42079f94a6350d7e6235f29174924f928cc2ac818eb64fed8004e115fbcca67') {
            console.log(`[${i}] Swap Event (Uniswap V2/V3?)`);
        } else {
            console.log(`[${i}] Topic: ${log.topics[0]}`);
        }
        console.log(`    Address: ${log.address}`);
    });
}

run();
