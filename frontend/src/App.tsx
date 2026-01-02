import { useState, useEffect } from 'react'

interface Trade {
    hash: string;
    type: string;
    token: string;
    amount: string;
}

function App() {
    const [depositAmount, setDepositAmount] = useState("")
    const [targetData, setTargetData] = useState<any>(null)

    useEffect(() => {
        // Poll for target data
        const fetchData = async () => {
            try {
                const res = await fetch('/api/target');
                const data = await res.json();
                setTargetData(data);
            } catch (e) {
                console.error("Failed to fetch target", e);
            }
        };
        fetchData();
        const interval = setInterval(fetchData, 5000); // Live poll
        return () => clearInterval(interval);
    }, []);

    const handleDeposit = () => {
        console.log("Deposit Signal:", depositAmount);
        // TODO: Wagmi logic
    }

    return (
        <div className="container">
            {/* HEADER */}
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '3rem', borderBottom: '1px solid var(--tanzanite)', paddingBottom: '1rem' }}>
                <div>
                    <h1 style={{ margin: 0, fontSize: '2.5rem' }}>DROWN <span className="text-coral">//</span> SYSTEM</h1>
                    <span className="mono text-tanz" style={{ fontSize: '0.9rem' }}>V.1.0.4 [STABLE]</span>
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

                    <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                        <div style={{ width: '120px', height: '120px', background: 'var(--grid)', border: '1px dashed var(--text-dim)', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            {targetData?.pfpUrl ? (
                                <img src={targetData.pfpUrl} alt="Target" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : (
                                <span className="mono text-dim">NO_IMG</span>
                            )}
                        </div>
                        <div>
                            <div className="mono" style={{ marginBottom: '0.5rem' }}>HANDLE: <span className="text-tanz">@{targetData?.username || "LOADING..."}</span></div>
                            <div className="mono" style={{ marginBottom: '0.5rem' }}>FID: <span className="text-tanz">{targetData?.fid || "..."}</span></div>
                            <div className="mono" style={{ marginBottom: '0.5rem' }}>STATUS: <span className="text-coral blink">TRACKING_ACTIVE</span></div>
                            <div className="mono">LAST_PING: <span className="text-dim">124ms</span></div>
                        </div>
                    </div>

                    <div style={{ marginTop: '2rem', borderTop: '1px solid var(--text-dim)', paddingTop: '1rem' }}>
                        <h3 className="mono" style={{ fontSize: '1rem' }}>RECENT_INTERCEPTIONS</h3>
                        <div style={{ maxHeight: '150px', overflowY: 'auto', fontSize: '0.8rem' }} className="mono">
                            {targetData?.recentTrades?.map((t: Trade, i: number) => (
                                <div key={i} style={{ marginBottom: '5px', paddingBottom: '5px', borderBottom: '1px solid #222' }}>
                                    <span className={t.type === 'BUY' ? 'text-coral' : 'text-tanz'}>[{t.type}]</span> {t.amount} {t.token} <span className="text-dim"> // {t.hash}</span>
                                </div>
                            ))}
                            {!targetData && <div className="text-dim">SCANNING_CHAIN...</div>}
                        </div>
                    </div>
                </section>

                {/* RIGHT: VAULT CONTROLS */}
                <section className="panel" style={{ borderColor: 'var(--tanzanite)' }}>
                    <h2 className="text-tanz" style={{ marginTop: 0 }}>VAULT_CONTROLS</h2>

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
