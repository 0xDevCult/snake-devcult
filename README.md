# Snake

Classic Snake, played on-chain. Steer with the arrow keys, eat food to grow
and score, and don't hit the walls or yourself — the snake speeds up slightly
every time it grows. When the run ends, your score goes on the on-chain
leaderboard and the full run (score, length, duration) is saved to your
history on decentralized storage.

> [!WARNING]
> This is a prototype, reference implementation, and proof-of-concept. The code
> is provided for research, experimentation, and developer education only. It has
> not been audited and may contain bugs or incomplete features. Use at your own
> risk.

## How to play

1. Open the app inside a **Polkadot host** (Mobile, Desktop, or Web) and sign
   in — signing is approved on **Polkadot Mobile**, no browser wallet needed.
2. Hit **Play** and steer with the **arrow keys**. Each food eaten grows the
   snake by one segment, scores a point, and nudges the speed up.
3. The run ends if the snake hits a wall or itself. Your final score, the
   snake's length, and how long you lasted are shown on the spot.
4. Tap **Save to Chain** to record the run: your score is added to the
   on-chain leaderboard, and the run itself is stored on Bulletin so it shows
   up in your history.
5. Check the **Leaderboard** to see how you stack up, and tap any player to
   see their game history.

## How it's built

- Accounts, signing, and chain reads/writes go through the Polkadot host's
  Host API and `@parity/product-sdk` — there's no browser-extension wallet and
  no direct RPC endpoint.
- The leaderboard is a Rust smart contract compiled to PVM, running on
  `pallet-revive`.
- Per-player game history is stored on Bulletin (content-addressed, fetched
  over public IPFS gateways) and linked from the leaderboard contract.

Built from the [Polkadot app template](https://github.com/0xDevCult/polkadot-app-template) —
fork it and run `/goal` in Claude Code to build your own mod.

## Security

This is a reference proof-of-concept, **not a hardened production build**. Before
deploying it for any real use case, you are responsible for reviewing the code,
keeping dependencies up to date and free of known vulnerabilities, securing your
own fork or deployment (keys, secrets, network config), and tracking the latest
releases for security fixes.

For Parity's security disclosure process and Bug Bounty program, see
[parity.io/bug-bounty](https://parity.io/bug-bounty).

## License

Licensed under the [GNU General Public License v3.0 or later](./LICENSE)
(GPL-3.0-or-later).
