export interface Position {
    x: number;
    y: number;
}

export type Direction = "up" | "down" | "left" | "right";

export interface GameData {
    id: number;
    score: number;
    length: number;
    durationMs: number;
    timestamp: number;
}

export interface PlayerData {
    player: string; // h160 address
    totalGames: number;
    highScore: number;
    totalScore: number;
    games: GameData[];
}

export interface LeaderboardEntry {
    address: string;
    points: number;
    rank: number;
}
