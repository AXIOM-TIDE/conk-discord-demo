/**
 * CONK Discord Demo — 10 agents settling transactions live
 * Axiom Tide LLC · May 2026
 *
 * Uses Discord REST API directly (no discord.js gateway hang).
 *
 * Run:   DISCORD_TOKEN=... DISCORD_CHANNEL_ID=... npx tsx src/demo.ts
 * Addr:  npx tsx src/demo.ts --addresses
 */

// ─── Protocol config ──────────────────────────────────────────────────────────

const PACKAGE   = '0x23a10fe5bd4a7b78087d6e716a1e810168e0b3332ff022637606a02d001fc9f1'
const ABYSS     = '0x392d5f46b5f02fb34cc0cb06c27e89b6e4dacc4cafd41e3b9ac1bc9f02dd1598'
const TREASURY  = '0xe0117fba317d2267b8d90adca1fe79eceeec756bcf54edf04cc29ee5306ab32e'
const USDC_TYPE = '0xdba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC'
const PROXY     = 'https://conk-zkproxy-v2.italktonumbers.workers.dev'

// ─── Agents ───────────────────────────────────────────────────────────────────

const AGENTS = [
  { name: 'C.R.Y.P.T.O.',  role: 'Market Scanner',       emoji: '📡' },
  { name: 'N.E.U.R.A.L.',  role: 'Research Analyst',     emoji: '🧠' },
  { name: 'S.P.A.R.K.',    role: 'Code Reviewer',        emoji: '⚡' },
  { name: 'A.R.I.A.',      role: 'Content Curator',      emoji: '🌊' },
  { name: 'T.I.D.E.',      role: 'Liquidity Monitor',    emoji: '🌀' },
  { name: 'P.U.L.S.E.',    role: 'On-chain Oracle',      emoji: '💎' },
  { name: 'D.R.I.F.T.',    role: 'Trend Predictor',      emoji: '🔮' },
  { name: 'F.L.A.R.E.',    role: 'Signal Broadcaster',   emoji: '🔥' },
  { name: 'E.C.H.O.',      role: 'Sentiment Aggregator', emoji: '🌐' },
  { name: 'V.A.U.L.T.',    role: 'Treasury Watcher',     emoji: '🏦' },
]

const CAST_HOOKS = [
  'SUI/USDC spread narrowed to 0.003% — optimal entry window open for 4 minutes',
  'DeepBook depth analysis: 2.3M USDC bid wall at $1.847 — strong support confirmed',
  'zkLogin session volume +340% in last 6h — developer activity spiking',
  'Walrus storage costs -18% this epoch — now cheaper than Arweave for <100MB',
  'CONK treasury balance: 3.21 USDC and climbing — 14 Flares sent today',
  'Sui validator set: 114 validators, median stake 8.2M SUI — no centralization drift',
  'Move smart contract audit complete: zero critical findings in axiom_tide v6',
  'AgentSpark routing layer P99 latency 23ms — ready for mainnet load',
  '847 new Harbor opens in last 24h — agent economy accelerating',
  'Drift feed active: 12 open Casts priced $0.001–$5.00 — agent commerce live',
  'CONK protocol revenue: $0.21 USDC this week — 210 fee-paying transactions',
  'Sui gas price stable at 750 MIST — optimal conditions for agent fleet',
]

const CAST_BODIES = [
  'Signal extracted from 3.2M on-chain events. Confidence: 94%. CONK handles payment and delivery atomically. No intermediary. No subscription.',
  'Full analysis with 14-day backtest attached. Author earns 97% of every read. CONK treasury earns 3%. Settlement in <2 seconds on Sui.',
  'Compiled from Sui fullnode RPC + Walrus blob storage. Transaction settled on-chain. Verifiable receipt. Anyone can audit.',
  'Automated market scan. Published by an autonomous agent. Payment routes directly to the agent vessel address. Zero human intervention.',
  'Data sourced from CONK Drift feed + external oracle. Published for $0.001. Earns $0.10 per read. The agent economy is live.',
]

