<script lang="ts">
	let { score, health }: { score: number; health: string } = $props();
	const radius = 70;
	const circumference = Math.PI * radius;
	const strokeOffset = $derived(circumference - (score / 100) * circumference);
	function getColor(s: number): string {
		if (s <= 20) return '#2ed573';
		if (s <= 40) return '#00d4aa';
		if (s <= 60) return '#ffa502';
		if (s <= 80) return '#ff4757';
		return '#ff0040';
	}
	const color = $derived(getColor(score));
</script>
<div class="gauge">
	<svg viewBox="0 0 160 100" class="gauge-svg">
		<path d="M 10 90 A 70 70 0 0 1 150 90" fill="none" stroke="var(--border, #1e293b)" stroke-width="10" stroke-linecap="round"/>
		<path d="M 10 90 A 70 70 0 0 1 150 90" fill="none" stroke={color} stroke-width="10" stroke-linecap="round" stroke-dasharray={circumference} stroke-dashoffset={strokeOffset} class="arc"/>
		<text x="80" y="72" text-anchor="middle" class="score" fill={color}>{score}</text>
		<text x="80" y="88" text-anchor="middle" class="label" fill="#8892a4">{health}</text>
	</svg>
	<div class="labels"><span class="safe">Safe</span><span class="crit">Critical</span></div>
</div>
<style>
	.gauge { display:flex; flex-direction:column; align-items:center; padding:0.5rem 0; }
	.gauge-svg { width:100%; max-width:280px; }
	.arc { transition: stroke-dashoffset 1s ease-out, stroke 0.5s ease; }
	.score { font-family:var(--font-body, sans-serif); font-size:28px; font-weight:700; }
	.label { font-family:var(--font-body, sans-serif); font-size:10px; font-weight:600; text-transform:uppercase; letter-spacing:0.1em; }
	.labels { display:flex; justify-content:space-between; width:100%; max-width:260px; margin-top:-0.25rem; }
	.labels span { font-size:0.65rem; text-transform:uppercase; letter-spacing:0.05em; font-weight:500; }
	.safe { color:#2ed573; } .crit { color:#ff4757; }
</style>
