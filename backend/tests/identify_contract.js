require('dotenv').config({ path: '../.env' });
const { ethers } = require('ethers');

const CONTRACT_ADDR = "0x785648669b8E90A75a6A8DE682258957f9028462";

async function run() {
    console.log(`🔍 Analyzing Contract: ${CONTRACT_ADDR}`);
    const provider = new ethers.JsonRpcProvider(process.env.RPC_URL || "https://mainnet.base.org");

    // 1. Get Code
    const code = await provider.getCode(CONTRACT_ADDR);
    if (code === '0x') {
        console.log("❌ Contract has no code (EOA or self-destructed).");
        return;
    }
    console.log(`✅ Code found (${code.length} bytes).`);

    // 2. Check if it's a known proxy (EIP-1967)
    // Implementation slot: 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc
    const impl = await provider.getStorage(CONTRACT_ADDR, "0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc");
    console.log(`Implementation Slot (EIP-1967): ${impl}`);

    // If it's 0x..., check what that is
    if (impl !== "0x0000000000000000000000000000000000000000000000000000000000000000") {
        console.log("It's a Proxy!");
        const implAddr = "0x" + impl.slice(26);
        console.log(`Implementation Address: ${implAddr}`);
    }
}

run();
