<script lang="ts">
	import type { TokenHolding, RiskAnalysis } from '$lib/utils/analysis';
	import { analyzePortfolio, getMockPortfolio, getMockHistory } from '$lib/utils/analysis';
	import { connectWallet, disconnectWallet, getWallet, shortenAddress, switchToPolkadotHub } from '$lib/stores/wallet.svelte';
	import RiskGauge from '$lib/components/RiskGauge.svelte';
	import AllocationChart from '$lib/components/AllocationChart.svelte';
	import PerformanceChart from '$lib/components/PerformanceChart.svelte';
	import TokenTable from '$lib/components/TokenTable.svelte';
	import BreakdownPanel from '$lib/components/BreakdownPanel.svelte';

	let wallet = $derived(getWallet());
	let demoMode = $state(true);
	let portfolio = $state<TokenHolding[]>(getMockPortfolio());
	let analysis = $derived<RiskAnalysis>(analyzePortfolio(portfolio));
	let history = $state(getMockHistory());
	let connecting = $state(false);
	let activeTab = $state<'overview' | 'analysis' | 'history'>('overview');

	const totalValue = $derived(portfolio.reduce((s, h) => s + h.valueUsd, 0));
	const totalChange = $derived(portfolio.length > 0 ? portfolio.reduce((s, h) => s + h.change24h * (h.valueUsd / totalValue), 0) : 0);

	async function handleConnect() {
		connecting = true;
		const ok = await connectWallet();
		if (ok) { demoMode = false; await switchToPolkadotHub(); }
		connecting = false;
	}

	function handleDisconnect() {
		disconnectWallet();
		demoMode = true;
		portfolio = getMockPortfolio();
	}

	function healthColor(h: string): string {
		const m: Record<string, string> = { excellent:'#2ed573', good:'#00d4aa', moderate:'#ffa502', risky:'#ff4757', critical:'#ff0040' };
		return m[h] || '#8892a4';
	}
</script>

