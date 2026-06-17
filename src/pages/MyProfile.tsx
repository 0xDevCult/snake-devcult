import { useState, useEffect } from "react";
import type { AppAccount } from "../utils.ts";
import { getContract, short, IPFS_GATEWAY, asBytes20 } from "../utils.ts";
import type { PlayerData } from "../types.ts";

export default function MyProfile({ account }: {
    account: AppAccount;
}) {
    const [data, setData] = useState<PlayerData | null>(null);
    const [loading, setLoading] = useState(true);
    const [expanded, setExpanded] = useState(false);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                const lb = getContract();
                if (!lb) { setLoading(false); return; }

                const regRes = await lb.isRegistered.query(asBytes20(account));
                if (!regRes.success || !regRes.value) {
                    setLoading(false);
                    return;
                }

                const cidRes = await lb.getPlayerCid.query(asBytes20(account));
                if (!cidRes.success || !cidRes.value || cancelled) {
                    if (!cancelled) {
                        setData({
                            player: account.h160Address,
                            totalGames: 0,
                            highScore: 0,
                            totalScore: 0,
                            games: [],
                        });
                    }
                    setLoading(false);
                    return;
                }

                const resp = await fetch(IPFS_GATEWAY + cidRes.value);
                if (resp.ok && !cancelled) {
                    setData(await resp.json());
                }
            } catch (err) {
                console.error("[Profile] Error:", err);
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();
        return () => { cancelled = true; };
    }, [account.h160Address]);

    if (loading) {
        return <div className="profile-card"><div className="spinner">Loading profile...</div></div>;
    }

    if (!data) {
        return (
            <div className="profile-card">
                <div className="profile-header">
                    <div className="profile-address">{short(account.h160Address)}</div>
                </div>
                <div className="profile-empty">No games yet — play your first match!</div>
            </div>
        );
    }

    return (
        <div className="profile-card">
            <div className="profile-header" onClick={() => setExpanded(!expanded)} style={{ cursor: "pointer" }}>
                <div>
                    <div className="profile-address">{short(account.h160Address)}</div>
                    <div className="profile-points">
                        {data.totalGames} games
                    </div>
                </div>
                <div className="profile-stats-mini">
                    <span className="profile-stat-win">HS: {data.highScore}</span>
                    <span className="profile-stat-rate">TS: {data.totalScore}</span>
                    <span className="profile-expand">{expanded ? "▲" : "▼"}</span>
                </div>
            </div>

            {expanded && data.games.length > 0 && (
                <div className="profile-games">
                    {data.games.slice().reverse().slice(0, 10).map(game => (
                        <div key={game.id} className="profile-game-row">
                            <span className="profile-game-mode">Game {game.id}</span>
                            <span className="profile-game-pts">
                                Score: {game.score}
                            </span>
                            <span style={{ fontSize: 12, color: "var(--text2)" }}>
                                {(game.durationMs / 1000).toFixed(1)}s
                            </span>
                        </div>
                    ))}
                    {data.games.length > 10 && (
                        <div className="profile-more">...and {data.games.length - 10} more</div>
                    )}
                </div>
            )}

            {expanded && data.games.length === 0 && (
                <div className="profile-empty">No games yet</div>
            )}
        </div>
    );
}
