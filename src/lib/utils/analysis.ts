export interface TokenHolding {
	symbol: string;
	name: string;
	balance: number;
	valueUsd: number;
	change24h: number;
	volatility: number;
	category: 'native' | 'defi' | 'stablecoin' | 'governance' | 'meme' | 'bridge';
}

export interface RiskAnalysis {
	riskScore: number;
	diversityScore: number;
	concentrationRisk: number;
	volatilityRisk: number;
	categoryBalance: number;
	recommendation: string;
	breakdown: RiskBreakdown[];
	portfolioHealth: 'excellent' | 'good' | 'moderate' | 'risky' | 'critical';
}

export interface RiskBreakdown {
	factor: string;
	score: number;
	weight: number;
	detail: string;
}

function calcConcentration(holdings: TokenHolding[]): number {
	const total = holdings.reduce((s, h) => s + h.valueUsd, 0);
	if (total === 0) return 100;
	const shares = holdings.map(h => (h.valueUsd / total) * 100);
	const hhi = shares.reduce((s, share) => s + share * share, 0);
	const minHHI = 10000 / Math.max(holdings.length, 1);
	return Math.min(100, Math.max(0, ((hhi - minHHI) / (10000 - minHHI)) * 100));
}

function calcVolatility(holdings: TokenHolding[]): number {
	const total = holdings.reduce((s, h) => s + h.valueUsd, 0);
	if (total === 0) return 50;
	return Math.min(100, holdings.reduce((s, h) => s + (h.valueUsd / total) * h.volatility, 0) * 100);
}

function calcCategoryBalance(holdings: TokenHolding[]): number {
	const categories = new Set(holdings.map(h => h.category));
	const total = holdings.reduce((s, h) => s + h.valueUsd, 0);
	if (total === 0) return 0;
	const catWeights: Record<string, number> = {};
	for (const h of holdings) catWeights[h.category] = (catWeights[h.category] || 0) + h.valueUsd / total;
	const stableWeight = catWeights['stablecoin'] || 0;
	let penalty = 0;
	if (stableWeight > 0.7) penalty += 20;
	if (stableWeight === 0 && total > 1000) penalty += 15;
	return Math.max(0, Math.min(100, (categories.size / 5) * 100) - penalty);
}

function calcMomentumRisk(holdings: TokenHolding[]): number {
	const total = holdings.reduce((s, h) => s + h.valueUsd, 0);
	if (total === 0) return 50;
	return Math.min(100, holdings.reduce((s, h) => s + (h.valueUsd / total) * Math.abs(h.change24h), 0) * 5);
}

function generateRec(riskScore: number, concRisk: number, volRisk: number, catBal: number): string {
	const tips: string[] = [];
	if (concRisk > 60) tips.push('High concentration detected. Diversify across more assets to reduce single-point-of-failure risk.');
	if (volRisk > 70) tips.push('Portfolio volatility is elevated. Adding stablecoins could reduce drawdown risk.');
	if (catBal < 30) tips.push('Asset categories imbalanced. Mix native tokens, DeFi, and stablecoins for better risk-adjusted returns.');
	if (riskScore < 20) tips.push('Very conservative portfolio. Consider allocating to higher-growth assets.');
	if (tips.length === 0) tips.push('Portfolio shows balanced risk characteristics. Continue monitoring and rebalance quarterly.');
	return tips.join(' ');
}

function getHealth(score: number): RiskAnalysis['portfolioHealth'] {
	if (score <= 20) return 'excellent';
	if (score <= 40) return 'good';
	if (score <= 60) return 'moderate';
	if (score <= 80) return 'risky';
	return 'critical';
}

