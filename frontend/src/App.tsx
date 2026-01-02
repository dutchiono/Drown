import { useState, useEffect } from 'react'

interface Trade {
    hash: string;
    type: string;
    token: string;
    amount: string;
    timestamp: number;
}

interface Toast {
    id: number;
    message: string;
}

interface DebugEvent {
    type: string;
    data?: any;
    receivedAt?: number;
    error?: string;
}

interface CopyTradeSettings {
    enabled: boolean;
    sellDelayDays: number;
    buyPercentage: number;
}

interface ChatMessage {
    id: number;
    type: 'system' | 'info' | 'success' | 'warning' | 'error';
    message: string;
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

// Copy Trade Settings Editor Component
function CopyTradeSettingsEditor({ settings, onSave, onCancel }: {
    settings?: CopyTradeSettings;
    onSave: (settings: Partial<CopyTradeSettings>) => void;
    onCancel: () => void;
}) {
    const [sellDelayDays, setSellDelayDays] = useState(settings?.sellDelayDays ?? 0);
    const [enabled, setEnabled] = useState(settings?.enabled !== false);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input
                    type="checkbox"
                    checked={enabled}
                    onChange={(e) => setEnabled(e.target.checked)}
                    style={{ width: '16px', height: '16px' }}
                />
                <span className="mono text-dim" style={{ fontSize: '0.7rem' }}>ENABLED</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span className="mono text-dim" style={{ fontSize: '0.7rem', minWidth: '80px' }}>SELL_DELAY:</span>
                <input
                    type="number"
                    min="0"
                    max="5"
                    step="1"
                    value={sellDelayDays}
                    onChange={(e) => setSellDelayDays(Number(e.target.value))}
                    style={{
                        flex: 1,
                        padding: '2px 6px',
                        background: 'var(--grid)',
                        border: '1px solid var(--text-dim)',
                        color: 'var(--text-main)',
                        fontSize: '0.7rem',
                        fontFamily: 'monospace'
                    }}
                />
                <span className="mono text-dim" style={{ fontSize: '0.65rem' }}>days</span>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
                <button
                    onClick={() => onSave({ enabled, sellDelayDays })}
                    className="btn-primary"
                    style={{ padding: '3px 8px', fontSize: '0.65rem', flex: 1 }}
                >
                    SAVE
                </button>
                <button
                    onClick={onCancel}
                    style={{
                        padding: '3px 8px',
                        fontSize: '0.65rem',
                        flex: 1,
                        background: 'var(--grid)',
                        border: '1px solid var(--text-dim)',
                        color: 'var(--text-dim)',
                        cursor: 'pointer'
                    }}
                    className="mono"
                >
                    CANCEL
                </button>
            </div>
        </div>
    );
}

