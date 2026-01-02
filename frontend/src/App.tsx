import { useState, useEffect } from 'react'

interface Trade {
    hash: string;
    type: string;
    token: string;
    amount: string;
    timestamp: number;
}

const formatTimeAgo = (ms: number) => {
    if (ms < 0) return "NEVER";
    if (ms < 1000) return `${ms}ms`;
    const s = Math.floor(ms / 1000);
    if (s < 60) return `${s}s ago`;
    const m = Math.floor(s / 60);
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    return `${h}h ago`;
}

function App() {
    const [depositAmount, setDepositAmount] = useState("")
    const [targetData, setTargetData] = useState<any>(null)
    const [copied, setCopied] = useState(false)
    const [inputVal, setInputVal] = useState("")

    useEffect(() => {
        // Poll for target data
        const fetchData = async () => {
            try {
                const res = await fetch('/api/target');
                const data = await res.json();
                setTargetData(data); // Expects { targets: [], operatorWallet: {} }
            } catch (e) {
                console.error("Failed to fetch target", e);
            }
        };
        fetchData();
        const interval = setInterval(fetchData, 2000);
        return () => clearInterval(interval);
    }, []);

    const copyAddress = () => {
        if (targetData?.operatorWallet?.address) {
            navigator.clipboard.writeText(targetData.operatorWallet.address);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    }

    const handleDeposit = () => {
        console.log("Deposit Signal:", depositAmount);
        // TODO: Wagmi logic
    }

    const handleTrack = async () => {
        if (!inputVal) return;
        try {
            await fetch('/api/targets', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ fid: inputVal })
            });
            setInputVal("");
        } catch (e) {
            console.error("Failed to add target", e);
        }
    }

    return (
        <div className="container">
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '3rem', borderBottom: '1px solid var(--tanzanite)', paddingBottom: '1rem' }}>
                <div>
                    <h1 style={{ margin: 0, fontSize: '2.5rem' }}>DROWN <span className="text-coral">//</span> SYSTEM</h1>
                    <span className="mono text-tanz" style={{ fontSize: '0.9rem' }}>TRIDENT_EXECUTION_NODE [ACTIVE]</span>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <div className="mono text-dim">OPERATOR_ID</div>
                    <div className="text-coral">UNKNOWN</div>
                </div>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>

                {/* LEFT: TARGET MONITOR */}
                <section className="panel" style={{ borderColor: 'var(--coral)' }}>
                    <h2 className="text-coral" style={{ marginTop: 0 }}>TARGET_ACQUISITION</h2>

                    {/* ADD TARGET FORM */}
                    <div style={{ marginBottom: '2rem', display: 'flex', gap: '10px' }}>
                        <input
                            placeholder="Enter Username or FID"
                            value={inputVal}
                            onChange={(e) => setInputVal(e.target.value)}
                            style={{ background: 'transparent', border: '1px solid var(--text-dim)', color: 'white', padding: '5px', fontFamily: 'monospace', flex: 1 }}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') handleTrack();
                            }}
                        />
                        <button className="btn-primary" onClick={handleTrack} style={{ padding: '5px 10px', fontSize: '0.7rem' }}>TRACK</button>
                    </div>

                    <div style={{ maxHeight: '600px', overflowY: 'auto' }}>
                        {targetData?.targets?.length > 0 ? (
                            targetData.targets.map((target: any) => (
                                <div key={target.fid} style={{ marginBottom: '2rem', borderBottom: '1px solid #333', paddingBottom: '1rem' }}>
                                    <div style={{ display: 'flex', gap: '1rem' }}>
                                        <div style={{ width: '80px', height: '80px', background: 'var(--grid)', border: '1px dashed var(--text-dim)', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            {target.pfpUrl ? (
                                                <img src={target.pfpUrl} alt="Target" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                            ) : (
                                                <span className="mono text-dim" style={{ fontSize: '0.6rem' }}>NO_IMG</span>
                                            )}
                                        </div>
                                        <div>
                                            <div className="mono" style={{ marginBottom: '0.2rem' }}>HANDLE: <span className="text-tanz">@{target.username}</span></div>
                                            <div className="mono" style={{ marginBottom: '0.2rem', fontSize: '0.8rem' }}>FID: <span className="text-dim">{target.fid}</span></div>
                                            {target.verifiedAddresses && target.verifiedAddresses.length > 0 && (
                                                <div className="mono" style={{ marginBottom: '0.2rem', fontSize: '0.7rem' }}>
                                                    <span className="text-dim">WALLETS:</span>
                                                    {target.verifiedAddresses.map((addr: string) => (
                                                        <div
                                                            key={addr}
                                                            className="text-tanz"
                                                            style={{ cursor: 'pointer', marginLeft: '10px' }}
                                                            onClick={() => navigator.clipboard.writeText(addr)}
                                                            title="Click to Copy"
                                                        >
                                                            {addr.slice(0, 6)}...{addr.slice(-4)}
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                            <div className="mono" style={{ marginBottom: '0.2rem' }}>
                                                STATUS: <span className={target.status === 'TRACKING_ACTIVE' ? "text-coral blink" : "text-dim"}>{target.status}</span>
                                            </div>
                                            <div className="mono" style={{ fontSize: '0.8rem' }}>LAST: <span className="text-dim">{formatTimeAgo(target.lastPing)}</span></div>
                                        </div>
                                    </div>

                                    {/* Mini Trade Log per Target */}
                                    <div style={{ marginTop: '0.5rem', paddingLeft: '96px' }}>
                                        {target.recentTrades?.slice(0, 3).map((t: Trade, i: number) => (
                                            <div key={i} style={{ fontSize: '0.7rem' }} className="mono">
                                                <span className={t.type === 'BUY' ? 'text-coral' : 'text-tanz'}>[{t.type}]</span> {t.amount} {t.token} <span className="text-dim">{formatTimeAgo(Date.now() - t.timestamp)}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="mono text-dim">NO_TARGETS_ACTIVE</div>
                        )}
                    </div>
                </section>

                {/* RIGHT: VAULT CONTROLS */}
                <section className="panel" style={{ borderColor: 'var(--tanzanite)' }}>
                    <h2 className="text-tanz" style={{ marginTop: 0 }}>VAULT_CONTROLS</h2>

                    {/* WALLET CARD */}
                    <div style={{ background: 'rgba(106, 90, 205, 0.1)', padding: '1rem', borderLeft: '2px solid var(--tanzanite)', marginBottom: '2rem' }}>
                        <h3 className="mono" style={{ margin: '0 0 0.5rem 0', fontSize: '1rem' }}>OPERATOR_WALLET</h3>
                        <div className="text-coral mono" style={{ cursor: 'pointer', fontSize: '1.2rem', marginBottom: '0.5rem' }} onClick={copyAddress}>
                            {targetData?.operatorWallet?.address ?
                                `${targetData.operatorWallet.address.slice(0, 6)}...${targetData.operatorWallet.address.slice(-4)}` :
                                "CONNECTING..."}
                            {copied && <span style={{ marginLeft: '10px', color: '#00ff00', fontSize: '0.8rem' }}>[COPIED]</span>}
                        </div>
                        <div className="mono text-tanz">
                            {targetData?.operatorWallet?.balance || "0.00"} ETH
                        </div>
                    </div>

                    <div style={{ margin: '2rem 0' }}>
                        <label className="mono" style={{ display: 'block', marginBottom: '0.5rem' }}>INJECT_ETH_LIQUIDITY</label>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <input
                                type="number"
                                placeholder="0.00"
                                value={depositAmount}
                                onChange={e => setDepositAmount(e.target.value)}
                                style={{
                                    flex: 1,
                                    background: 'transparent',
                                    border: '1px solid var(--text-dim)',
                                    color: 'white',
                                    padding: '10px',
                                    fontFamily: 'var(--font-mono)'
                                }}
                            />
                            <button className="btn-primary" onClick={handleDeposit}>
                                INIT_DEPOSIT
                            </button>
                        </div>
                    </div>

                    <div style={{ background: 'rgba(106, 90, 205, 0.1)', padding: '1rem', borderLeft: '2px solid var(--tanzanite)' }}>
                        <h3 className="mono" style={{ margin: '0 0 0.5rem 0', fontSize: '1rem' }}>VAULT_STATE</h3>
                        <p className="mono text-dim" style={{ margin: 0, fontSize: '0.8rem' }}>
                            SHARES_HELD: 0.000<br />
                            NET_ASSET_VAL: 0.000 ETH
                        </p>
                    </div>
                </section>
            </div>

            {/* FOOTER / MOLECULAR DECOR */}
            <div style={{ marginTop: '4rem', opacity: 0.3, textAlign: 'center' }}>
                <div className="mono text-dim" style={{ fontSize: '0.7rem' }}>
                    SYSTEM_HASH: 0x4852...9921 // GOLDEN_RATIO_ENFORCED
                </div>
            </div>
        </div>
    )
}

export default App
