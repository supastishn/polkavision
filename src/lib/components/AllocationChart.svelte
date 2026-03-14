<script lang="ts">
	import type { TokenHolding } from '$lib/utils/analysis';
	let { holdings }: { holdings: TokenHolding[] } = $props();
	const total = $derived(holdings.reduce((s, h) => s + h.valueUsd, 0));
	const colors = ['#00d4aa','#1e90ff','#e6007a','#ffa502','#2ed573','#ff4757','#9b59b6','#f1c40f','#e74c3c','#1abc9c'];
	const segments = $derived((() => {
		let acc = 0;
		return holdings.filter(h => h.valueUsd > 0).sort((a, b) => b.valueUsd - a.valueUsd).map((h, i) => {
			const pct = (h.valueUsd / total) * 100;
			const start = acc; acc += pct;
			return { ...h, pct, start, color: colors[i % colors.length] };
		});
	})());
	function polarTo(cx: number, cy: number, r: number, angle: number) {
		const rad = ((angle - 90) * Math.PI) / 180;
		return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
	}
	function arc(cx: number, cy: number, r: number, s: number, e: number) {
		const start = polarTo(cx, cy, r, e), end = polarTo(cx, cy, r, s);
		const large = e - s > 180 ? 1 : 0;
		return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${large} 0 ${end.x} ${end.y} Z`;
	}
</script>
<div class="alloc">
	<svg viewBox="0 0 200 200" class="pie">
		{#each segments as seg, i}
			<path d={arc(100, 100, 85, seg.start * 3.6, (seg.start + seg.pct) * 3.6)} fill={seg.color} opacity="0.85" class="seg">
				<title>{seg.symbol}: ${seg.valueUsd.toLocaleString()} ({seg.pct.toFixed(1)}%)</title>
			</path>
		{/each}
		<circle cx="100" cy="100" r="50" fill="var(--bg-card, #111720)"/>
		<text x="100" y="95" text-anchor="middle" class="cv">${(total/1000).toFixed(1)}k</text>
		<text x="100" y="112" text-anchor="middle" class="cl">Total</text>
	</svg>
	<div class="legend">
		{#each segments.slice(0, 6) as seg}
			<div class="li"><span class="dot" style="background:{seg.color}"></span><span class="sym">{seg.symbol}</span><span class="pct">{seg.pct.toFixed(1)}%</span></div>
		{/each}
		{#if segments.length > 6}<div class="li muted">+{segments.length - 6} more</div>{/if}
	</div>
</div>
<style>
	.alloc { display:flex; align-items:center; gap:1.5rem; }
	.pie { width:180px; height:180px; flex-shrink:0; }
	.seg { transition:opacity 0.2s; cursor:pointer; } .seg:hover { opacity:1!important; filter:brightness(1.2); }
	.cv { font-size:18px; font-weight:700; fill:var(--text-primary, #e8ecf4); }
	.cl { font-size:10px; fill:var(--text-secondary, #8892a4); text-transform:uppercase; letter-spacing:0.1em; }
	.legend { display:flex; flex-direction:column; gap:0.4rem; flex:1; }
	.li { display:flex; align-items:center; gap:0.5rem; font-size:0.8rem; }
	.dot { width:8px; height:8px; border-radius:2px; flex-shrink:0; }
	.sym { font-weight:600; min-width:40px; }
	.pct { color:var(--text-secondary, #8892a4); font-family:var(--font-mono, monospace); font-size:0.75rem; }
	.muted { color:var(--text-muted, #4a5568); }
</style>
