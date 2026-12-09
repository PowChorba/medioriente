const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = 3000;

const DATA_DIR = path.join(__dirname, 'data');
const PRICES_FILE = path.join(DATA_DIR, 'prices.json');
const CONFIG_FILE = path.join(DATA_DIR, 'config.json');

// Token store: token -> expiry timestamp
const sessions = new Map();
const SESSION_MS = 24 * 60 * 60 * 1000; // 24 horas

app.use(express.json());

// Block direct access to /data/
app.use((req, res, next) => {
  if (req.path.startsWith('/data/')) return res.status(403).end();
  next();
});

app.use(express.static(__dirname));

// ─── Config helpers ──────────────────────────────────────────────────────────

function getConfig() {
  if (!fs.existsSync(CONFIG_FILE)) {
    const def = { username: 'admin', password: 'medioriente' };
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(def, null, 2));
    return def;
  }
  return JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
}

// ─── Auth middleware ──────────────────────────────────────────────────────────

function requireAuth(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  const expiry = sessions.get(token);
  if (!expiry || expiry < Date.now()) {
    return res.status(401).json({ error: 'No autorizado' });
  }
  next();
}

// ─── Auth routes ─────────────────────────────────────────────────────────────

app.post('/api/login', (req, res) => {
  const { username, password } = req.body || {};
  const config = getConfig();
  if (username === config.username && password === config.password) {
    const token = crypto.randomBytes(32).toString('hex');
    sessions.set(token, Date.now() + SESSION_MS);
    return res.json({ success: true, token });
  }
  res.status(401).json({ success: false, error: 'Usuario o contraseña incorrectos' });
});

app.post('/api/logout', (req, res) => {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  sessions.delete(token);
  res.json({ success: true });
});

app.get('/api/verify', requireAuth, (req, res) => {
  res.json({ valid: true });
});

app.post('/api/change-password', requireAuth, (req, res) => {
  const { newPassword } = req.body || {};
  if (!newPassword || newPassword.length < 4) {
    return res.status(400).json({ error: 'La contraseña debe tener al menos 4 caracteres' });
  }
  const config = getConfig();
  config.password = newPassword;
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
  res.json({ success: true });
});

// ─── Prices routes ────────────────────────────────────────────────────────────

app.get('/api/prices', (req, res) => {
  const data = JSON.parse(fs.readFileSync(PRICES_FILE, 'utf8'));
  res.json(data);
});

app.put('/api/prices', requireAuth, (req, res) => {
  const data = req.body;
  if (!data || !Array.isArray(data.categories)) {
    return res.status(400).json({ error: 'Formato inválido' });
  }
  fs.writeFileSync(PRICES_FILE, JSON.stringify(data, null, 2));
  res.json({ success: true });
});

// ─── Start ────────────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  const config = getConfig();
  console.log('\n========================================');
  console.log('  Panadería Medio Oriente — Servidor');
  console.log('========================================');
  console.log(`\n  Menú:   http://localhost:${PORT}/menu.html`);
  console.log(`  Admin:  http://localhost:${PORT}/admin.html`);
  console.log(`\n  Usuario:    ${config.username}`);
  console.log(`  Contraseña: ${config.password}`);
  console.log('\n  Presioná Ctrl+C para detener');
  console.log('========================================\n');
});
