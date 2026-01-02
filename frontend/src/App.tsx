import React, { useState } from 'react'
// Note: In real app, use Wagmi hooks (useContractWrite)
// For scaffolding, we just show the UI structure

function App() {
    const [amount, setAmount] = useState("")

    const handleDeposit = () => {
        console.log("Deposit initiated:", amount);
        // TODO: Connect to CopyVault contract and call deposit()
    }

    return (
        <div style={{ padding: 20 }}>
            <h1>CopyVault</h1>
            <div style={{ border: '1px solid #ccc', padding: 20, borderRadius: 8 }}>
                <h2>Core Vault</h2>
                <p>Status: 🟢 Algorithm Active</p>
                <p>My Shares: 0.00</p>

                <div style={{ marginTop: 20 }}>
                    <h3>Deposit ETH</h3>
                    <input
                        type="number"
                        placeholder="0.0 ETH"
                        value={amount}
                        onChange={e => setAmount(e.target.value)}
                    />
                    <button onClick={handleDeposit}>Deposit</button>
                    <p style={{ fontSize: 12, color: 'gray' }}>
                        *You will receive proportional Shares.
                        Withdrawals return In-Kind assets (ETH + Tokens).
                    </p>
                </div>
            </div>
        </div>
    )
}

export default App
