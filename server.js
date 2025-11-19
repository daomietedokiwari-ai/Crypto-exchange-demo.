// server.js - Minimal demo exchange (dev/testnet only)
require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const { ethers } = require('ethers');
const Database = require('better-sqlite3');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const app = express();
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

const db = new Database('db.sqlite');

// Basic DB init
db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS p2p_offers (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  type TEXT,
  asset TEXT,
  amount REAL,
  price REAL,
  details TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS investments (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  amount REAL,
  asset TEXT,
  status TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
`);

// Blockchain / wallet setup
const RPC_URL = process.env.RPC_URL;
if (!RPC_URL) {
  console.error("Please set RPC_URL in .env (see .env.example)");
  process.exit(1);
}
const provider = new ethers.JsonRpcProvider(RPC_URL);

// hot wallet (testnet only)
const HOT_KEY = process.env.HOT_WALLET_PRIVATE_KEY;
if (!HOT_KEY) {
  console.error("Please set HOT_WALLET_PRIVATE_KEY in .env (see .env.example)");
  process.exit(1);
}
const hotWallet = new ethers.Wallet(HOT_KEY, provider);

// Helpers
function createUser(email) {
  const id = uuidv4();
  const stmt = db.prepare('INSERT INTO users (id, email) VALUES (?, ?)');
  stmt.run(id, email);
  return { id, email };
}

// Routes

// 1) Register user (mock)
app.post('/api/register', (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).send({ error: 'email required' });
  const user = createUser(email);
  res.send({ user, message: 'User created (no KYC in demo)' });
});

// 2) Create deposit address (demo)
app.post('/api/deposit-address', async (req, res) => {
  const { user_id } = req.body;
  if (!user_id) return res.status(400).send({ error: 'user_id required' });
  // DEMO: return hot wallet address (test only).
  res.send({
    user_id,
    network: 'ethereum-compatible-testnet',
    deposit_address: hotWallet.address,
    note: 'Demo deposit address. Use testnet tokens only.'
  });
});

// 3) Withdraw (demo) - server signs and sends tx from hot wallet
app.post('/api/withdraw', async (req, res) => {
  const { user_id, to, amount } = req.body;
  if (!user_id || !to || !amount) return res.status(400).send({ error: 'user_id, to, amount required' });
  try {
    const tx = await hotWallet.sendTransaction({
      to,
      value: ethers.parseEther(String(amount))
    });
    res.send({ txHash: tx.hash, message: 'Transaction broadcast (testnet). Monitor until confirmed.' });
  } catch (err) {
    console.error(err);
    res.status(500).send({ error: err.message || 'send failed' });
  }
});

// 4) Invest (mock) - user 'locks' funds in local DB (no real staking)
app.post('/api/invest', (req, res) => {
  const { user_id, amount, asset } = req.body;
  if (!user_id || !amount || !asset) return res.status(400).send({ error: 'user_id, amount, asset required' });
  const id = uuidv4();
  const stmt = db.prepare('INSERT INTO investments (id, user_id, amount, asset, status) VALUES (?, ?, ?, ?, ?)');
  stmt.run(id, user_id, amount, asset, 'active');
  res.send({ id, user_id, amount, asset, status: 'active', message: 'Investment simulated (DB record).' });
});

// 5) P2P offers - create & list
app.post('/api/p2p/create', (req, res) => {
  const { user_id, type, asset, amount, price, details } = req.body;
  if (!user_id || !type || !asset || !amount || !price) return res.status(400).send({ error: 'missing fields' });
  const id = uuidv4();
  const stmt = db.prepare('INSERT INTO p2p_offers (id, user_id, type, asset, amount, price, details) VALUES (?, ?, ?, ?, ?, ?, ?)');
  stmt.run(id, user_id, type, asset, amount, price, details || '');
  res.send({ id, message: 'P2P offer created (demo).' });
});

app.get('/api/p2p/list', (req, res) => {
  const rows = db.prepare('SELECT * FROM p2p_offers ORDER BY created_at DESC LIMIT 100').all();
  res.send({ offers: rows });
});

// Simple health/check endpoints
app.get('/api/health', (req, res) => res.send({ status: 'ok' }));
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}. Hot wallet: ${hotWallet.address}`);
});
