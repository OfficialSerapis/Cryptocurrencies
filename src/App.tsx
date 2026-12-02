import { useState } from 'react';
import { BrowserProvider, Contract, formatUnits, parseUnits } from 'ethers';

const SELENIUM = '0x67708Af82F1E0F710E88E97B3d133726eeff127f';
const ELECTRUM = '0x08981bDcD014072197c4658A649E9A0C17bfc5b2';
const PROCESSOR = '0xb377CA5349f3595266AAEf984BbDdF6c8f50067c';

const ERC20_ABI = [
  'function symbol() view returns (string)',
  'function balanceOf(address) view returns (uint256)',
  'function allowance(address owner,address spender) view returns (uint256)',
  'function approve(address spender,uint256 amount) returns (bool)',
];

const PROCESSOR_ABI = [
  'function makePayment(uint256 selAmount,uint256 elcAmount)',
  'function buyProduct(uint256 productId,uint256 selAmount,uint256 elcAmount)',
  'function nextProductId() view returns (uint256)',
  'function products(uint256) view returns (string name,uint256 seleniumPrice,uint256 electrumPrice,uint256 stock,bool active)',
];

declare global {
  interface Window { ethereum?: any }
}

export default function App() {
  const [address, setAddress] = useState('');
  const [chainId, setChainId] = useState('');
  const [selBalance, setSelBalance] = useState('—');
  const [elcBalance, setElcBalance] = useState('—');
  const [selAmount, setSelAmount] = useState('100');
  const [elcAmount, setElcAmount] = useState('80');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  async function refresh(provider: BrowserProvider, wallet: string) {
    const selenium = new Contract(SELENIUM, ERC20_ABI, provider);
    const electrum = new Contract(ELECTRUM, ERC20_ABI, provider);
    const network = await provider.getNetwork();
    setChainId(network.chainId.toString());
    setAddress(wallet);
    setSelBalance(formatUnits(await selenium.balanceOf(wallet), 18));
    setElcBalance(formatUnits(await electrum.balanceOf(wallet), 18));
  }

  async function connect() {
    if (!window.ethereum) throw new Error('MetaMask or another injected wallet is required');
    const provider = new BrowserProvider(window.ethereum);
    const accounts = await provider.send('eth_requestAccounts', []);
    await refresh(provider, accounts[0]);
  }

  async function approveAndSpend(mode: 'payment' | 'purchase') {
    if (!window.ethereum) throw new Error('Wallet not available');
    setBusy(true);
    setStatus('Waiting for wallet approval…');
    try {
      const provider = new BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const network = await provider.getNetwork();
      if (network.chainId !== 11155111n) throw new Error('Switch MetaMask to Sepolia testnet');

      const sel = new Contract(SELENIUM, ERC20_ABI, signer);
      const elc = new Contract(ELECTRUM, ERC20_ABI, signer);
      const processor = new Contract(PROCESSOR, PROCESSOR_ABI, signer);
      const selUnits = parseUnits(selAmount || '0', 18);
      const elcUnits = parseUnits(elcAmount || '0', 18);

      if (selUnits > 0n) {
        const allowance = await sel.allowance(await signer.getAddress(), PROCESSOR);
        if (allowance < selUnits) await (await sel.approve(PROCESSOR, selUnits)).wait();
      }
      if (elcUnits > 0n) {
        const allowance = await elc.allowance(await signer.getAddress(), PROCESSOR);
        if (allowance < elcUnits) await (await elc.approve(PROCESSOR, elcUnits)).wait();
      }

      const tx = mode === 'purchase'
        ? await processor.buyProduct(1n, selUnits, elcUnits)
        : await processor.makePayment(selUnits, elcUnits);
      await tx.wait();
      await refresh(provider, await signer.getAddress());
      setStatus(`${mode === 'purchase' ? 'Purchase' : 'Payment'} confirmed: ${tx.hash}`);
    } catch (error: any) {
      setStatus(error?.reason || error?.shortMessage || error?.message || 'Transaction failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="shell">
      <header><p className="eyebrow">SEPOLIA TESTNET</p><h1>Cryptocurrency Wallet</h1></header>
      <section className="grid">
        <article className="card"><h2>Wallet</h2><button onClick={() => connect().catch(e => setStatus(e.message))}>Connect Wallet</button>
          <dl><dt>Address</dt><dd>{address || 'Not connected'}</dd><dt>Chain ID</dt><dd>{chainId || '—'}</dd></dl>
        </article>
        <article className="card"><h2>Balances</h2><div className="balance"><span>SELC</span><strong>{selBalance}</strong></div><div className="balance"><span>ELC</span><strong>{elcBalance}</strong></div></article>
      </section>
      <section className="card action"><h2>Pay or buy the demo product</h2>
        <label>Selenium amount<input type="number" min="0" value={selAmount} onChange={e => setSelAmount(e.target.value)} /></label>
        <label>Electrum amount<input type="number" min="0" value={elcAmount} onChange={e => setElcAmount(e.target.value)} /></label>
        <div className="actions"><button disabled={busy} onClick={() => approveAndSpend('payment')}>Make payment</button><button disabled={busy} onClick={() => approveAndSpend('purchase')}>Buy product</button></div>
        {status && <p className="status" role="status">{status}</p>}
      </section>
      <section className="addresses"><span>Selenium: {SELENIUM}</span><span>Electrum: {ELECTRUM}</span><span>Processor: {PROCESSOR}</span></section>
    </main>
  );
}
