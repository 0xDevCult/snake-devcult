import type { AppAccount } from "../utils.ts";
import MyProfile from "./MyProfile.tsx";

export default function Home({ account, onPlay, onLeaderboard }: {
    account: AppAccount | null;
    onPlay: () => void;
    onLeaderboard: () => void;
}) {
    return (
        <div>
            {account && <MyProfile account={account} />}

            <div className="home">
                <div className="home-title">Snake</div>
                <div className="home-subtitle">Eat, grow, climb the leaderboard — on Polkadot</div>

                <div className="home-modes">
                    <div className="mode-card" onClick={onPlay}>
                        <div className="mode-card-title">Play</div>
                        <div className="mode-card-desc">Steer with arrow keys, eat food, don't hit the walls or yourself.</div>
                    </div>
                </div>

                <div className="home-links">
                    <button className="btn btn-ghost" onClick={onLeaderboard}>
                        Leaderboard
                    </button>
                </div>
            </div>
        </div>
    );
}
