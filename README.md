# Mini Crypto Exchange Demo (development / testnet only)

⚠️ IMPORTANT: This repository is a **demo** for learning and testing on public testnets **only**.
Do NOT use in production. There is **no KYC**, **no proper custody**, and **no security hardening**.

## What it includes
- Node.js + Express backend (`server.js`) with endpoints:
  - `/api/register` - create demo user
  - `/api/deposit-address` - returns demo deposit address (hot wallet) for testnet
  - `/api/withdraw` - broadcast ETH tx from hot wallet (testnet)
  - `/api/invest` - simulated investment stored in DB
  - `/api/p2p/create` & `/api/p2p/list` - simple P2P offer create/list
- Simple web UI at `/` to call the endpoints.
- SQLite database `db.sqlite` will be created in project root.

## Setup (local)
1. Install Node.js (v18+ recommended).
2. Copy `.env.example` to `.env` and set `RPC_URL` (Alchemy/Infura testnet) and `HOT_WALLET_PRIVATE_KEY` (testnet key).
3. Install deps:
   ```
   npm install
   ```
4. Start server:
   ```
   npm start
   ```
5. Open `http://localhost:4000` and use the demo UI.

## Security & Production notes (you must do these before going live)
- Do NOT use a single hot wallet or store user funds insecurely.
- Implement KYC/AML, licensing, legal counsel, bank integrations, audited custody.
- Add rate limiting, authentication, input validation, CSRF protections, logging and monitoring.
- Have code audited and run pen-tests.

## Next steps I can do for you
- Prepare a production-ready architecture checklist (KYC providers, custody vendors).
- Convert this demo to a Docker Compose stack.
- Create a GitHub repo and push these files for you.