// Global Settings Editor Component
function GlobalSettingsEditor({ settings, onSave, onCancel }: {
    settings: { buyPercentage: number; gasReserveEth: number; defaultSellDelayDays: number };
    onSave: (settings: { buyPercentage?: number; gasReserveEth?: number; defaultSellDelayDays?: number }) => void;
    onCancel: () => void;
}) {
    const [buyPercentage, setBuyPercentage] = useState(settings.buyPercentage);
    const [gasReserveEth, setGasReserveEth] = useState(settings.gasReserveEth);
    const [defaultSellDelayDays, setDefaultSellDelayDays] = useState(settings.defaultSellDelayDays);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="mono text-dim" style={{ fontSize: '0.75rem' }}>BUY_PERCENTAGE:</span>
                    <span className="mono text-tanz" style={{ fontSize: '0.75rem' }}>{buyPercentage}%</span>
                </div>
                <input
                    type="range"
                    min="1"
                    max="100"
                    step="1"
                    value={buyPercentage}
                    onChange={(e) => setBuyPercentage(Number(e.target.value))}
                    style={{ width: '100%' }}
                />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span className="mono text-dim" style={{ fontSize: '0.75rem', minWidth: '100px' }}>GAS_RESERVE:</span>
                <input
                    type="number"
                    min="0"
                    max="1"
                    step="0.001"
                    value={gasReserveEth}
                    onChange={(e) => setGasReserveEth(Number(e.target.value))}
                    style={{
                        flex: 1,
                        padding: '4px 8px',
                        background: 'var(--grid)',
                        border: '1px solid var(--text-dim)',
                        color: 'var(--text-main)',
                        fontSize: '0.75rem',
                        fontFamily: 'monospace'
                    }}
                />
                <span className="mono text-dim" style={{ fontSize: '0.7rem' }}>ETH</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span className="mono text-dim" style={{ fontSize: '0.75rem', minWidth: '100px' }}>DEFAULT_DELAY:</span>
                <input
                    type="number"
                    min="0"
                    max="5"
                    step="1"
                    value={defaultSellDelayDays}
                    onChange={(e) => setDefaultSellDelayDays(Number(e.target.value))}
                    style={{
                        flex: 1,
                        padding: '4px 8px',
                        background: 'var(--grid)',
                        border: '1px solid var(--text-dim)',
                        color: 'var(--text-main)',
                        fontSize: '0.75rem',
                        fontFamily: 'monospace'
                    }}
                />
                <span className="mono text-dim" style={{ fontSize: '0.7rem' }}>days</span>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
                <button
                    onClick={() => onSave({ buyPercentage, gasReserveEth, defaultSellDelayDays })}
                    className="btn-primary"
                    style={{ padding: '4px 10px', fontSize: '0.7rem', flex: 1 }}
                >
                    SAVE
                </button>
                <button
                    onClick={onCancel}
                    style={{
                        padding: '4px 10px',
                        fontSize: '0.7rem',
                        flex: 1,
                        background: 'var(--grid)',
                        border: '1px solid var(--text-dim)',
                        color: 'var(--text-dim)',
                        cursor: 'pointer'
                    }}
                    className="mono"
                >
                    CANCEL
                </button>
            </div>
        </div>
    );
}

// Copy Icon SVG Component
const CopyIcon = ({ className }: { className?: string }) => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
    </svg>
);

// Check Icon SVG Component
const CheckIcon = ({ className }: { className?: string }) => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <polyline points="20 6 9 17 4 12"></polyline>
    </svg>
);