<div class="app">
	<header class="header">
		<div class="header-inner">
			<div class="logo">
				<div class="logo-icon">
					<svg width="32" height="32" viewBox="0 0 32 32" fill="none">
						<circle cx="16" cy="16" r="14" stroke="url(#g1)" stroke-width="2"/>
						<circle cx="16" cy="16" r="8" fill="url(#g1)" opacity="0.2"/>
						<circle cx="16" cy="16" r="4" fill="url(#g1)"/>
						<defs><linearGradient id="g1" x1="0" y1="0" x2="32" y2="32"><stop stop-color="#00d4aa"/><stop offset="1" stop-color="#1e90ff"/></linearGradient></defs>
					</svg>
				</div>
				<div>
					<h1 class="logo-text">PolkaVision</h1>
					<span class="logo-sub">AI-Powered DeFi Analytics</span>
				</div>
			</div>
			<div class="header-right">
				{#if demoMode}<span class="demo-badge">DEMO MODE</span>{/if}
				<div class="net-badge"><span class="net-dot"></span>Polkadot Hub</div>
				{#if wallet.connected}
					<button class="btn btn-outline" onclick={handleDisconnect}>{shortenAddress(wallet.address)}</button>
				{:else}
					<button class="btn btn-primary" onclick={handleConnect} disabled={connecting}>
						{#if connecting}<span class="spinner"></span>{:else}Connect Wallet{/if}
					</button>
				{/if}
			</div>
		</div>
	</header>

	<main class="main">
		<div class="stats-row ani">
			<div class="stat-card">
				<span class="stat-lbl">Total Portfolio Value</span>
				<span class="stat-val">${totalValue.toLocaleString()}</span>
				<span class="stat-chg" class:pos={totalChange >= 0} class:neg={totalChange < 0}>{totalChange >= 0 ? '+' : ''}{totalChange.toFixed(2)}% (24h)</span>
			</div>
			<div class="stat-card">
				<span class="stat-lbl">AI Risk Score</span>
				<span class="stat-val" style="color:{healthColor(analysis.portfolioHealth)}">{analysis.riskScore}</span>
				<span class="stat-chg" style="color:{healthColor(analysis.portfolioHealth)}">{analysis.portfolioHealth.toUpperCase()}</span>
			</div>
			<div class="stat-card">
				<span class="stat-lbl">Diversity Score</span>
				<span class="stat-val accent">{analysis.diversityScore}</span>
				<span class="stat-chg muted">{portfolio.length} assets tracked</span>
			</div>
			<div class="stat-card">
				<span class="stat-lbl">On-chain Analyses</span>
				<span class="stat-val mono">7</span>
				<span class="stat-chg muted">Stored on Polkadot Hub</span>
			</div>
		</div>

		<nav class="tabs ani d1">
			<button class="tab" class:active={activeTab === 'overview'} onclick={() => activeTab = 'overview'}>Overview</button>
			<button class="tab" class:active={activeTab === 'analysis'} onclick={() => activeTab = 'analysis'}>AI Analysis</button>
			<button class="tab" class:active={activeTab === 'history'} onclick={() => activeTab = 'history'}>History</button>
		</nav>

		{#if activeTab === 'overview'}
			<div class="grid2 ani d2">
				<div class="stack">
					<div class="card"><h3 class="card-t">Portfolio Allocation</h3><AllocationChart holdings={portfolio} /></div>
					<div class="card"><h3 class="card-t">30-Day Performance</h3><PerformanceChart data={history} /></div>
				</div>
				<div class="stack">
					<div class="card risk-card">
						<h3 class="card-t">Risk Assessment</h3>
						<RiskGauge score={analysis.riskScore} health={analysis.portfolioHealth} />
						<p class="rec">{analysis.recommendation}</p>
					</div>
					<div class="card"><h3 class="card-t">Holdings</h3><TokenTable holdings={portfolio} /></div>
				</div>
			</div>
		{:else if activeTab === 'analysis'}
			<div class="agrid ani d2">
				<div class="card full"><h3 class="card-t">AI Risk Breakdown</h3><BreakdownPanel {analysis} /></div>
				<div class="card"><h3 class="card-t">Risk Gauge</h3><RiskGauge score={analysis.riskScore} health={analysis.portfolioHealth} /></div>
				<div class="card">
					<h3 class="card-t">Cross-chain Assets (XCM)</h3>
					<div class="xcm">
						{#each [
							{ name:'Polkadot Hub', color:'#e6007a', pct:0.55 },
							{ name:'Moonbeam', color:'#1e90ff', pct:0.18 },
							{ name:'Astar', color:'#00d4aa', pct:0.15 },
							{ name:'Acala', color:'#ffa502', pct:0.12 }
						] as chain}
							<div class="xcm-row">
								<span class="xcm-dot" style="background:{chain.color}"></span>
								<div><span class="xcm-name">{chain.name}</span><span class="xcm-val">${(totalValue * chain.pct).toLocaleString()}</span></div>
							</div>
						{/each}
					</div>
				</div>
			</div>
		{:else}
			<div class="grid2 ani d2">
				<div class="card full"><h3 class="card-t">Portfolio Value (30 days)</h3><PerformanceChart data={history} /></div>
				<div class="card full"><h3 class="card-t">All Holdings</h3><TokenTable holdings={portfolio} expanded /></div>
			</div>
		{/if}

		<div class="onchain ani d3">
			<div class="oc-item"><span class="oc-dot"></span>Smart Contract: PolkaVisionRegistry</div>
			<div class="oc-item mono">Network: Polkadot Hub (EVM)</div>
			<div class="oc-item">Last Analysis: {new Date().toLocaleDateString()}</div>
		</div>
	</main>
</div>

<style>
	.app { min-height:100vh; position:relative; z-index:1; }
	.header { position:sticky; top:0; z-index:100; background:rgba(6,8,13,0.85); backdrop-filter:blur(20px); border-bottom:1px solid var(--border); }
	.header-inner { max-width:1400px; margin:0 auto; padding:0.75rem 1.5rem; display:flex; align-items:center; justify-content:space-between; }
	.logo { display:flex; align-items:center; gap:0.75rem; }
	.logo-icon { display:flex; animation:glow 3s ease-in-out infinite; border-radius:50%; }
	.logo-text { font-size:1.25rem; font-weight:700; letter-spacing:-0.02em; background:var(--gradient-accent); -webkit-background-clip:text; -webkit-text-fill-color:transparent; background-clip:text; line-height:1.2; }
	.logo-sub { font-size:0.65rem; color:var(--text-muted); text-transform:uppercase; letter-spacing:0.1em; }
	.header-right { display:flex; align-items:center; gap:0.75rem; }
	.demo-badge { font-size:0.65rem; padding:0.2rem 0.6rem; background:var(--warning-dim); color:var(--warning); border:1px solid var(--warning); border-radius:999px; font-weight:600; letter-spacing:0.05em; }
	.net-badge { display:flex; align-items:center; gap:0.4rem; font-size:0.75rem; color:var(--text-secondary); padding:0.3rem 0.75rem; background:var(--bg-card); border-radius:999px; border:1px solid var(--border); }
	.net-dot { width:6px; height:6px; border-radius:50%; background:var(--success); animation:pulse 2s ease-in-out infinite; }
	.btn { padding:0.5rem 1.25rem; border-radius:8px; font-size:0.8rem; font-weight:600; transition:all 0.2s; }
	.btn-primary { background:var(--gradient-accent); color:#000; }
	.btn-primary:hover:not(:disabled) { transform:translateY(-1px); box-shadow:var(--shadow-glow); }
	.btn-primary:disabled { opacity:0.6; }
	.btn-outline { background:var(--bg-card); color:var(--accent); border:1px solid var(--accent-dim); }
	.btn-outline:hover { background:var(--accent-dim); }
	.spinner { display:inline-block; width:14px; height:14px; border:2px solid transparent; border-top-color:currentColor; border-radius:50%; animation:spin 0.6s linear infinite; }
	@keyframes spin { to { transform:rotate(360deg); } }
	.main { max-width:1400px; margin:0 auto; padding:1.5rem; display:flex; flex-direction:column; gap:1.25rem; }
	.stats-row { display:grid; grid-template-columns:repeat(4,1fr); gap:1rem; }
	.stat-card { background:var(--gradient-card); border:1px solid var(--border); border-radius:12px; padding:1.25rem; display:flex; flex-direction:column; gap:0.25rem; transition:border-color 0.2s; }
	.stat-card:hover { border-color:var(--accent-dim); }
	.stat-lbl { font-size:0.7rem; color:var(--text-muted); text-transform:uppercase; letter-spacing:0.08em; font-weight:500; }
	.stat-val { font-size:1.75rem; font-weight:700; letter-spacing:-0.02em; line-height:1.2; }
	.stat-chg { font-size:0.75rem; font-weight:500; }
	.pos { color:var(--success); } .neg { color:var(--danger); }
	.accent { color:var(--accent); } .muted { color:var(--text-secondary); } .mono { font-family:var(--font-mono); }
	.tabs { display:flex; gap:0.25rem; background:var(--bg-secondary); border-radius:12px; padding:0.25rem; border:1px solid var(--border); width:fit-content; }
	.tab { display:flex; align-items:center; gap:0.4rem; padding:0.5rem 1rem; border-radius:8px; font-size:0.8rem; font-weight:500; color:var(--text-secondary); background:transparent; transition:all 0.2s; }
	.tab:hover { color:var(--text-primary); background:var(--bg-card); }
	.tab.active { color:var(--accent); background:var(--bg-card); box-shadow:var(--shadow-sm); }
	.grid2 { display:grid; grid-template-columns:1fr 1fr; gap:1.25rem; }
	.agrid { display:grid; grid-template-columns:1fr 1fr; gap:1.25rem; }
	.full { grid-column:1/-1; }
	.stack { display:flex; flex-direction:column; gap:1.25rem; }
	.card { background:var(--gradient-card); border:1px solid var(--border); border-radius:16px; padding:1.5rem; transition:border-color 0.3s; }
	.card:hover { border-color:var(--border-subtle); }
	.card-t { font-size:0.8rem; color:var(--text-muted); text-transform:uppercase; letter-spacing:0.08em; font-weight:600; margin-bottom:1rem; padding-bottom:0.75rem; border-bottom:1px solid var(--border); }
	.risk-card { border-color:var(--accent-dim); }
	.rec { margin-top:1rem; padding:1rem; background:var(--accent-dim); border-radius:8px; font-size:0.85rem; line-height:1.5; border-left:3px solid var(--accent); }
	.xcm { display:flex; flex-direction:column; gap:1rem; }
	.xcm-row { display:flex; align-items:center; gap:0.75rem; padding:0.75rem; background:var(--bg-secondary); border-radius:8px; border:1px solid var(--border); }
	.xcm-dot { width:10px; height:10px; border-radius:50%; flex-shrink:0; }
	.xcm-name { display:block; font-size:0.85rem; font-weight:600; }
	.xcm-val { display:block; font-size:0.75rem; color:var(--text-secondary); font-family:var(--font-mono); }
	.onchain { display:flex; align-items:center; justify-content:center; gap:2rem; padding:0.75rem; background:var(--bg-secondary); border:1px solid var(--border); border-radius:12px; font-size:0.7rem; color:var(--text-muted); }
	.oc-item { display:flex; align-items:center; gap:0.4rem; }
	.oc-dot { width:5px; height:5px; border-radius:50%; background:var(--success); box-shadow:0 0 6px var(--success); }
	.ani { animation:fadeIn 0.5s ease-out both; }
	.d1 { animation-delay:0.1s; } .d2 { animation-delay:0.2s; } .d3 { animation-delay:0.3s; }
	@media (max-width:900px) { .stats-row { grid-template-columns:repeat(2,1fr); } .grid2,.agrid { grid-template-columns:1fr; } .logo-sub { display:none; } }
	@media (max-width:500px) { .stats-row { grid-template-columns:1fr; } .tabs { width:100%; } .tab { flex:1; justify-content:center; } }
</style>
