---
name: snake-mod
description: App concept and scope decisions for the RPS-to-Snake mod
type: project
---

This mod replaces RPS with **Snake**: arrow-key grid game, eating food grows the
snake by one segment and scores a point, the run ends on wall or self collision,
tick speed increases slightly as the snake grows, score is shown live during play.

**Kept from RPS (unchanged):** the `contracts/leaderboard` contract — it already
just accumulates a `points_delta` per player, so Snake's score-per-run maps onto
it with no contract change. Bulletin storage for per-player game history, and
Host API signing via Polkadot Mobile, are also unchanged.

**Dropped:** multiplayer (Statement Store lobby + live opponent). The user's
brief only describes a solo run, and confirmed dropping multiplayer rather than
leaving a disconnected scaffold — `MultiplayerLobby.tsx`, `MultiplayerGame.tsx`,
and the `@parity/product-sdk-statement-store` dependency are removed.

**Renamed identifiers:** `PRODUCT_ID` in `src/utils.ts` and the `dappName` passed
to `SignerManager` go from `"rps-game.dot"` / `"rps-game"` to `"snake-game.dot"`
/ `"snake-game"`; `package.json` name follows the same rename.

**Why:** the product account identifier should reflect the app being deployed,
not the template's original reference app.
**How to apply:** when deploying, the domain picked in `/deploy <name>` should
match this product ID convention (see CLAUDE.md → Conventions on
`VITE_PRODUCT_ACCOUNT_ID`).