function App() {
    const [depositAmount, setDepositAmount] = useState("")
    const [targetData, setTargetData] = useState<any>(null)
    const [inputVal, setInputVal] = useState("")
    const [toasts, setToasts] = useState<Toast[]>([])
    const [copyingId, setCopyingId] = useState<string | null>(null)
    const [debugEvents, setDebugEvents] = useState<DebugEvent[]>([])
    const [debugEventFilter, setDebugEventFilter] = useState<string>("")
    const [editingSettings, setEditingSettings] = useState<number | null>(null)
    const [copyTradeSettings, setCopyTradeSettings] = useState<Record<number, CopyTradeSettings>>({})
    const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
    const [systemStatus, setSystemStatus] = useState<any>(null)
    const [globalSettings, setGlobalSettings] = useState<{ buyPercentage: number; gasReserveEth: number; defaultSellDelayDays: number } | null>(null)
    const [editingGlobalSettings, setEditingGlobalSettings] = useState(false)

    useEffect(() => {
        // ZOMBIE KILLER: Force remove 'all-urls' scripts and stop audio
        const killZombies = () => {
            const badScripts = document.querySelectorAll('script[src*="all-urls"]');
            if (badScripts.length > 0) {
                console.log("[DROWN] Found zombie scripts:", badScripts.length);
                badScripts.forEach(s => s.remove());
            }

            // Kill any audio that might be playing from the zombie script
            const audios = document.querySelectorAll('audio');
            audios.forEach(a => {
                if (a.src.includes('localuniverse') || a.src.includes('blob:')) {
                    a.pause();
                    a.remove();
                    console.log("[DROWN] Killed zombie audio");
                }
            });
        };

        killZombies();
        const interval = setInterval(killZombies, 2000); // Check every 2s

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
        const dataInterval = setInterval(fetchData, 2000);
        return () => {
            clearInterval(interval);
            clearInterval(dataInterval);
        };
    }, []);

    useEffect(() => {
        // Poll for debug events
        const fetchDebugEvents = async () => {
            try {
                const url = debugEventFilter ? `/api/webhook/debug?type=${debugEventFilter}` : '/api/webhook/debug';
                const res = await fetch(url);
                const data = await res.json();
                setDebugEvents(data.events || []);
            } catch (e) {
                console.error("Failed to fetch debug events", e);
            }
        };
        fetchDebugEvents();
        const interval = setInterval(fetchDebugEvents, 2000);
        return () => clearInterval(interval);
    }, [debugEventFilter]);

    const addChatMessage = (type: ChatMessage['type'], message: string) => {
        const newMessage: ChatMessage = {
            id: Date.now() + Math.random(), // Ensure unique ID
            type,
            message,
            timestamp: Date.now()
        };
        setChatMessages(prev => {
            const updated = [...prev, newMessage];
            return updated.slice(-50); // Keep last 50 messages
        });
    };

    useEffect(() => {
        // Fetch copy trade settings for all targets
        const fetchSettings = async () => {
            if (!targetData?.targets) return;
            const settings: Record<number, CopyTradeSettings> = {};
            for (const target of targetData.targets) {
                try {
                    const res = await fetch(`/api/copy-trade/settings/${target.fid}`);
                    if (res.ok) {
                        const data = await res.json();
                        settings[target.fid] = data;
                    }
                } catch (e) {
                    console.error(`Failed to fetch settings for ${target.fid}:`, e);
                }
            }
            setCopyTradeSettings(settings);
        };
        fetchSettings();
    }, [targetData?.targets]);

    useEffect(() => {
        // Fetch global settings
        const fetchGlobalSettings = async () => {
            try {
                const res = await fetch('/api/copy-trade/global-settings');
                if (res.ok) {
                    const data = await res.json();
                    setGlobalSettings(data);
                }
            } catch (e) {
                console.error('Failed to fetch global settings:', e);
            }
        };
        fetchGlobalSettings();
        const interval = setInterval(fetchGlobalSettings, 5000); // Poll every 5 seconds
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        // Poll for system status
        let lastStatus: string | null = null;
        const fetchSystemStatus = async () => {
            try {
                const res = await fetch('/api/system/status');
                const data = await res.json();
                setSystemStatus(data);

                // Only add chat message if status changed
                const currentStatus = data.copyTradeEnabled
                    ? `agent:${data.sellSchedulerRunning ? 'active' : 'inactive'}`
                    : 'agent:not-configured';

                if (lastStatus === null) {
                    // Initial status
                    if (data.copyTradeEnabled) {
                        addChatMessage('system', `Copy Trade Agent: ${data.sellSchedulerRunning ? 'ACTIVE' : 'INACTIVE'}`);
                    } else {
                        addChatMessage('warning', 'Copy Trade Agent: NOT CONFIGURED');
                    }
                    lastStatus = currentStatus;
                } else if (lastStatus !== currentStatus) {
                    // Status changed
                    if (data.copyTradeEnabled) {
                        addChatMessage('system', `Copy Trade Agent: ${data.sellSchedulerRunning ? 'ACTIVE' : 'INACTIVE'}`);
                    } else {
                        addChatMessage('warning', 'Copy Trade Agent: NOT CONFIGURED');
                    }
                    lastStatus = currentStatus;
                }
            } catch (e) {
                console.error("Failed to fetch system status", e);
                // Only log error once
                if (lastStatus !== 'error') {
                    addChatMessage('error', 'Failed to fetch system status');
                    lastStatus = 'error';
                }
            }
        };
        fetchSystemStatus();
        const interval = setInterval(fetchSystemStatus, 10000); // Poll every 10 seconds
        return () => clearInterval(interval);
    }, []);

    const showToast = (message: string) => {
        const id = Date.now();
        setToasts(prev => [...prev, { id, message }]);
        setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== id));
        }, 3000);
    }

    const copyToClipboard = async (text: string, id: string) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopyingId(id);
            showToast('Copied to clipboard');
            setTimeout(() => setCopyingId(null), 2000);
        } catch (err) {
            showToast('Failed to copy');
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

    const handleClearDebugEvents = async () => {
        try {
            await fetch('/api/webhook/debug/clear', { method: 'POST' });
            setDebugEvents([]);
            showToast('Debug events cleared');
        } catch (e) {
            console.error("Failed to clear debug events", e);
            showToast('Failed to clear debug events');
        }
    }

    const handleSyncWebhooks = async () => {
        try {
            showToast('Syncing webhooks...');
            const res = await fetch('/api/webhook/sync', { method: 'POST' });
            const data = await res.json();
            if (res.ok) {
                showToast(`Synced ${data.fids?.length || 0} users to webhooks`);
                addChatMessage('success', `Webhooks synced: ${data.fids?.length || 0} users`);
            } else {
                showToast(`Sync failed: ${data.error || 'Unknown error'}`);
                addChatMessage('error', `Webhook sync failed: ${data.error || 'Unknown error'}`);
            }
        } catch (e) {
            console.error("Failed to sync webhooks", e);
            showToast('Failed to sync webhooks');
            addChatMessage('error', 'Failed to sync webhooks');
        }
    }

    const handleUpdateCopyTradeSettings = async (fid: number, settings: Partial<CopyTradeSettings>) => {
        try {
            const res = await fetch(`/api/copy-trade/settings/${fid}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(settings)
            });
            if (res.ok) {
                const data = await res.json();
                setCopyTradeSettings(prev => ({ ...prev, [fid]: data.settings }));
                setEditingSettings(null);
                showToast('Settings updated');
                addChatMessage('success', `Copy trade settings updated for user ${fid}`);
            } else {
                const error = await res.json();
                showToast(`Update failed: ${error.error || 'Unknown error'}`);
                addChatMessage('error', `Settings update failed: ${error.error || 'Unknown error'}`);
            }
        } catch (e) {
            console.error("Failed to update settings", e);
            showToast('Failed to update settings');
            addChatMessage('error', 'Failed to update copy trade settings');
        }
    }

    const handleUpdateGlobalSettings = async (settings: { buyPercentage?: number; gasReserveEth?: number; defaultSellDelayDays?: number }) => {
        try {
            const res = await fetch('/api/copy-trade/global-settings', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(settings)
            });
            if (res.ok) {
                const data = await res.json();
                setGlobalSettings(data.settings);
                setEditingGlobalSettings(false);
                showToast('Global settings updated');
                addChatMessage('success', 'Global copy trade settings updated');
            } else {
                const error = await res.json();
                showToast(`Update failed: ${error.error || 'Unknown error'}`);
                addChatMessage('error', `Global settings update failed: ${error.error || 'Unknown error'}`);
            }
        } catch (e) {
            console.error("Failed to update global settings", e);
            showToast('Failed to update global settings');
            addChatMessage('error', 'Failed to update global settings');
        }
    }

    return (
        <div className="container">
            {/* Toast Notifications */}
            <div className="toast-container">
                {toasts.map(toast => (
                    <div key={toast.id} className="toast">
                        <CheckIcon className="toast-icon" />
                        <span>{toast.message}</span>
                    </div>
                ))}
            </div>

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
                            type="text"
                            placeholder="Enter Username or FID"
                            value={inputVal}
                            onChange={(e) => setInputVal(e.target.value)}
                            style={{ flex: 1 }}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') handleTrack();
                            }}
                        />
                        <button className="btn-primary" onClick={handleTrack} style={{ padding: '5px 10px', fontSize: '0.7rem' }}>TRACK</button>
                    </div>

                    <div style={{ maxHeight: '600px', overflowY: 'auto', paddingRight: '4px' }}>
                        {targetData?.targets?.length > 0 ? (
                            targetData.targets.map((target: any) => (
                                <div key={target.fid} style={{ marginBottom: '2rem', borderBottom: '1px solid #333', paddingBottom: '1rem' }}>
                                    <div style={{ display: 'flex', gap: '1rem' }}>
                                        <div style={{ width: '80px', height: '80px', background: 'var(--grid)', border: '1px dashed var(--text-dim)', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                                            {target.pfpUrl ? (
                                                <img src={target.pfpUrl} alt="Target" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                            ) : (
                                                <span className="mono text-dim" style={{ fontSize: '0.6rem' }}>NO_IMG</span>
                                            )}
                                            <div className="blueprint-line blueprint-line-vertical" style={{ left: '50%', top: 0, opacity: 0.2 }}></div>
                                            <div className="blueprint-line blueprint-line-horizontal" style={{ top: '50%', left: 0, opacity: 0.2 }}></div>
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <div className="data-field" style={{ marginBottom: '0.3rem', padding: '0.3rem 0' }}>
                                                <span className="data-label" style={{ fontSize: '0.7rem' }}>HANDLE</span>
                                                <span className="data-value text-tanz mono" style={{ fontSize: '0.9rem' }}>@{target.username}</span>
                                            </div>
                                            <div className="data-field" style={{ marginBottom: '0.3rem', padding: '0.3rem 0' }}>
                                                <span className="data-label" style={{ fontSize: '0.7rem' }}>FID</span>
                                                <span className="data-value text-dim mono" style={{ fontSize: '0.8rem' }}>{target.fid}</span>
                                            </div>
                                            {target.verifiedAddresses && target.verifiedAddresses.length > 0 && (
                                                <div className="data-field" style={{ marginBottom: '0.3rem', padding: '0.3rem 0', flexDirection: 'column', alignItems: 'flex-start', gap: '4px' }}>
                                                    <span className="data-label" style={{ fontSize: '0.7rem' }}>WALLETS</span>
                                                    {target.verifiedAddresses.map((addr: string) => {
                                                        const addrId = `wallet-${target.fid}-${addr}`;
                                                        return (
                                                            <div
                                                                key={addr}
                                                                className="address-copy-wrapper"
                                                                style={{ marginTop: '4px', display: 'flex', alignItems: 'center', gap: '8px' }}
                                                            >
                                                                <span className="data-value text-tanz mono" style={{ fontSize: '0.75rem' }}>{addr.slice(0, 6)}...{addr.slice(-4)}</span>
                                                                <button
                                                                    className="copy-btn"
                                                                    onClick={() => copyToClipboard(addr, addrId)}
                                                                    title="Copy address"
                                                                    aria-label="Copy address"
                                                                >
                                                                    {copyingId === addrId ? <CheckIcon /> : <CopyIcon />}
                                                                </button>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                            <div className="data-field" style={{ marginBottom: '0.3rem', padding: '0.3rem 0' }}>
                                                <span className="data-label" style={{ fontSize: '0.7rem' }}>STATUS</span>
                                                <span className={`data-value mono ${target.status === 'TRACKING_ACTIVE' ? "text-coral blink" : "text-dim"}`} style={{ fontSize: '0.8rem' }}>{target.status}</span>
                                            </div>
                                            <div className="data-field" style={{ padding: '0.3rem 0' }}>
                                                <span className="data-label" style={{ fontSize: '0.7rem' }}>LAST</span>
                                                <span className="data-value text-dim mono" style={{ fontSize: '0.8rem' }}>{formatTimeAgo(target.lastPing)}</span>
                                            </div>

                                            {/* Copy Trade Settings */}
                                            <div className="data-field" style={{ marginTop: '0.5rem', padding: '0.5rem', background: 'rgba(106, 90, 205, 0.1)', border: '1px solid var(--tanzanite)', borderRadius: '4px' }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
                                                    <span className="data-label" style={{ fontSize: '0.7rem' }}>COPY_TRADE</span>
                                                    {editingSettings === target.fid ? (
                                                        <button
                                                            onClick={() => setEditingSettings(null)}
                                                            style={{ background: 'none', border: 'none', color: 'var(--text-dim)', cursor: 'pointer', fontSize: '0.7rem' }}
                                                            className="mono"
                                                        >
                                                            CANCEL
                                                        </button>
                                                    ) : (
                                                        <button
                                                            onClick={() => setEditingSettings(target.fid)}
                                                            style={{ background: 'none', border: 'none', color: 'var(--tanzanite)', cursor: 'pointer', fontSize: '0.7rem' }}
                                                            className="mono"
                                                        >
                                                            EDIT
                                                        </button>
                                                    )}
                                                </div>
                                                {editingSettings === target.fid ? (
                                                    <CopyTradeSettingsEditor
                                                        settings={copyTradeSettings[target.fid]}
                                                        onSave={(settings) => handleUpdateCopyTradeSettings(target.fid, settings)}
                                                        onCancel={() => setEditingSettings(null)}
                                                    />
                                                ) : (
                                                    <div style={{ fontSize: '0.75rem' }} className="mono text-dim">
                                                        <div>Delay: {copyTradeSettings[target.fid]?.sellDelayDays ?? 0} {copyTradeSettings[target.fid]?.sellDelayDays === 0 ? 'days (immediate)' : 'days'}</div>
                                                        <div>Enabled: {copyTradeSettings[target.fid]?.enabled !== false ? 'YES' : 'NO'}</div>
                                                    </div>
                                                )}
                                            </div>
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

                    {/* WALLET CARD - ERROR 404 Form Style */}
                    <div style={{ background: 'rgba(106, 90, 205, 0.1)', padding: '1rem', borderLeft: '2px solid var(--tanzanite)', marginBottom: '2rem', position: 'relative' }}>
                        <div className="golden-ratio-spiral" style={{ top: '-40px', right: '-40px' }}></div>
                        <h3 className="mono" style={{ margin: '0 0 1rem 0', fontSize: '1rem', color: 'var(--error-blue)' }}>OPERATOR_WALLET</h3>
                        {targetData?.operatorWallet?.address ? (
                            <div className="data-field" style={{ marginBottom: '0.5rem' }}>
                                <span className="data-label">ADDRESS</span>
                                <div className="address-copy-wrapper" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <span className="data-value text-coral mono" style={{ fontSize: '1rem' }}>
                                        {targetData.operatorWallet.address.slice(0, 6)}...{targetData.operatorWallet.address.slice(-4)}
                                    </span>
                                    <button
                                        className="copy-btn"
                                        onClick={() => copyToClipboard(targetData.operatorWallet.address, 'operator-wallet')}
                                        title="Copy full address"
                                        aria-label="Copy operator wallet address"
                                    >
                                        {copyingId === 'operator-wallet' ? <CheckIcon /> : <CopyIcon />}
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="data-field">
                                <span className="data-label">ADDRESS</span>
                                <span className="data-value text-coral mono">CONNECTING...</span>
                            </div>
                        )}
                        <div className="data-field">
                            <span className="data-label">BALANCE</span>
                            <span className="data-value text-tanz mono">
                                {targetData?.operatorWallet?.balance || "0.00"} ETH
                            </span>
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
                                style={{ flex: 1 }}
                            />
                            <button className="btn-primary" onClick={handleDeposit}>
                                INIT_DEPOSIT
                            </button>
                        </div>
                    </div>

                    {/* Global Copy Trade Settings */}
                    {globalSettings && (
                        <div style={{ background: 'rgba(106, 90, 205, 0.1)', padding: '1rem', borderLeft: '2px solid var(--tanzanite)', marginBottom: '2rem', position: 'relative' }}>
                            <div className="golden-ratio-spiral" style={{ bottom: '-40px', left: '-40px' }}></div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                <h3 className="mono" style={{ margin: 0, fontSize: '1rem', color: 'var(--error-blue)' }}>GLOBAL_COPY_TRADE</h3>
                                {editingGlobalSettings ? (
                                    <button
                                        onClick={() => setEditingGlobalSettings(false)}
                                        style={{ background: 'none', border: 'none', color: 'var(--text-dim)', cursor: 'pointer', fontSize: '0.7rem' }}
                                        className="mono"
                                    >
                                        CANCEL
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => setEditingGlobalSettings(true)}
                                        style={{ background: 'none', border: 'none', color: 'var(--tanzanite)', cursor: 'pointer', fontSize: '0.7rem' }}
                                        className="mono"
                                    >
                                        EDIT
                                    </button>
                                )}
                            </div>
                            {editingGlobalSettings ? (
                                <GlobalSettingsEditor
                                    settings={globalSettings}
                                    onSave={handleUpdateGlobalSettings}
                                    onCancel={() => setEditingGlobalSettings(false)}
                                />
                            ) : (
                                <div className="mono text-dim" style={{ fontSize: '0.8rem' }}>
                                    <div className="data-field" style={{ marginBottom: '0.5rem' }}>
                                        <span className="data-label">BUY_PERCENTAGE</span>
                                        <span className="data-value text-tanz">{globalSettings.buyPercentage}%</span>
                                    </div>
                                    <div className="data-field" style={{ marginBottom: '0.5rem' }}>
                                        <span className="data-label">GAS_RESERVE</span>
                                        <span className="data-value text-tanz">{globalSettings.gasReserveEth} ETH</span>
                                    </div>
                                    <div className="data-field">
                                        <span className="data-label">DEFAULT_SELL_DELAY</span>
                                        <span className="data-value text-tanz">{globalSettings.defaultSellDelayDays} {globalSettings.defaultSellDelayDays === 0 ? 'days (immediate)' : 'days'}</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    <div style={{ background: 'rgba(106, 90, 205, 0.1)', padding: '1rem', borderLeft: '2px solid var(--tanzanite)', position: 'relative' }}>
                        <div className="golden-ratio-spiral" style={{ bottom: '-40px', left: '-40px' }}></div>
                        <h3 className="mono" style={{ margin: '0 0 1rem 0', fontSize: '1rem', color: 'var(--error-blue)' }}>VAULT_STATE</h3>
                        <div className="data-field" style={{ marginBottom: '0.5rem' }}>
                            <span className="data-label">SHARES_HELD</span>
                            <span className="data-value text-dim mono">0.000</span>
                        </div>
                        <div className="data-field">
                            <span className="data-label">NET_ASSET_VAL</span>
                            <span className="data-value text-dim mono">0.000 ETH</span>
                        </div>
                    </div>
                </section>
            </div>

            {/* DEBUG CARD - Lower Half */}
            <section className="panel" style={{ borderColor: 'var(--coral)', marginTop: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h2 className="text-coral" style={{ marginTop: 0, marginBottom: 0 }}>WEBHOOK_DEBUG</h2>
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                        <select
                            value={debugEventFilter}
                            onChange={(e) => setDebugEventFilter(e.target.value)}
                            style={{
                                padding: '5px 10px',
                                background: 'var(--grid)',
                                border: '1px solid var(--text-dim)',
                                color: 'var(--text-main)',
                                fontSize: '0.8rem',
                                fontFamily: 'monospace'
                            }}
                        >
                            <option value="">ALL_EVENTS</option>
                            <option value="trade.created">trade.created</option>
                            <option value="cast.created">cast.created</option>
                            <option value="reaction.created">reaction.created</option>
                        </select>
                        <button
                            className="btn-primary"
                            onClick={handleSyncWebhooks}
                            style={{ padding: '5px 10px', fontSize: '0.7rem' }}
                        >
                            SYNC
                        </button>
                        <button
                            className="btn-primary"
                            onClick={handleClearDebugEvents}
                            style={{ padding: '5px 10px', fontSize: '0.7rem' }}
                        >
                            CLEAR
                        </button>
                    </div>
                </div>

                <div style={{ marginBottom: '1rem', fontSize: '0.8rem' }} className="mono text-dim">
                    TOTAL: <span className="text-tanz">{debugEvents.length}</span> events
                    {debugEventFilter && ` (filtered: ${debugEventFilter})`}
                </div>

                {/* Show tracked users */}
                {targetData?.targets && targetData.targets.length > 0 && (
                    <div style={{ marginBottom: '1rem', padding: '0.5rem', background: 'rgba(255, 111, 97, 0.1)', borderLeft: '2px solid var(--coral)', fontSize: '0.75rem' }} className="mono">
                        <span className="text-dim">TRACKING:</span> {targetData.targets.map((t: any) => `@${t.username} (${t.fid})`).join(', ')}
                    </div>
                )}

                <div style={{ maxHeight: '400px', overflowY: 'auto', background: 'rgba(0,0,0,0.2)', padding: '1rem', border: '1px dashed var(--text-dim)', paddingRight: '4px' }}>
                    {debugEvents.length > 0 ? (
                        debugEvents.map((event, idx) => (
                            <div key={idx} style={{
                                marginBottom: '1rem',
                                padding: '0.75rem',
                                borderLeft: '2px solid var(--coral)',
                                background: 'rgba(255, 107, 107, 0.05)',
                                fontSize: '0.75rem'
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                    <span className="mono text-coral" style={{ fontWeight: 'bold' }}>
                                        [{event.type || 'UNKNOWN'}]
                                    </span>
                                    <span className="mono text-dim">
                                        {event.receivedAt ? formatTimeAgo(Date.now() - event.receivedAt) : 'NOW'}
                                    </span>
                                </div>
                                {event.error ? (
                                    <div className="mono text-dim" style={{ fontSize: '0.7rem' }}>
                                        ERROR: {event.error}
                                    </div>
                                ) : (
                                    <details style={{ fontSize: '0.7rem' }}>
                                        <summary className="mono text-dim" style={{ cursor: 'pointer', marginBottom: '0.25rem' }}>
                                            View Data
                                        </summary>
                                        <pre style={{
                                            marginTop: '0.5rem',
                                            padding: '0.5rem',
                                            background: 'rgba(0,0,0,0.3)',
                                            overflowX: 'auto',
                                            fontSize: '0.65rem',
                                            color: 'var(--text-dim)'
                                        }}>
                                            {JSON.stringify(event.data || event, null, 2)}
                                        </pre>
                                    </details>
                                )}
                            </div>
                        ))
                    ) : (
                        <div className="mono text-dim" style={{ textAlign: 'center', padding: '2rem' }}>
                            NO_DEBUG_EVENTS
                        </div>
                    )}
                </div>
            </section>

            {/* CHAT COMPONENT - Below Webhook Debug */}
            <section className="panel" style={{ borderColor: 'var(--tanzanite)', marginTop: '2rem' }}>
                <h2 className="text-tanz" style={{ marginTop: 0, marginBottom: '1rem' }}>AGENT_STATUS</h2>

                <div style={{
                    maxHeight: '300px',
                    overflowY: 'auto',
                    background: 'rgba(0,0,0,0.3)',
                    padding: '1rem',
                    border: '1px dashed var(--text-dim)',
                    marginBottom: '1rem',
                    paddingRight: '4px'
                }}>
                    {chatMessages.length > 0 ? (
                        chatMessages.map((msg) => (
                            <div
                                key={msg.id}
                                style={{
                                    marginBottom: '0.5rem',
                                    padding: '0.5rem',
                                    borderLeft: `2px solid ${msg.type === 'system' ? 'var(--tanzanite)' :
                                            msg.type === 'success' ? 'var(--success)' :
                                                msg.type === 'warning' ? 'var(--coral)' :
                                                    msg.type === 'error' ? '#ff4444' :
                                                        'var(--text-dim)'
                                        }`,
                                    background: 'rgba(106, 90, 205, 0.05)',
                                    fontSize: '0.75rem'
                                }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                                    <span className={`mono ${msg.type === 'system' ? 'text-tanz' : msg.type === 'success' ? 'text-success' : msg.type === 'warning' ? 'text-coral' : msg.type === 'error' ? 'text-error' : 'text-dim'}`} style={{ fontWeight: 'bold' }}>
                                        [{msg.type.toUpperCase()}]
                                    </span>
                                    <span className="mono text-dim" style={{ fontSize: '0.65rem' }}>
                                        {formatTimeAgo(Date.now() - msg.timestamp)}
                                    </span>
                                </div>
                                <div className="mono text-dim" style={{ fontSize: '0.7rem' }}>
                                    {msg.message}
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="mono text-dim" style={{ textAlign: 'center', padding: '2rem' }}>
                            NO_STATUS_MESSAGES
                        </div>
                    )}
                </div>

                {systemStatus && (
                    <div style={{
                        padding: '0.75rem',
                        background: 'rgba(106, 90, 205, 0.1)',
                        borderLeft: '2px solid var(--tanzanite)',
                        fontSize: '0.75rem'
                    }} className="mono">
                        <div style={{ marginBottom: '0.5rem' }}>
                            <span className="text-dim">AGENT:</span> <span className={systemStatus.copyTradeEnabled ? 'text-success' : 'text-dim'}>{systemStatus.copyTradeEnabled ? 'ENABLED' : 'DISABLED'}</span>
                        </div>
                        <div style={{ marginBottom: '0.5rem' }}>
                            <span className="text-dim">SCHEDULER:</span> <span className={systemStatus.sellSchedulerRunning ? 'text-success' : 'text-dim'}>{systemStatus.sellSchedulerRunning ? 'RUNNING' : 'STOPPED'}</span>
                        </div>
                        {systemStatus.vaultAddress && systemStatus.vaultAddress !== 'NOT_CONFIGURED' && (
                            <div style={{ marginBottom: '0.5rem' }}>
                                <span className="text-dim">VAULT:</span> <span className="text-tanz">{systemStatus.vaultAddress.slice(0, 10)}...</span>
                            </div>
                        )}
                    </div>
                )}
            </section>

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
