<script lang="ts">
	import type { RiskAnalysis } from '$lib/utils/analysis';
	let { analysis }: { analysis: RiskAnalysis } = $props();
	function barColor(s: number): string {
		if (s <= 30) return '#2ed573';
		if (s <= 60) return '#ffa502';
		return '#ff4757';
	}
</script>
<div class="bp">
	<div class="scores">
		{#each analysis.breakdown as item, i}
			<div class="brow" style="animation-delay:{i*0.1}s">
				<div class="rh"><span class="fn">{item.factor}</span><span class="fs mono" style="color:{barColor(item.score)}">{item.score}</span></div>
				<div class="track"><div class="fill" style="width:{item.score}%;background:{barColor(item.score)}"></div></div>
				<div class="fd">{item.detail}</div>
				<div class="fw">Weight: {(item.weight*100).toFixed(0)}%</div>
			</div>
		{/each}
	</div>
	<div class="sg">
		<div class="si"><span class="sl">Overall Risk</span><span class="sv" style="color:{barColor(analysis.riskScore)}">{analysis.riskScore}/100</span></div>
		<div class="si"><span class="sl">Diversity</span><span class="sv" style="color:#00d4aa">{analysis.diversityScore}/100</span></div>
		<div class="si"><span class="sl">Concentration</span><span class="sv" style="color:{barColor(analysis.concentrationRisk)}">{analysis.concentrationRisk}/100</span></div>
		<div class="si"><span class="sl">Volatility</span><span class="sv" style="color:{barColor(analysis.volatilityRisk)}">{analysis.volatilityRisk}/100</span></div>
	</div>
	<div class="rec">
		<div class="rech">
			<svg width="16" height="16" viewBox="0 0 16 16" fill="#00d4aa"><circle cx="8" cy="8" r="7" fill="none" stroke="#00d4aa" stroke-width="1.5"/><path d="M8 4v5M8 11v1" stroke="#00d4aa" stroke-width="1.5" stroke-linecap="round"/></svg>
			AI Recommendation
		</div>
		<p>{analysis.recommendation}</p>
	</div>
</div>
<style>
	.bp { display:flex; flex-direction:column; gap:1.5rem; }
	.scores { display:flex; flex-direction:column; gap:1.25rem; }
	.brow { animation:fadeIn 0.4s ease-out both; }
	.rh { display:flex; justify-content:space-between; margin-bottom:0.4rem; }
	.fn { font-weight:600; font-size:0.9rem; }
	.fs { font-size:1rem; font-weight:700; }
	.mono { font-family:var(--font-mono, monospace); }
	.track { width:100%; height:6px; background:var(--border,#1e293b); border-radius:3px; overflow:hidden; }
	.fill { height:100%; border-radius:3px; transition:width 1s ease-out; }
	.fd { font-size:0.75rem; color:var(--text-secondary,#8892a4); margin-top:0.3rem; }
	.fw { font-size:0.65rem; color:var(--text-muted,#4a5568); font-family:var(--font-mono, monospace); }
	.sg { display:grid; grid-template-columns:repeat(4,1fr); gap:0.75rem; }
	.si { background:var(--bg-secondary,#0c1017); border:1px solid var(--border,#1e293b); border-radius:8px; padding:0.75rem; text-align:center; }
	.sl { display:block; font-size:0.65rem; color:var(--text-muted,#4a5568); text-transform:uppercase; letter-spacing:0.05em; margin-bottom:0.3rem; }
	.sv { font-size:1.1rem; font-weight:700; font-family:var(--font-mono, monospace); }
	.rec { padding:1rem; background:rgba(0,212,170,0.1); border:1px solid #00d4aa; border-radius:12px; }
	.rech { display:flex; align-items:center; gap:0.5rem; font-size:0.8rem; font-weight:600; color:#00d4aa; margin-bottom:0.5rem; }
	.rec p { font-size:0.85rem; line-height:1.6; }
	@media (max-width:600px) { .sg { grid-template-columns:repeat(2,1fr); } }
</style>
