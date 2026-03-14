export const REGISTRY_ABI = [
	{
		inputs: [
			{ internalType: "uint256", name: "riskScore", type: "uint256" },
			{ internalType: "uint256", name: "diversityScore", type: "uint256" },
			{ internalType: "string", name: "portfolioHash", type: "string" },
			{ internalType: "string", name: "recommendation", type: "string" }
		],
		name: "storeAnalysis",
		outputs: [],
		stateMutability: "nonpayable",
		type: "function"
	},
	{
		inputs: [
			{ internalType: "uint8", name: "riskTolerance", type: "uint8" },
			{ internalType: "bool", name: "alertsEnabled", type: "bool" },
			{ internalType: "uint256", name: "rebalanceThreshold", type: "uint256" }
		],
		name: "updatePreferences",
		outputs: [],
		stateMutability: "nonpayable",
		type: "function"
	},
	{
		inputs: [{ internalType: "address", name: "user", type: "address" }],
		name: "getLatestAnalysis",
		outputs: [
			{ internalType: "uint256", name: "riskScore", type: "uint256" },
			{ internalType: "uint256", name: "diversityScore", type: "uint256" },
			{ internalType: "uint256", name: "timestamp", type: "uint256" },
			{ internalType: "string", name: "portfolioHash", type: "string" },
			{ internalType: "string", name: "recommendation", type: "string" }
		],
		stateMutability: "view",
		type: "function"
	},
	{
		inputs: [{ internalType: "address", name: "", type: "address" }],
		name: "analysisCount",
		outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
		stateMutability: "view",
		type: "function"
	}
] as const;

export const POLKADOT_HUB_TESTNET = {
	chainId: '0x690',
	chainName: 'Polkadot Hub Testnet',
	rpcUrls: ['https://westend-asset-hub-eth-rpc.polkadot.io'],
	blockExplorerUrls: ['https://assethub-westend.subscan.io'],
	nativeCurrency: { name: 'WND', symbol: 'WND', decimals: 18 }
};

export const REGISTRY_ADDRESS = '0x0000000000000000000000000000000000000000';
