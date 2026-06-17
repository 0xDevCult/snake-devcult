import { useState, useEffect } from "react";
import { getContract, short, IPFS_GATEWAY, asBytes20 } from "../utils.ts";
import type { PlayerData } from "../types.ts";

export default function PlayerHistory({ playerAddress, onBack }: {
    playerAddress: string;
    onBack: () => void;
}) {
    const [data, setData] = useState<PlayerData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                const lb = getContract();
                if (!lb) return;

                const cidRes = await lb.getPlayerCid.query(asBytes20(playerAddress));
                if (!cidRes.success || !cidRes.value || cancelled) {
                    setLoading(false);
                    return;
                }

                const resp = await fetch(IPFS_GATEWAY + cidRes.value);
                if (resp.ok && !cancelled) {
                    setData(await resp.json());
                }
            } catch (err) {
                console.error("Failed to load history:", err);
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();
        return () => { cancelled = true; };
    }, [playerAddress]);

    if (loading) return <div className="spinner">Loading history...</div>;
    if (!data) return <div className="empty">No game history found for this player.</div>;

    return (
        <div className="history">
            <button className="back-btn" onClick={onBack} style={{ padding: "0 0 12px 0" }}>
                &larr; Back to leaderboard
            </button>

            <h2>{short(playerAddress)}</h2>

            <div className="stats-row">
                <div className="stat-card">
                    <div className="stat-value">{data.totalGames}</div>
                    <div className="stat-label">Games</div>
                </div>
                <div className="stat-card">
                    <div className="stat-value" style={{ color: "var(--success)" }}>{data.highScore}</div>
                    <div className="stat-label">High Score</div>
                </div>
                <div className="stat-card">
                    <div className="stat-value">{data.totalScore}</div>
                    <div className="stat-label">Total Score</div>
                </div>
            </div>

            {data.games.slice().reverse().map(game => (
                <div key={game.id} className="history-card">
                    <div className="history-card-header">
                        <div className="history-card-score" style={{ fontSize: 16, fontWeight: 700 }}>
                            Score: {game.score}
                        </div>
                        <div style={{ fontSize: 12, color: "var(--text2)" }}>
                            Length: {game.length}
                        </div>
                    </div>
                    <div className="history-card-footer">
                        <span>{new Date(game.timestamp * 1000).toLocaleDateString()}</span>
                        <span>{(game.durationMs / 1000).toFixed(1)}s</span>
                    </div>
                </div>
            ))}
        </div>
    );
}