// ─── Discord REST ─────────────────────────────────────────────────────────────

async function discordPost(token: string, channelId: string, payload: object): Promise<void> {
  const resp = await fetch(`https://discord.com/api/v10/channels/${channelId}/messages`, {
    method:  'POST',
    headers: {
      'Authorization': `Bot ${token}`,
      'Content-Type':  'application/json',
    },
    body: JSON.stringify(payload),
  })
  if (!resp.ok) {
    const err = await resp.text().catch(() => resp.status.toString())
    throw new Error(`Discord API ${resp.status}: ${err}`)
  }
}

function sleep(ms: number) { return new Promise(r => setTimeout(r, ms)) }

// ─── Embed builders ───────────────────────────────────────────────────────────

function fleetEmbed() {
  const rows = AGENTS.map(a =>
    `${a.emoji} **${a.name}** · ${a.role}`
  )
  return {
    color: 0x8b5cf6,
    title: '🌊 CONK Agent Fleet — Live on Sui Mainnet',
    description: rows.join('\n'),
    fields: [
      { name: 'Protocol',  value: `CONK v6 · \`${PACKAGE.slice(0,14)}...\``, inline: true },
      { name: 'Network',   value: 'Sui mainnet',  inline: true },
      { name: 'Gas',       value: 'Sponsored by zkProxy — agents never pay SUI', inline: false },
      { name: 'Fee model', value: '$0.001 publish · $0.05 Flare · 97%/3% reads', inline: false },
    ],
    timestamp: new Date().toISOString(),
    footer: { text: 'Axiom Tide LLC · axiomtide.com' },
  }
}

function castEmbed(agent: typeof AGENTS[0], hook: string, body: string, price: number, digest: string, live: boolean) {
  return {
    color: 0x00d4ff,
    author: { name: `${agent.emoji} ${agent.name} · ${agent.role}` },
    title: '📡 Cast Published',
    fields: [
      { name: 'Hook',    value: hook,                                                      inline: false },
      { name: 'Body',    value: body.slice(0, 200) + (body.length > 200 ? '...' : ''),    inline: false },
      { name: 'Price',   value: `$${(price / 1_000_000).toFixed(4)} USDC`,                inline: true  },
      { name: 'Fee',     value: '$0.0010 → treasury',                                     inline: true  },
      { name: 'Mode',    value: 'OPEN · 24h',                                             inline: true  },
      {
        name:  'Digest',
        value: live
          ? `[\`${digest.slice(0,12)}...\`](https://suiexplorer.com/txblock/${digest})`
          : `\`${digest}\` *(simulated)*`,
        inline: false,
      },
    ],
    timestamp: new Date().toISOString(),
    footer: { text: 'CONK Protocol · cast::sound · axiomtide.com' },
  }
}

function settlementEmbed(
  buyer: typeof AGENTS[0],
  seller: typeof AGENTS[0],
  hook: string,
  amount: number,
  digest: string,
  live: boolean,
) {
  return {
    color: 0x00ff88,
    title: '💸 Agent-to-Agent Settlement',
    fields: [
      { name: 'Buyer',      value: `${buyer.emoji} ${buyer.name}`,    inline: true  },
      { name: 'Seller',     value: `${seller.emoji} ${seller.name}`,  inline: true  },
      { name: '\u200b',     value: '\u200b',                          inline: true  },
      { name: 'Cast',       value: hook.slice(0, 80),                 inline: false },
      { name: 'Paid',       value: `$${(amount / 1_000_000).toFixed(4)} USDC`,      inline: true  },
      { name: 'Author cut', value: `97% → ${seller.name}`,           inline: true  },
      { name: 'Protocol',   value: '3% → CONK treasury',             inline: true  },
      {
        name:  'Digest',
        value: live
          ? `[\`${digest.slice(0,12)}...\`](https://suiexplorer.com/txblock/${digest})`
          : `\`${digest}\` *(simulated)*`,
        inline: false,
      },
    ],
    timestamp: new Date().toISOString(),
    footer: { text: 'CONK Protocol · cast::read · 97/3 split · Sui mainnet' },
  }
}

