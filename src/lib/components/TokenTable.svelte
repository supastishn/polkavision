<script lang="ts">
	import type { TokenHolding } from '$lib/utils/analysis';
	let { holdings, expanded = false }: { holdings: TokenHolding[]; expanded?: boolean } = $props();
	const sorted = $derived([...holdings].sort((a, b) => b.valueUsd - a.valueUsd));
	const displayList = $derived(expanded ? sorted : sorted.slice(0, 6));
	function badge(cat: string): { bg: string; fg: string } {
		const m: Record<string, { bg: string; fg: string }> = {
			native: { bg:'#e6007a22', fg:'#e6007a' }, defi: { bg:'#1e90ff22', fg:'#1e90ff' },
			stablecoin: { bg:'#2ed57322', fg:'#2ed573' }, governance: { bg:'#9b59b622', fg:'#9b59b6' },
			meme: { bg:'#ffa50222', fg:'#ffa502' }, bridge: { bg:'#f1c40f22', fg:'#f1c40f' }
		};
		return m[cat] || { bg:'#4a556822', fg:'#4a5568' };
	}
</script>
<div class="tt">
	<div class="hdr"><span class="c-tok">Token</span><span class="c-bal">Balance</span><span class="c-val">Value</span><span class="c-chg">24h</span><span class="c-cat">Category</span></div>
	{#each displayList as t, i}
		{@const b = badge(t.category)}
		<div class="row" style="animation-delay:{i*0.04}s">
			<div class="c-tok">
				<div class="icon" style="background:{b.bg};color:{b.fg}">{t.symbol.slice(0,2)}</div>
				<div><span class="sym">{t.symbol}</span><span class="nm">{t.name}</span></div>
			</div>
			<span class="c-bal mono">{t.balance.toLocaleString()}</span>
			<span class="c-val mono">${t.valueUsd.toLocaleString()}</span>
			<span class="c-chg" class:pos={t.change24h >= 0} class:neg={t.change24h < 0}>{t.change24h >= 0 ? '+' : ''}{t.change24h.toFixed(1)}%</span>
			<span class="c-cat"><span class="cb" style="background:{b.bg};color:{b.fg}">{t.category}</span></span>
		</div>
	{/each}
	{#if !expanded && holdings.length > 6}<div class="more">+{holdings.length - 6} more assets</div>{/if}
</div>
<style>
	.tt { width:100%; }
	.hdr { display:grid; grid-template-columns:2fr 1fr 1fr 0.75fr 1fr; gap:0.5rem; padding:0.5rem 0; font-size:0.65rem; color:var(--text-muted,#4a5568); text-transform:uppercase; letter-spacing:0.08em; font-weight:600; border-bottom:1px solid var(--border,#1e293b); }
	.row { display:grid; grid-template-columns:2fr 1fr 1fr 0.75fr 1fr; gap:0.5rem; padding:0.6rem 0; align-items:center; font-size:0.8rem; border-bottom:1px solid var(--border-subtle,#151c28); animation:fadeIn 0.3s ease-out both; transition:background 0.2s; }
	.row:hover { background:var(--bg-card-hover,#161d2a); border-radius:8px; }
	.c-tok { display:flex; align-items:center; gap:0.5rem; }
	.icon { width:32px; height:32px; border-radius:8px; display:flex; align-items:center; justify-content:center; font-size:0.65rem; font-weight:700; flex-shrink:0; }
	.sym { display:block; font-weight:600; font-size:0.85rem; }
	.nm { display:block; font-size:0.7rem; color:var(--text-muted,#4a5568); }
	.mono { font-family:var(--font-mono, monospace); }
	.pos { color:#2ed573; } .neg { color:#ff4757; }
	.cb { font-size:0.65rem; padding:0.15rem 0.5rem; border-radius:999px; font-weight:500; text-transform:capitalize; }
	.more { text-align:center; padding:0.75rem; font-size:0.75rem; color:var(--text-muted,#4a5568); }
	@media (max-width:600px) { .hdr,.row { grid-template-columns:2fr 1fr 1fr 0.75fr; } .c-cat { display:none; } }
</style>
