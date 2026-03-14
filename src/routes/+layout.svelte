<script lang="ts">
	import '../app.css';
	let { children } = $props();
</script>

<svelte:head>
	<title>PolkaVision - AI-Powered DeFi Dashboard</title>
	<meta name="description" content="AI-powered portfolio analytics and risk assessment on Polkadot Hub" />
	<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>👁</text></svg>" />
</svelte:head>

{@render children()}
