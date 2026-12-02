# Cryptocurrency Dashboard Deployment

## Current scope

The project is currently deployed on Ethereum Sepolia testnet. GitHub Pages or Render should publish only the React/Vite frontend. GitHub Pages or Render must never receive deployment private keys.

## Sepolia contract addresses

- SeleniumCoin: `0x67708Af82F1E0F710E88E97B3d133726eeff127f`
- ElectrumCoin: `0x08981bDcD014072197c4658A649E9A0C17bfc5b2`
- PaymentProcessor: `0xb377CA5349f3595266AAEf984BbDdF6c8f50067c`
- Configured owner: `0x794D888C156635eFE3359569E469233B2c8723e3`

## GitHub Pages

1. In repository Settings, open Pages.
2. Set Source to GitHub Actions.
3. Push to `main` or manually run Deploy dashboard to GitHub Pages.
4. The published URL is `https://officialserapis.github.io/Cryptocurrencies/`.

The workflow builds `dist` and uploads it with `actions/upload-pages-artifact`.

## Render

This repository includes `render.yaml` for a static-site deployment.

1. Sign in to Render.
2. Choose New, then Blueprint.
3. Connect the GitHub repository `OfficialSerapis/Cryptocurrencies`.
4. Render detects `render.yaml`.
5. Create the service.
6. Render runs `npm ci --legacy-peer-deps && npm run build`.
7. Render publishes `dist`.

Do not add `PRIVATE_KEY`, seed phrases, or other secrets to Render environment variables for this frontend service.

## Local commands

- Install: `npm ci --legacy-peer-deps`
- Test contracts: `npx hardhat test`
- Build frontend: `npm run build`
- Preview frontend: `npm run preview`

## Wallet use

1. Install MetaMask.
2. Add Sepolia testnet.
3. Fund the connected wallet with Sepolia test ETH.
4. Open the deployed dashboard.
5. Click Connect Wallet.
6. Approve one or both token spending allowances.
7. Use Make payment or Buy product.

## Mainnet preparation blockers

- Rotate every private key previously shared or committed.
- Replace test addresses in `src/App.tsx` after verified mainnet deployment.
- Complete independent smart-contract audit and public testing.
- Add multisignature or hardware-wallet ownership.
- Resolve legal, tax, AML, sanctions, consumer, securities, and regulatory requirements.
- Deploy a backend and inventory ledger if real products or real payments are involved.
- Use real mainnet RPC and native currency only after controlled rehearsal.

## Security boundary

The dashboard only asks the browser wallet to sign user-authorized actions. Contract deployment and ownership changes remain server-side/operator actions and must use a secret outside the frontend repository.