export function analyzePortfolio(holdings: TokenHolding[]): RiskAnalysis {
	if (holdings.length === 0) {
		return { riskScore: 0, diversityScore: 0, concentrationRisk: 0, volatilityRisk: 0, categoryBalance: 0, recommendation: 'Connect your wallet to begin AI analysis.', breakdown: [], portfolioHealth: 'moderate' };
	}
	const concRisk = calcConcentration(holdings);
	const volRisk = calcVolatility(holdings);
	const catBal = calcCategoryBalance(holdings);
	const momRisk = calcMomentumRisk(holdings);
	const w = { conc: 0.35, vol: 0.30, mom: 0.20, cat: 0.15 };
	const riskScore = Math.round(Math.max(0, Math.min(100, concRisk * w.conc + volRisk * w.vol + momRisk * w.mom + (100 - catBal) * w.cat)));
	const diversityScore = Math.round(Math.max(0, Math.min(100, 100 - concRisk * 0.6 - (100 - catBal) * 0.4)));
	const breakdown: RiskBreakdown[] = [
		{ factor: 'Concentration', score: Math.round(concRisk), weight: w.conc, detail: 'HHI-based portfolio concentration index' },
		{ factor: 'Volatility', score: Math.round(volRisk), weight: w.vol, detail: 'Weighted portfolio volatility' },
		{ factor: 'Momentum', score: Math.round(momRisk), weight: w.mom, detail: '24h price movement impact' },
		{ factor: 'Category Balance', score: Math.round(100 - catBal), weight: w.cat, detail: 'Asset type distribution' }
	];
	return { riskScore, diversityScore, concentrationRisk: Math.round(concRisk), volatilityRisk: Math.round(volRisk), categoryBalance: Math.round(catBal), recommendation: generateRec(riskScore, concRisk, volRisk, catBal), breakdown, portfolioHealth: getHealth(riskScore) };
}

export function getMockPortfolio(): TokenHolding[] {
	return [
		{ symbol: 'DOT', name: 'Polkadot', balance: 1250, valueUsd: 8750, change24h: 3.2, volatility: 0.45, category: 'native' },
		{ symbol: 'GLMR', name: 'Moonbeam', balance: 5000, valueUsd: 1500, change24h: -1.8, volatility: 0.55, category: 'native' },
		{ symbol: 'ASTR', name: 'Astar', balance: 15000, valueUsd: 1200, change24h: 5.1, volatility: 0.60, category: 'native' },
		{ symbol: 'ACA', name: 'Acala', balance: 8000, valueUsd: 960, change24h: -0.5, volatility: 0.50, category: 'defi' },
		{ symbol: 'USDT', name: 'Tether', balance: 3000, valueUsd: 3000, change24h: 0.01, volatility: 0.01, category: 'stablecoin' },
		{ symbol: 'USDC', name: 'USD Coin', balance: 2000, valueUsd: 2000, change24h: 0.0, volatility: 0.01, category: 'stablecoin' },
		{ symbol: 'HDX', name: 'HydraDX', balance: 20000, valueUsd: 800, change24h: 8.3, volatility: 0.70, category: 'defi' },
		{ symbol: 'PHA', name: 'Phala', balance: 6000, valueUsd: 720, change24h: -2.1, volatility: 0.65, category: 'defi' },
		{ symbol: 'BNC', name: 'Bifrost', balance: 3000, valueUsd: 450, change24h: 1.2, volatility: 0.55, category: 'governance' },
		{ symbol: 'RING', name: 'Darwinia', balance: 50000, valueUsd: 350, change24h: -4.2, volatility: 0.75, category: 'bridge' }
	];
}

export function getMockHistory(): { date: string; value: number; risk: number }[] {
	const data = [];
	let value = 18000, risk = 42;
	const now = Date.now();
	for (let i = 30; i >= 0; i--) {
		const date = new Date(now - i * 86400000);
		value += (Math.random() - 0.45) * 800;
		value = Math.max(12000, Math.min(25000, value));
		risk += (Math.random() - 0.5) * 8;
		risk = Math.max(15, Math.min(75, risk));
		data.push({ date: date.toISOString().split('T')[0], value: Math.round(value), risk: Math.round(risk) });
	}
	return data;
}
