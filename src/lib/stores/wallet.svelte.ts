import { BrowserProvider, type Eip1193Provider } from 'ethers';
import { POLKADOT_HUB_TESTNET } from '$lib/contracts';

export interface WalletState {
	connected: boolean;
	address: string;
	chainId: string;
	balance: string;
	provider: BrowserProvider | null;
}

const defaultState: WalletState = {
	connected: false, address: '', chainId: '', balance: '0', provider: null
};

let walletState = $state<WalletState>({ ...defaultState });

function getEthereum(): Eip1193Provider | null {
	if (typeof window === 'undefined') return null;
	return (window as unknown as { ethereum?: Eip1193Provider }).ethereum ?? null;
}

export async function connectWallet(): Promise<boolean> {
	const ethereum = getEthereum();
	if (!ethereum) return false;
	try {
		const provider = new BrowserProvider(ethereum);
		const accounts = await provider.send('eth_requestAccounts', []);
		if (accounts.length === 0) return false;
		const network = await provider.getNetwork();
		const balance = await provider.getBalance(accounts[0]);
		walletState.connected = true;
		walletState.address = accounts[0];
		walletState.chainId = network.chainId.toString();
		walletState.balance = (Number(balance) / 1e18).toFixed(4);
		walletState.provider = provider;
		return true;
	} catch (err) {
		console.error('Wallet connection failed:', err);
		return false;
	}
}

export async function switchToPolkadotHub(): Promise<boolean> {
	const ethereum = getEthereum();
	if (!ethereum) return false;
	try {
		await (ethereum as any).request({
			method: 'wallet_switchEthereumChain',
			params: [{ chainId: POLKADOT_HUB_TESTNET.chainId }]
		});
		return true;
	} catch (e: any) {
		if (e.code === 4902) {
			try {
				await (ethereum as any).request({
					method: 'wallet_addEthereumChain', params: [POLKADOT_HUB_TESTNET]
				});
				return true;
			} catch { return false; }
		}
		return false;
	}
}

export function disconnectWallet(): void {
	Object.assign(walletState, defaultState);
	walletState.provider = null;
}

export function getWallet(): WalletState { return walletState; }

export function shortenAddress(addr: string): string {
	if (!addr) return '';
	return addr.slice(0, 6) + '...' + addr.slice(-4);
}
