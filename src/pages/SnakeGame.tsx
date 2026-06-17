import { useState, useEffect, useRef } from "react";
import type { AppAccount } from "../utils.ts";
import type { GameData, PlayerData } from "../types.ts";
import {
    getContract,
    uploadToBulletin,
    ensureMapping,
    withTimeout,
    asAddress,
    fetchJsonFromBulletin,
} from "../utils.ts";

const GRID_SIZE = 16;
const CELL_SIZE = 18;
const CANVAS_SIZE = GRID_SIZE * CELL_SIZE;

export default function SnakeGame({
    account,
    onDone,
}: {
    account: AppAccount;
    onDone: () => void;
}) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [gameOver, setGameOver] = useState(false);
    const [score, setScore] = useState(0);
    const [saving, setSaving] = useState(false);
    const [statusMsg, setStatusMsg] = useState("");

    const snakeRef = useRef<Array<[number, number]>>([
        [7, 8],
        [7, 7],
        [7, 6],
    ]);
    const foodRef = useRef<[number, number]>([10, 10]);
    const directionRef = useRef<"up" | "down" | "left" | "right">("right");
    const nextDirectionRef = useRef<"up" | "down" | "left" | "right">("right");
    const delayRef = useRef(160);
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);
    const scoreRef = useRef(0);
    const startTimeRef = useRef<number>(Date.now());
    const touchStartRef = useRef<{ x: number; y: number } | null>(null);

    const isValidDirection = (
        newDir: "up" | "down" | "left" | "right",
        current: "up" | "down" | "left" | "right",
    ): boolean => {
        const opposites: Record<string, string> = {
            up: "down",
            down: "up",
            left: "right",
            right: "left",
        };
        return opposites[newDir] !== current;
    };

    const spawnFood = () => {
        let x: number, y: number;
        const snake = snakeRef.current;
        do {
            x = Math.floor(Math.random() * GRID_SIZE);
            y = Math.floor(Math.random() * GRID_SIZE);
        } while (snake.some(seg => seg[0] === x && seg[1] === y));
        foodRef.current = [x, y];
    };

    const drawGame = (ctx: CanvasRenderingContext2D) => {
        // Canvas 2D color properties don't resolve CSS custom properties (var(--x))
        // the way element styles do, so the theme colors are hardcoded here to match
        // the :root values in App.css (--surface, --border, --success, --warning).
        ctx.fillStyle = "#111111";
        ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

        ctx.strokeStyle = "#222222";
        ctx.lineWidth = 0.5;
        for (let i = 0; i <= GRID_SIZE; i++) {
            ctx.beginPath();
            ctx.moveTo(i * CELL_SIZE, 0);
            ctx.lineTo(i * CELL_SIZE, CANVAS_SIZE);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(0, i * CELL_SIZE);
            ctx.lineTo(CANVAS_SIZE, i * CELL_SIZE);
            ctx.stroke();
        }

        const snake = snakeRef.current;
        ctx.fillStyle = "#22c55e";
        for (const [x, y] of snake) {
            ctx.fillRect(
                x * CELL_SIZE + 1,
                y * CELL_SIZE + 1,
                CELL_SIZE - 2,
                CELL_SIZE - 2,
            );
        }

        const [fx, fy] = foodRef.current;
        ctx.fillStyle = "#f59e0b";
        ctx.fillRect(
            fx * CELL_SIZE + 1,
            fy * CELL_SIZE + 1,
            CELL_SIZE - 2,
            CELL_SIZE - 2,
        );
    };

    const tick = (ctx: CanvasRenderingContext2D) => {
        const snake = snakeRef.current;
        const head = snake[0];
        const dir = directionRef.current;

        if (isValidDirection(nextDirectionRef.current, dir)) {
            directionRef.current = nextDirectionRef.current;
        }

        const newDir = directionRef.current;
        let newHead: [number, number];
        if (newDir === "up") newHead = [head[0], head[1] - 1];
        else if (newDir === "down") newHead = [head[0], head[1] + 1];
        else if (newDir === "left") newHead = [head[0] - 1, head[1]];
        else newHead = [head[0] + 1, head[1]];

        if (
            newHead[0] < 0 ||
            newHead[0] >= GRID_SIZE ||
            newHead[1] < 0 ||
            newHead[1] >= GRID_SIZE
        ) {
            endGame();
            return;
        }

        if (snake.some(seg => seg[0] === newHead[0] && seg[1] === newHead[1])) {
            endGame();
            return;
        }

        snake.unshift(newHead);

        const food = foodRef.current;
        if (newHead[0] === food[0] && newHead[1] === food[1]) {
            scoreRef.current++;
            setScore(scoreRef.current);
            spawnFood();
            delayRef.current = Math.max(70, delayRef.current - 5);
        } else {
            snake.pop();
        }

        drawGame(ctx);
        scheduleNextTick(ctx);
    };

    const scheduleNextTick = (ctx: CanvasRenderingContext2D) => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => tick(ctx), delayRef.current);
    };

    const endGame = () => {
        setGameOver(true);
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };

    const setDir = (dir: "up" | "down" | "left" | "right") => {
        nextDirectionRef.current = dir;
    };

    const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "ArrowUp") { setDir("up"); e.preventDefault(); }
        else if (e.key === "ArrowDown") { setDir("down"); e.preventDefault(); }
        else if (e.key === "ArrowLeft") { setDir("left"); e.preventDefault(); }
        else if (e.key === "ArrowRight") { setDir("right"); e.preventDefault(); }
    };

    const handleTouchStart = (e: TouchEvent) => {
        const t = e.touches[0];
        touchStartRef.current = { x: t.clientX, y: t.clientY };
        e.preventDefault();
    };

    const handleTouchEnd = (e: TouchEvent) => {
        if (!touchStartRef.current) return;
        const t = e.changedTouches[0];
        const dx = t.clientX - touchStartRef.current.x;
        const dy = t.clientY - touchStartRef.current.y;
        touchStartRef.current = null;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
        if (Math.abs(dx) >= Math.abs(dy)) {
            setDir(dx > 0 ? "right" : "left");
        } else {
            setDir(dy > 0 ? "down" : "up");
        }
        e.preventDefault();
    };

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        drawGame(ctx);
        window.addEventListener("keydown", handleKeyDown);
        canvas.addEventListener("touchstart", handleTouchStart, { passive: false });
        canvas.addEventListener("touchend", handleTouchEnd, { passive: false });
        scheduleNextTick(ctx);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
            canvas.removeEventListener("touchstart", handleTouchStart);
            canvas.removeEventListener("touchend", handleTouchEnd);
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
        };
    }, []);

    const saveToChain = async () => {
        setSaving(true);
        try {
            const lb = getContract();
            if (!lb) {
                setStatusMsg("Contract not deployed — run `cdm deploy && cdm install`");
                setSaving(false);
                return;
            }

            setStatusMsg("Fetching existing history...");
            let playerData: PlayerData = {
                player: account.h160Address,
                totalGames: 0,
                highScore: 0,
                totalScore: 0,
                games: [],
            };

            try {
                const cidRes = await lb.getPlayerCid.query(asAddress(account));
                if (cidRes.success && cidRes.value) {
                    playerData = await fetchJsonFromBulletin<PlayerData>(cidRes.value);
                }
            } catch {
                // First time or fetch error, use default.
            }

            const finalLength = snakeRef.current.length;
            const durationMs = Date.now() - startTimeRef.current;

            const newGame: GameData = {
                id: playerData.games.length + 1,
                score: scoreRef.current,
                length: finalLength,
                durationMs,
                timestamp: Math.floor(Date.now() / 1000),
            };

            playerData.games.push(newGame);
            playerData.totalGames++;
            playerData.highScore = Math.max(
                playerData.highScore,
                scoreRef.current,
            );
            playerData.totalScore += scoreRef.current;

            setStatusMsg("Uploading to Bulletin...");
            const bytes = new TextEncoder().encode(JSON.stringify(playerData));
            const newCid = await uploadToBulletin(account, bytes);

            setStatusMsg("Ensuring account mapping...");
            await ensureMapping(account);

            const regRes = await lb.isRegistered.query(asAddress(account));
            if (regRes.success && !regRes.value) {
                setStatusMsg("Registering player...");
                await withTimeout(lb.register.tx(), 120_000, "register.tx");
            }

            setStatusMsg("Updating leaderboard...");
            await withTimeout(
                lb.updateResult.tx(newCid, BigInt(scoreRef.current)),
                120_000,
                "updateResult.tx",
            );

            setStatusMsg("Saved!");
        } catch (err) {
            console.error("Save error:", err);
            setStatusMsg("Failed to save - check console");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="game-page">
            <h2>Snake Game</h2>

            <canvas
                ref={canvasRef}
                width={CANVAS_SIZE}
                height={CANVAS_SIZE}
                className="snake-canvas"
            />

            <div className="snake-score">Score: {score}</div>

            {!gameOver && (
                <div className="dpad">
                    <button className="dpad-btn" onClick={() => setDir("up")}>↑</button>
                    <div className="dpad-middle">
                        <button className="dpad-btn" onClick={() => setDir("left")}>←</button>
                        <div className="dpad-center" />
                        <button className="dpad-btn" onClick={() => setDir("right")}>→</button>
                    </div>
                    <button className="dpad-btn" onClick={() => setDir("down")}>↓</button>
                </div>
            )}

            {gameOver && (
                <div className="round-result">
                    <div className="round-result-text" style={{ fontSize: 24, marginBottom: 8 }}>
                        Game Over!
                    </div>
                    <div style={{ fontSize: 14, color: "var(--text2)", marginBottom: 16 }}>
                        Final Score: {scoreRef.current} | Length: {snakeRef.current.length}
                    </div>

                    {statusMsg && <div className="status">{statusMsg}</div>}

                    <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
                        <button className="btn btn-primary" onClick={saveToChain} disabled={saving}>
                            {saving ? "Saving..." : "Save to Chain"}
                        </button>
                        <button className="btn btn-ghost" onClick={onDone}>
                            Home
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
