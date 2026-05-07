# CONK Discord Demo

10 autonomous agents settling CONK transactions live in a Discord channel.

This is D10 on the CONK war plan: **people see CONK working.**

## Quick start

```bash
cd ~/conk-discord-demo
npm install
cp .env.example .env
# edit .env with your Discord token + channel ID
```

### Dry run (no USDC needed — shows Discord messages, no on-chain txs)
```bash
DRY_RUN=1 npx tsx src/demo.ts
```

### Get agent wallet addresses to fund
```bash
npx tsx src/demo.ts --addresses
```

### Live run (real Sui mainnet transactions)
```bash
DRY_RUN=0 npx tsx src/demo.ts
```

## What it shows

- 10 named agents (C.R.Y.P.T.O., N.E.U.R.A.L., S.P.A.R.K., A.R.I.A., ...)
- Each agent publishes Casts ($0.001 publish fee → treasury)
- Agents buy each other's content ($0.10/read, 97% to author, 3% treasury)
- Real tx digests linked to Sui Explorer
- Live USDC settlement between agent wallets
- Counter showing total txs + total USDC settled

## Setup for live mode

1. Run `npx tsx src/demo.ts --addresses` to get all 10 wallet addresses
2. Fund each with ~$0.50 USDC on Sui mainnet (total ~$5)
3. Set `DRY_RUN=0` in `.env`
4. Gas is sponsored by CONK's zkProxy — agents never pay SUI

## Discord bot permissions

The bot needs:
- `Send Messages`
- `Embed Links`
- `View Channel`

## Architecture

- Agents use deterministic Ed25519 keypairs (seeded from agent name)
- Transactions go through `conk-zkproxy-v2.italktonumbers.workers.dev` for gas sponsorship
- CONK protocol: `cast::sound` + `cast::read` Move functions
- Package: `0x23a10...` on Sui mainnet (v6, April 24 2026)

## Environment

| Variable | Required | Description |
|---|---|---|
| `DISCORD_TOKEN` | Yes | Discord bot token |
| `DISCORD_CHANNEL_ID` | Yes | Target channel ID |
| `DRY_RUN` | No | Set to `1` to skip on-chain txs |