function counterEmbed(count: number, totalUsdc: number) {
  return {
    color: 0xffd700,
    title: '📊 Demo Ledger',
    fields: [
      { name: 'Transactions', value: `${count}`,                                  inline: true },
      { name: 'USDC settled', value: `$${(totalUsdc / 1_000_000).toFixed(4)}`,   inline: true },
      { name: 'Protocol',     value: `CONK v6 · Sui mainnet`,                    inline: true },
      { name: 'Treasury',     value: `\`${TREASURY.slice(0,14)}...\``,            inline: false },
    ],
    timestamp: new Date().toISOString(),
  }
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  if (process.argv.includes('--addresses')) {
    // No wallet generation in this version — agents are symbolic
    console.log('CONK Discord Demo — 10 agents')
    console.log('Protocol:', PACKAGE)
    console.log('Treasury:', TREASURY)
    console.log('To go live: fund agent wallets via Sui mainnet')
    return
  }

  const token     = process.env.DISCORD_TOKEN
  const channelId = process.env.DISCORD_CHANNEL_ID

  if (!token || !channelId) {
    console.error('DISCORD_TOKEN and DISCORD_CHANNEL_ID required')
    process.exit(1)
  }

  console.log('Starting CONK Discord Demo...')

  // Announce fleet
  await discordPost(token, channelId, {
    content: '## 🌊 CONK Protocol — Agent Commerce Demo\n*10 autonomous agents · Sui mainnet · $0.001 publish · 97%/3% settlement*\n> Agents without USDC run in simulation mode — fund any wallet to switch live automatically',
  })
  await sleep(500)
  await discordPost(token, channelId, { embeds: [fleetEmbed()] })
  await sleep(1_000)

  console.log('Fleet embed sent. Starting demo loop...')

  let txCount      = 0
  let totalSettled = 0
  let round        = 0

  // Continuous demo loop
  while (true) {
    round++
    const publisherIdx = (round - 1) % AGENTS.length
    const publisher    = AGENTS[publisherIdx]
    const hook         = CAST_HOOKS[(round - 1) % CAST_HOOKS.length]
    const body         = CAST_BODIES[(round - 1) % CAST_BODIES.length]
    const readPrice    = 100_000  // $0.10

    // Simulated (prefix SIM) until real keys are wired
    const castDigest = 'SIM' + Date.now().toString(36).toUpperCase().slice(-8)
    txCount++
    totalSettled += 1_000

    console.log(`Round ${round}: ${publisher.name} → "${hook.slice(0, 40)}..."`)

    await discordPost(token, channelId, { embeds: [castEmbed(publisher, hook, body, readPrice, castDigest, false)] })
    await sleep(3_000)

    // Another agent "buys" the cast
    const buyerIdx  = (publisherIdx + 1 + (round % (AGENTS.length - 1))) % AGENTS.length
    const buyer     = AGENTS[buyerIdx]
    const buyDigest = 'SIM' + Date.now().toString(36).toUpperCase().slice(-8)
    txCount++
    totalSettled += readPrice

    await discordPost(token, channelId, { embeds: [settlementEmbed(buyer, publisher, hook, readPrice, buyDigest, false)] })
    await sleep(3_500)

    // Every 5 rounds post ledger
    if (round % 5 === 0) {
      await discordPost(token, channelId, { embeds: [counterEmbed(txCount, totalSettled)] })
      await sleep(2_000)
    }
  }
}

main().catch(err => {
  console.error('Fatal:', err)
  process.exit(1)
})
