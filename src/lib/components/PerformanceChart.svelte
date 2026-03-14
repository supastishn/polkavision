<script lang="ts">
	let { data }: { data: { date: string; value: number; risk: number }[] } = $props();
	const W = 600, H = 200, PX = 40, PY = 20;
	const cW = W - PX * 2, cH = H - PY * 2;
	const minV = $derived(Math.min(...data.map(d => d.value)) * 0.95);
	const maxV = $derived(Math.max(...data.map(d => d.value)) * 1.05);
	function toX(i: number) { return PX + (i / (data.length - 1)) * cW; }
	function toY(v: number) { return PY + cH - ((v - minV) / (maxV - minV)) * cH; }
	const linePath = $derived(data.map((d, i) => `${i === 0 ? 'M' : 'L'} ${toX(i)} ${toY(d.value)}`).join(' '));
	const areaPath = $derived(linePath + ` L ${toX(data.length - 1)} ${H - PY} L ${PX} ${H - PY} Z`);
	const yLabels = $derived((() => {
		const step = (maxV - minV) / 4;
		return Array.from({ length: 5 }, (_, i) => ({ y: toY(minV + step * i), label: `$${((minV + step * i) / 1000).toFixed(1)}k` }));
	})());
</script>
<div class="perf">
	<svg viewBox="0 0 {W} {H}" preserveAspectRatio="none" class="svg">
		<defs>
			<linearGradient id="aG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#00d4aa" stop-opacity="0.3"/><stop offset="100%" stop-color="#00d4aa" stop-opacity="0"/></linearGradient>
			<linearGradient id="lG" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#00d4aa"/><stop offset="100%" stop-color="#1e90ff"/></linearGradient>
		</defs>
		{#each yLabels as yl}
			<line x1={PX} y1={yl.y} x2={W-PX} y2={yl.y} stroke="var(--border,#1e293b)" stroke-width="0.5" stroke-dasharray="4 4"/>
			<text x={PX-5} y={yl.y+3} text-anchor="end" class="ax">{yl.label}</text>
		{/each}
		<path d={areaPath} fill="url(#aG)"/>
		<path d={linePath} fill="none" stroke="url(#lG)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="line"/>
		{#each data.slice(-7) as d, i}
			{@const idx = data.length - 7 + i}
			<circle cx={toX(idx)} cy={toY(d.value)} r="3" fill="#00d4aa" opacity="0.8"><title>{d.date}: ${d.value.toLocaleString()}</title></circle>
		{/each}
		{#each [0, Math.floor(data.length / 2), data.length - 1] as idx}
			<text x={toX(idx)} y={H-4} text-anchor="middle" class="ax">{data[idx].date.slice(5)}</text>
		{/each}
	</svg>
</div>
<style>
	.perf { width:100%; overflow:hidden; }
	.svg { width:100%; height:auto; min-height:180px; }
	.line { filter:drop-shadow(0 0 4px rgba(0,212,170,0.4)); }
	.ax { font-family:var(--font-mono, monospace); font-size:9px; fill:var(--text-muted, #4a5568); }
</style>
