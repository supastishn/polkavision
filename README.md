# PolkaVision - AI-Powered DeFi Dashboard on Polkadot

> Built for the Polkadot Solidity Hackathon 2026 | Track: EVM Smart Contract (AI-powered dapps)

## Overview

PolkaVision is an AI-powered DeFi portfolio analytics dashboard built on Polkadot Hub. It combines on-chain smart contract transparency with algorithmic risk analysis to help users understand and optimize their cross-chain DeFi portfolios.

**Live Demo:** [riven-polkavision.surge.sh](https://riven-polkavision.surge.sh)

## Features

- **Wallet Connection**: MetaMask integration with automatic Polkadot Hub network switching
- **AI Risk Analysis**: Algorithmic portfolio scoring using HHI concentration index, weighted volatility, momentum analysis, and category balance
- **On-chain Transparency**: PolkaVisionRegistry smart contract stores analysis results on Polkadot Hub for verifiable, tamper-proof analytics history
- **Cross-chain Portfolio View**: Displays assets across Polkadot ecosystem parachains via XCM
- **Interactive Charts**: SVG-based portfolio allocation donut chart, 30-day performance line chart, and risk gauge
- **Demo Mode**: Full functionality without wallet connection using realistic mock data

## Tech Stack

- **Frontend**: SvelteKit 5 (Svelte 5 runes), TypeScript
- **Smart Contract**: Solidity ^0.8.20 (EVM-compatible for Polkadot Hub)
- **Wallet**: ethers.js v6 for MetaMask integration
- **Charts**: Custom SVG components (no external chart library)
- **Deployment**: Surge.sh (static adapter)

## Smart Contract

`PolkaVisionRegistry.sol` - deployed on Polkadot Hub (Westend Asset Hub EVM testnet)

Key functions:
- `storeAnalysis()` - Store AI analysis results on-chain
- `updatePreferences()` - Save user portfolio preferences
- `getLatestAnalysis()` - Retrieve most recent analysis
- `getAnalysisHistory()` - Paginated analysis history

## AI Analysis Engine

The risk analysis engine uses four weighted factors:

| Factor | Weight | Method |
|---|---|---|
| Concentration | 35% | Herfindahl-Hirschman Index (HHI) |
| Volatility | 30% | Value-weighted portfolio volatility |
| Momentum | 20% | 24h absolute price movement |
| Category Balance | 15% | Asset type distribution scoring |

Scores are combined into a 0-100 risk score with health classifications: Excellent, Good, Moderate, Risky, Critical.

## Getting Started

```bash
# Install
npm install

# Dev
npm run dev

# Build
npm run build
```

## Project Structure

```
src/
  lib/
    components/     # SVG charts, risk gauge, token table
    contracts/      # ABI and network config
    stores/         # Wallet state management (Svelte 5 runes)
    utils/          # AI analysis engine
  routes/           # SvelteKit pages
contracts/          # Solidity smart contract source
```

## License

MIT
