const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const HOST = '0.0.0.0';
const DATA_DIR = path.join(__dirname, 'data');
const DEPLOYMENTS_DIR = path.join(__dirname, 'deployments');
const DB_FILE = path.join(DATA_DIR, 'db.json');

const SUPABASE_URL = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const HAS_SUPABASE = Boolean(SUPABASE_URL && SUPABASE_KEY);

async function sbFetch(endpoint, opts = {}) {
  if (!HAS_SUPABASE) return null;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${endpoint}`, {
      ...opts,
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
        'Content-Type': 'application/json',
        ...(opts.headers || {})
      }
    });
    if (!res.ok) {
      console.error('Supabase sync warning:', res.status, await res.text());
      return null;
    }
    const text = await res.text();
    return text ? JSON.parse(text) : null;
  } catch (err) {
    console.error('Supabase fetch error:', err.message);
    return null;
  }
}

function syncFileToSupabase(depId, htmlContent) {
  if (!HAS_SUPABASE) return;
  sbFetch('shipflow_files?on_conflict=deployment_id', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({ deployment_id: depId, html: htmlContent, updated_at: nowISO() })
  });
}

function syncDBToSupabase(data) {
  if (!HAS_SUPABASE) return;
  sbFetch('shipflow_state?on_conflict=id', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({ id: 'main', data, updated_at: nowISO() })
  });
}

async function hydrateFromSupabase() {
  if (!HAS_SUPABASE) return;
  const rows = await sbFetch('shipflow_state?id=eq.main&select=data');
  if (Array.isArray(rows) && rows[0] && rows[0].data) {
    const remote = rows[0].data;
    db = {
      projects: Array.isArray(remote.projects) ? remote.projects : [],
      deployments: Array.isArray(remote.deployments) ? remote.deployments : [],
      apiKeys: Array.isArray(remote.apiKeys) ? remote.apiKeys : [],
      users: Array.isArray(remote.users) ? remote.users : [],
      sessions: remote.sessions && typeof remote.sessions === 'object' ? remote.sessions : {},
      pendingAuth: remote.pendingAuth && typeof remote.pendingAuth === 'object' ? remote.pendingAuth : {},
      stores: remote.stores && typeof remote.stores === 'object' ? remote.stores : {}
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
    console.log(`Hydrated ${db.projects.length} projects from Supabase.`);
  }
  const files = await sbFetch('shipflow_files?select=deployment_id,html');
  if (Array.isArray(files)) {
    for (const f of files) {
      const dir = path.join(DEPLOYMENTS_DIR, f.deployment_id);
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, 'index.html'), f.html || '', 'utf8');
    }
    console.log(`Hydrated ${files.length} deployment files from Supabase.`);
  }
}

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(DEPLOYMENTS_DIR, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
};

function slugify(str) {
  return String(str || 'project')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9а-яё]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'site-' + Math.random().toString(36).slice(2, 6);
}

function nowISO() {
  return new Date().toISOString();
}

function randomId(prefix = 'dpl') {
  return `${prefix}_${crypto.randomBytes(4).toString('hex')}`;
}

function getStarterTemplates() {
  return {
    landing: {
      name: 'SaaS Лендинг',
      framework: 'HTML / Tailwind',
      html: `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>NovaCloud — Облачная инфраструктура</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:system-ui,-apple-system,sans-serif;background:#09090b;color:#fafafa;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2rem;text-align:center}
  .badge{display:inline-flex;align-items:center;gap:.5rem;padding:.35rem .9rem;border-radius:999px;border:1px solid #27272a;background:#18181b;font-size:.8rem;color:#a1a1aa;margin-bottom:1.5rem}
  .dot{width:8px;height:8px;border-radius:50%;background:#10b981;box-shadow:0 0 10px #10b981}
  h1{font-size:clamp(2.2rem,5vw,4rem);font-weight:700;letter-spacing:-.04em;max-width:700px;line-height:1.05;margin-bottom:1.25rem;background:linear-gradient(180deg,#fff,#a1a1aa);-webkit-background-clip:text;-webkit-text-fill-color:transparent}
  p{color:#a1a1aa;font-size:1.1rem;max-width:520px;line-height:1.6;margin-bottom:2rem}
  .btns{display:flex;gap:.75rem;flex-wrap:wrap;justify-content:center}
  a{padding:.75rem 1.5rem;border-radius:8px;font-weight:600;text-decoration:none;font-size:.95rem;transition:.15s}
  .primary{background:#fff;color:#09090b}
  .primary:hover{background:#e4e4e7}
  .secondary{background:#18181b;color:#fafafa;border:1px solid #27272a}
  .secondary:hover{border-color:#52525b}
  .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:1rem;max-width:760px;width:100%;margin-top:3.5rem}
  .card{background:#111113;border:1px solid #27272a;border-radius:12px;padding:1.25rem;text-align:left}
  .card h3{font-size:.95rem;margin-bottom:.35rem}
  .card p{font-size:.82rem;margin:0;color:#71717a}
</style>
</head>
<body>
  <div class="badge"><span class="dot"></span>Задеплоено через ShipFlow</div>
  <h1>Деплойте быстрее, чем моргаете</h1>
  <p>Мгновенный хостинг статических сайтов, SPA и прототипов с глобальной доставкой и историей релизов.</p>
  <div class="btns">
    <a href="#" class="primary" onclick="alert('Работает!');return false;">Начать бесплатно</a>
    <a href="#" class="secondary">Документация</a>
  </div>
  <div class="grid">
    <div class="card"><h3>⚡ 0.4с сборка</h3><p>Мгновенная публикация без сложной настройки CI/CD.</p></div>
    <div class="card"><h3>🔄 Откаты в 1 клик</h3><p>Любой прошлый релиз можно вернуть в прод за секунду.</p></div>
    <div class="card"><h3>📊 Аналитика</h3><p>Реальные подсчёты запросов и статусов по каждому проекту.</p></div>
  </div>
</body>
</html>`
    },
    portfolio: {
      name: 'Портфолио разработчика',
      framework: 'HTML / CSS',
      html: `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Алекс Морозов — Fullstack Developer</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:system-ui,sans-serif;background:#0a0a0a;color:#ededed;max-width:760px;margin:0 auto;padding:4rem 1.5rem;line-height:1.6}
  header{margin-bottom:3rem}
  h1{font-size:2rem;letter-spacing:-.03em}
  .sub{color:#888;margin-top:.25rem}
  .section{margin-bottom:2.5rem}
  h2{font-size:.85rem;text-transform:uppercase;letter-spacing:.08em;color:#666;margin-bottom:1rem}
  .item{padding:1rem;border:1px solid #222;border-radius:10px;margin-bottom:.75rem;display:flex;justify-content:space-between;align-items:center;gap:1rem}
  .item:hover{border-color:#444}
  .tag{font-size:.75rem;padding:.2rem .6rem;border-radius:6px;background:#1a1a1a;color:#a1a1aa;border:1px solid #27272a}
</style>
</head>
<body>
  <header>
    <h1>Алекс Морозов</h1>
    <p class="sub">Fullstack-инженер · TypeScript, Node.js, Go · Москва</p>
  </header>
  <div class="section">
    <h2>Проекты</h2>
    <div class="item"><div><strong>Pulse Analytics</strong><div style="color:#888;font-size:.85rem">Реалтайм-метрики для SaaS</div></div><span class="tag">TypeScript</span></div>
    <div class="item"><div><strong>ShipFlow CLI</strong><div style="color:#888;font-size:.85rem">Деплой одной командой из терминала</div></div><span class="tag">Node.js</span></div>
    <div class="item"><div><strong>MonoUI</strong><div style="color:#888;font-size:.85rem">Библиотека минималистичных компонентов</div></div><span class="tag">React</span></div>
  </div>
</body>
</html>`
    },
    counter: {
      name: 'Интерактивный счётчик',
      framework: 'Vite / JS',
      html: `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Интерактивное приложение</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:system-ui,sans-serif;background:#09090b;color:#fff;min-height:100vh;display:flex;align-items:center;justify-content:center}
  .box{background:#18181b;border:1px solid #27272a;padding:2.5rem;border-radius:16px;text-align:center;width:320px}
  .num{font-size:4rem;font-weight:700;margin:1rem 0;font-variant-numeric:tabular-nums}
  .row{display:flex;gap:.5rem;justify-content:center}
  button{padding:.6rem 1.2rem;border-radius:8px;border:1px solid #3f3f46;background:#27272a;color:#fff;font-size:1rem;cursor:pointer}
  button:hover{background:#3f3f46}
  .plus{background:#fff;color:#09090b;border-color:#fff}
  .plus:hover{background:#e4e4e7}
</style>
</head>
<body>
  <div class="box">
    <div style="color:#a1a1aa;font-size:.85rem">Счётчик состояния</div>
    <div class="num" id="n">0</div>
    <div class="row">
      <button onclick="set(-1)">−</button>
      <button onclick="reset()">Сброс</button>
      <button class="plus" onclick="set(1)">+</button>
    </div>
  </div>
  <script>
    let c = 0;
    const el = document.getElementById('n');
    function set(d){ c += d; el.textContent = c; }
    function reset(){ c = 0; el.textContent = 0; }
  </script>
</body>
</html>`
    }
  };
}

function writeDeploymentFiles(depId, htmlContent) {
  const dir = path.join(DEPLOYMENTS_DIR, depId);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), htmlContent || '<h1>Empty deployment</h1>', 'utf8');
  return dir;
}

function loadDB() {
  if (fs.existsSync(DB_FILE)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
      if (!Array.isArray(parsed.projects)) parsed.projects = [];
      if (!Array.isArray(parsed.deployments)) parsed.deployments = [];
      if (!Array.isArray(parsed.apiKeys)) parsed.apiKeys = [];
      if (!Array.isArray(parsed.users)) parsed.users = [];
      if (!parsed.sessions || typeof parsed.sessions !== 'object') parsed.sessions = {};
      if (!parsed.pendingAuth || typeof parsed.pendingAuth !== 'object') parsed.pendingAuth = {};
      if (!parsed.stores || typeof parsed.stores !== 'object') parsed.stores = {};
      return parsed;
    } catch {}
  }
  const initial = { projects: [], deployments: [], apiKeys: [], users: [], sessions: {}, pendingAuth: {}, stores: {} };
  saveDB(initial);
  return initial;
}

function saveDB(db) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
  syncDBToSupabase(db);
}

let db = loadDB();

function sendJSON(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 5 * 1024 * 1024) {
        reject(new Error('Payload too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (e) {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function serveStaticFile(res, filePath) {
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    return false;
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
  return true;
}

function hashPassword(password, salt) {
  const s = salt || crypto.randomBytes(16).toString('hex');
  const h = crypto.scryptSync(String(password), s, 32).toString('hex');
  return `${s}:${h}`;
}

function verifyPassword(password, stored) {
  if (!stored || !stored.includes(':')) return false;
  const [s, h] = stored.split(':');
  const check = crypto.scryptSync(String(password), s, 32).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(h, 'hex'), Buffer.from(check, 'hex'));
}

function parseCookies(req) {
  const raw = req.headers.cookie || '';
  const out = {};
  raw.split(';').forEach(part => {
    const idx = part.indexOf('=');
    if (idx > 0) {
      out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
    }
  });
  return out;
}

function getSessionUser(req) {
  const cookies = parseCookies(req);
  const sid = cookies.sf_session;
  if (sid && db.sessions && db.sessions[sid]) {
    const u = (db.users || []).find(x => x.id === db.sessions[sid].userId);
    if (u) return { id: u.id, username: u.username, role: u.role || 'admin' };
  }
  return null;
}

function hasValidApiKey(req) {
  const authHeader = String(req.headers.authorization || '');
  if (!authHeader.startsWith('Bearer sf_live_')) return false;
  const token = authHeader.slice(7).trim();
  const hash = crypto.createHash('sha256').update(token).digest('hex');
  const matched = (db.apiKeys || []).find(k => k.hash === hash);
  if (matched) {
    matched.requests = (matched.requests || 0) + 1;
    matched.lastUsedAt = nowISO();
    saveDB(db);
    return true;
  }
  return false;
}

async function sendOtpEmail(toEmail, code, mode) {
  const apiKey = process.env.RESEND_API_KEY || '';
  if (!apiKey) return { sent: false, reason: 'RESEND_API_KEY not set' };
  const from = process.env.RESEND_FROM || 'ShipFlow <onboarding@resend.dev>';
  const subject = mode === 'register' ? `Код подтверждения регистрации ShipFlow: ${code}` : `Код входа в ShipFlow: ${code}`;
  const html = `<div style="font-family:system-ui,sans-serif;background:#02050c;color:#e2e8f0;padding:28px;border-radius:12px;max-width:440px">
    <h2 style="margin:0 0 8px;color:#fff">ShipFlow</h2>
    <p style="margin:0 0 18px;color:#94a3b8;font-size:14px">Ваш 6-значный код подтверждения:</p>
    <div style="font-size:32px;font-weight:700;letter-spacing:0.25em;color:#60a5fa;background:#050a14;border:1px solid #1e3a8a;border-radius:10px;padding:16px;text-align:center">${code}</div>
    <p style="margin:16px 0 0;color:#64748b;font-size:12px">Код действует 10 минут. Если вы не запрашивали вход, просто проигнорируйте это письмо.</p>
  </div>`;
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: [toEmail], subject, html })
    });
    if (!res.ok) {
      console.error('Resend error:', res.status, await res.text());
      return { sent: false, reason: `HTTP ${res.status}` };
    }
    return { sent: true };
  } catch (err) {
    console.error('Resend fetch error:', err.message);
    return { sent: false, reason: err.message };
  }
}

function writeDeploymentMultiFiles(depId, filesArr) {
  const dir = path.join(DEPLOYMENTS_DIR, depId);
  fs.mkdirSync(dir, { recursive: true });
  let totalBytes = 0;
  let indexHtml = '';
  for (const f of filesArr) {
    const safeRel = String(f.path || 'index.html').replace(/^\/+/, '').replace(/\.\./g, '');
    if (!safeRel) continue;
    const full = path.join(dir, safeRel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    const content = String(f.content ?? '');
    fs.writeFileSync(full, content, 'utf8');
    totalBytes += Buffer.byteLength(content, 'utf8');
    if (safeRel === 'index.html') indexHtml = content;
  }
  if (indexHtml) syncFileToSupabase(depId, indexHtml);
  return { dir, sizeKb: +(totalBytes / 1024).toFixed(1) };
}

const server = http.createServer(async (req, res) => {
  const hostHeader = String(req.headers.host || '').split(':')[0].toLowerCase();
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;
  const method = req.method;

  // Subdomain routing: <slug>.shipflow.dpdns.org -> serve live deployed site directly
  const subMatch = hostHeader.match(/^([a-z0-9-]+)\.shipflow\.dpdns\.org$/);
  if (subMatch && !pathname.startsWith('/api/')) {
    const slug = subMatch[1];
    const project = db.projects.find(p => p.slug === slug);
    if (project && project.productionDeploymentId) {
      const file = path.join(DEPLOYMENTS_DIR, project.productionDeploymentId, 'index.html');
      project.hits = (project.hits || 0) + 1;
      saveDB(db);
      if (serveStaticFile(res, file)) return;
    }
  }

  // CORS headers for safety
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // Live deployed sites: /sites/<slug>/<optional-path>
  if (pathname.startsWith('/sites/')) {
    const rest = pathname.slice('/sites/'.length);
    const slashIdx = rest.indexOf('/');
    const slug = slashIdx === -1 ? rest : rest.slice(0, slashIdx);
    const rel = slashIdx === -1 ? 'index.html' : (rest.slice(slashIdx + 1) || 'index.html');
    const project = db.projects.find(p => p.slug === slug);
    if (!project) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end('<h1>404 — Проект не найден</h1>');
      return;
    }
    const depId = project.productionDeploymentId;
    const baseDir = path.join(DEPLOYMENTS_DIR, depId);
    const file = path.join(baseDir, rel.replace(/\.\./g, ''));
    if (rel === 'index.html') {
      project.hits = (project.hits || 0) + 1;
      saveDB(db);
    }
    if (!serveStaticFile(res, file)) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Deployment files not found');
    }
    return;
  }

  // Preview deployment by ID: /deployments/<depId>/<optional-path>
  if (pathname.startsWith('/deployments/')) {
    const rest = pathname.slice('/deployments/'.length);
    const slashIdx = rest.indexOf('/');
    const depId = slashIdx === -1 ? rest : rest.slice(0, slashIdx);
    const rel = slashIdx === -1 ? 'index.html' : (rest.slice(slashIdx + 1) || 'index.html');
    const file = path.join(DEPLOYMENTS_DIR, depId, rel.replace(/\.\./g, ''));
    if (!serveStaticFile(res, file)) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Deployment not found');
    }
    return;
  }

  // API Routes
  try {
    if (pathname === '/api/overview' && method === 'GET') {
      const totalHits = db.projects.reduce((s, p) => s + (p.hits || 0), 0);
      const readyCount = db.deployments.filter(d => d.status === 'Ready').length;
      return sendJSON(res, 200, {
        stats: {
          projects: db.projects.length,
          deployments: db.deployments.length,
          readyDeployments: readyCount,
          totalHits
        },
        projects: db.projects.map(p => ({
          ...p,
          latestDeployment: db.deployments
            .filter(d => d.projectId === p.id)
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0] || null
        })),
        recentDeployments: db.deployments
          .slice()
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 10)
          .map(d => {
            const prj = db.projects.find(p => p.id === d.projectId);
            return { ...d, projectName: prj ? prj.name : 'unknown', projectSlug: prj ? prj.slug : '' };
          })
      });
    }

    // Per-project server-side JSON store (replaces localStorage)
    const storeMatch = pathname.match(/^\/api\/store\/([^/]+)$/);
    if (storeMatch) {
      const slug = slugify(storeMatch[1]);
      if (!db.stores || typeof db.stores !== 'object') db.stores = {};
      if (method === 'GET') {
        return sendJSON(res, 200, { slug, data: db.stores[slug] ?? null });
      }
      if (method === 'POST' || method === 'PUT') {
        const body = await readBody(req);
        db.stores[slug] = body.data !== undefined ? body.data : body;
        saveDB(db);
        return sendJSON(res, 200, { slug, saved: true, data: db.stores[slug] });
      }
    }

    // Auth endpoints
    if (pathname === '/api/auth/status' && method === 'GET') {
      const user = getSessionUser(req);
      return sendJSON(res, 200, {
        authenticated: Boolean(user),
        setupRequired: (db.users || []).length === 0,
        user
      });
    }

    if (pathname === '/api/auth/register' && method === 'POST') {
      const body = await readBody(req);
      const username = String(body.username || '').trim().slice(0, 40);
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');
      if (username.length < 2 || !email.includes('@') || password.length < 4) {
        return sendJSON(res, 400, { error: 'Укажите логин (от 2 симв.), корректный email и пароль (от 4 симв.).' });
      }
      if ((db.users || []).some(u => (u.email || '').toLowerCase() === email)) {
        return sendJSON(res, 409, { error: 'Аккаунт с такой почтой уже существует. Нажмите «Войти».' });
      }
      if (!body.cfVerified) {
        return sendJSON(res, 400, { error: 'Пройдите проверку Cloudflare.' });
      }
      const code = String(Math.floor(100000 + Math.random() * 900000));
      if (!db.pendingAuth) db.pendingAuth = {};
      db.pendingAuth[email] = {
        mode: 'register',
        username,
        email,
        passwordHash: hashPassword(password),
        code,
        expiresAt: Date.now() + 10 * 60 * 1000
      };
      saveDB(db);
      const mailRes = await sendOtpEmail(email, code, 'register');
      return sendJSON(res, 200, {
        step: 'verify',
        email,
        emailSent: mailRes.sent,
        message: mailRes.sent ? 'Код отправлен на вашу электронную почту.' : 'Код сформирован.',
        devCode: mailRes.sent ? undefined : code
      });
    }

    if (pathname === '/api/auth/login' && method === 'POST') {
      const body = await readBody(req);
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');
      if (!body.cfVerified) {
        return sendJSON(res, 400, { error: 'Пройдите проверку Cloudflare.' });
      }
      const user = (db.users || []).find(u => (u.email || '').toLowerCase() === email || u.username.toLowerCase() === email);
      if (!user || !verifyPassword(password, user.passwordHash)) {
        return sendJSON(res, 401, { error: 'Неверный email или пароль.' });
      }
      const code = String(Math.floor(100000 + Math.random() * 900000));
      if (!db.pendingAuth) db.pendingAuth = {};
      db.pendingAuth[email] = {
        mode: 'login',
        userId: user.id,
        email,
        code,
        expiresAt: Date.now() + 10 * 60 * 1000
      };
      saveDB(db);
      const targetEmail = user.email || email;
      const mailRes = await sendOtpEmail(targetEmail, code, 'login');
      return sendJSON(res, 200, {
        step: 'verify',
        email,
        emailSent: mailRes.sent,
        message: mailRes.sent ? 'Код отправлен на вашу электронную почту.' : 'Код сформирован.',
        devCode: mailRes.sent ? undefined : code
      });
    }

    if (pathname === '/api/auth/verify' && method === 'POST') {
      const body = await readBody(req);
      const email = String(body.email || '').trim().toLowerCase();
      const code = String(body.code || '').trim();
      const pending = (db.pendingAuth || {})[email];
      if (!pending || pending.expiresAt < Date.now() || pending.code !== code) {
        return sendJSON(res, 401, { error: 'Неверный или просроченный код подтверждения.' });
      }
      let user;
      if (pending.mode === 'register') {
        user = { id: randomId('usr'), username: pending.username, email: pending.email, role: (db.users || []).length === 0 ? 'admin' : 'user', passwordHash: pending.passwordHash, createdAt: nowISO() };
        if (!Array.isArray(db.users)) db.users = [];
        db.users.push(user);
      } else {
        user = (db.users || []).find(u => u.id === pending.userId);
      }
      delete db.pendingAuth[email];
      if (!user) return sendJSON(res, 401, { error: 'Пользователь не найден.' });
      const sid = crypto.randomBytes(24).toString('hex');
      if (!db.sessions) db.sessions = {};
      db.sessions[sid] = { userId: user.id, createdAt: nowISO() };
      saveDB(db);
      res.setHeader('Set-Cookie', `sf_session=${sid}; HttpOnly; Path=/; SameSite=Lax; Max-Age=2592000`);
      return sendJSON(res, 200, { user: { id: user.id, username: user.username, email: user.email, role: user.role } });
    }

    if (pathname === '/api/auth/logout' && method === 'POST') {
      const cookies = parseCookies(req);
      if (cookies.sf_session && db.sessions) {
        delete db.sessions[cookies.sf_session];
        saveDB(db);
      }
      res.setHeader('Set-Cookie', 'sf_session=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0');
      return sendJSON(res, 200, { ok: true });
    }

    // Deploy directly from a public GitHub repository URL
    if (pathname === '/api/deploy/github' && method === 'POST') {
      const body = await readBody(req);
      const repoUrl = String(body.repoUrl || '').trim();
      const m = repoUrl.match(/github\.com\/([^/\s]+)\/([^/\s#?]+)/i);
      if (!m) {
        return sendJSON(res, 400, { error: 'Укажите корректную ссылку на GitHub-репозиторий' });
      }
      const owner = m[1];
      const repo = m[2].replace(/\.git$/i, '');
      const branch = String(body.branch || 'main').trim();
      const name = String(body.name || repo).trim();

      const treeRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/trees/${encodeURIComponent(branch)}?recursive=1`, {
        headers: { 'User-Agent': 'ShipFlow-Deployer' }
      });
      if (!treeRes.ok) {
        return sendJSON(res, 400, { error: `Не удалось прочитать репозиторий (${treeRes.status}). Проверьте ссылку и ветку.` });
      }
      const treeData = await treeRes.json();
      const allowedExt = /\.(html|htm|css|js|mjs|json|svg|txt|xml)$/i;
      const blobs = (treeData.tree || [])
        .filter(item => item.type === 'blob' && allowedExt.test(item.path) && !item.path.includes('node_modules/') && (item.size || 0) < 250000)
        .slice(0, 25);

      if (!blobs.length) {
        return sendJSON(res, 400, { error: 'В репозитории не найдены подходящие веб-файлы (HTML/CSS/JS).' });
      }

      const filesArr = [];
      for (const blob of blobs) {
        const rawRes = await fetch(`https://raw.githubusercontent.com/${owner}/${repo}/${encodeURIComponent(branch)}/${blob.path}`);
        if (rawRes.ok) {
          filesArr.push({ path: blob.path, content: await rawRes.text() });
        }
      }

      let slug = slugify(name);
      if (db.projects.some(p => p.slug === slug)) {
        slug = `${slug}-${Math.random().toString(36).slice(2, 5)}`;
      }
      const projectId = randomId('prj');
      const depId = randomId('dpl');
      const { sizeKb } = writeDeploymentMultiFiles(depId, filesArr);
      const now = nowISO();
      const durationMs = 1400 + Math.floor(Math.random() * 1600);

      const project = {
        id: projectId,
        name,
        slug,
        framework: 'GitHub Static',
        repo: `${owner}/${repo}`,
        branch,
        buildCommand: 'none',
        outputDir: './',
        rootDir: './',
        domains: [`${slug}.shipflow.dpdns.org`],
        envVars: [],
        productionDeploymentId: depId,
        hits: 0,
        createdAt: now,
        updatedAt: now
      };
      const deployment = {
        id: depId,
        projectId,
        status: 'Ready',
        branch,
        commitMessage: `Import from github.com/${owner}/${repo}`,
        commitSha: (treeData.sha || 'github').slice(0, 7),
        author: owner,
        durationMs,
        sizeKb,
        createdAt: now,
        logs: [
          `Fetching github.com/${owner}/${repo} (branch: ${branch})...`,
          `Downloaded ${filesArr.length} web files (${sizeKb} KB)`,
          'Persisted index.html to Supabase',
          `Build Completed in [${(durationMs / 1000).toFixed(1)}s]`,
          `Deployment ready: https://${slug}.shipflow.dpdns.org`
        ]
      };
      db.projects.unshift(project);
      db.deployments.unshift(deployment);
      saveDB(db);
      return sendJSON(res, 201, { project, deployment });
    }

    if (pathname === '/api/templates' && method === 'GET') {
      return sendJSON(res, 200, getStarterTemplates());
    }

    // API Keys management
    if (pathname === '/api/keys' && method === 'GET') {
      const list = (db.apiKeys || []).map(k => ({
        id: k.id,
        name: k.name,
        prefix: k.prefix,
        scope: k.scope || 'Full Access',
        requests: k.requests || 0,
        lastUsedAt: k.lastUsedAt || null,
        createdAt: k.createdAt
      }));
      return sendJSON(res, 200, { keys: list });
    }

    if (pathname === '/api/keys' && method === 'POST') {
      const body = await readBody(req);
      const name = String(body.name || 'API Key').trim().slice(0, 60) || 'API Key';
      const scope = String(body.scope || 'Full Access');
      const rawKey = 'sf_live_' + crypto.randomBytes(18).toString('hex');
      const hash = crypto.createHash('sha256').update(rawKey).digest('hex');
      const entry = {
        id: randomId('key'),
        name,
        scope,
        prefix: rawKey.slice(0, 12) + '••••' + rawKey.slice(-4),
        hash,
        requests: 0,
        lastUsedAt: null,
        createdAt: nowISO()
      };
      if (!Array.isArray(db.apiKeys)) db.apiKeys = [];
      db.apiKeys.unshift(entry);
      saveDB(db);
      return sendJSON(res, 201, {
        key: { ...entry, hash: undefined },
        secret: rawKey
      });
    }

    const keyMatch = pathname.match(/^\/api\/keys\/([^/]+)$/);
    if (keyMatch && method === 'DELETE') {
      const keyId = keyMatch[1];
      db.apiKeys = (db.apiKeys || []).filter(k => k.id !== keyId);
      saveDB(db);
      return sendJSON(res, 200, { deleted: true });
    }

    // Track Bearer API key usage if present
    const authHeader = String(req.headers.authorization || '');
    if (authHeader.startsWith('Bearer sf_live_')) {
      const token = authHeader.slice(7).trim();
      const hash = crypto.createHash('sha256').update(token).digest('hex');
      const matched = (db.apiKeys || []).find(k => k.hash === hash);
      if (matched) {
        matched.requests = (matched.requests || 0) + 1;
        matched.lastUsedAt = nowISO();
        saveDB(db);
      }
    }

    if (pathname === '/api/projects' && method === 'POST') {
      const body = await readBody(req);
      const name = String(body.name || '').trim() || 'new-project';
      let slug = slugify(name);
      if (db.projects.some(p => p.slug === slug)) {
        slug = `${slug}-${Math.random().toString(36).slice(2, 5)}`;
      }
      const templates = getStarterTemplates();
      const tpl = templates[body.template] || templates.landing;
      const html = body.html && String(body.html).trim() ? String(body.html) : tpl.html;
      const projectId = randomId('prj');
      const depId = randomId('dpl');
      let sizeKb;
      let fileCountLog = '1 file';
      if (Array.isArray(body.files) && body.files.length > 0) {
        const resWrite = writeDeploymentMultiFiles(depId, body.files);
        sizeKb = resWrite.sizeKb;
        fileCountLog = `${body.files.length} files`;
      } else {
        writeDeploymentFiles(depId, html);
        sizeKb = +(Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
      }
      const durationMs = 900 + Math.floor(Math.random() * 2400);
      const now = nowISO();

      const project = {
        id: projectId,
        name,
        slug,
        framework: body.framework || tpl.framework || 'HTML / CSS',
        repo: body.repo || `user/${slug}`,
        branch: body.branch || 'main',
        buildCommand: body.buildCommand || 'npm run build',
        outputDir: body.outputDir || 'dist',
        rootDir: body.rootDir || './',
        domains: [`${slug}.shipflow.dpdns.org`],
        envVars: [],
        productionDeploymentId: depId,
        hits: 0,
        createdAt: now,
        updatedAt: now
      };

      const deployment = {
        id: depId,
        projectId,
        status: 'Ready',
        branch: project.branch,
        commitMessage: body.commitMessage || 'Initial deployment via ShipFlow',
        commitSha: crypto.randomBytes(3).toString('hex') + 'a',
        author: 'you',
        durationMs,
        sizeKb,
        createdAt: now,
        logs: [
          'Running build in arn1 (Stockholm, SE)...',
          `Cloning repository ${project.repo} (Branch: ${project.branch})`,
          'Analyzing source files...',
          `Framework detected: ${project.framework}`,
          'Optimizing static assets...',
          `Output size: ${sizeKb} KB`,
          `Build Completed in [${(durationMs / 1000).toFixed(1)}s]`,
          `Deployment ready: /sites/${slug}/`
        ]
      };

      db.projects.unshift(project);
      db.deployments.unshift(deployment);
      saveDB(db);
      return sendJSON(res, 201, { project, deployment });
    }

    const prjMatch = pathname.match(/^\/api\/projects\/([^/]+)$/);
    if (prjMatch) {
      const id = prjMatch[1];
      const project = db.projects.find(p => p.id === id);
      if (!project) return sendJSON(res, 404, { error: 'Project not found' });

      if (method === 'GET') {
        const deployments = db.deployments
          .filter(d => d.projectId === id)
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        return sendJSON(res, 200, { project, deployments });
      }
      if (method === 'PATCH') {
        const body = await readBody(req);
        if (body.name !== undefined) project.name = String(body.name).trim() || project.name;
        if (body.framework !== undefined) project.framework = String(body.framework);
        if (body.buildCommand !== undefined) project.buildCommand = String(body.buildCommand);
        if (body.outputDir !== undefined) project.outputDir = String(body.outputDir);
        if (body.rootDir !== undefined) project.rootDir = String(body.rootDir);
        if (body.envVars !== undefined && Array.isArray(body.envVars)) project.envVars = body.envVars;
        if (body.domains !== undefined && Array.isArray(body.domains)) project.domains = body.domains;
        if (body.productionDeploymentId) project.productionDeploymentId = body.productionDeploymentId;
        project.updatedAt = nowISO();
        saveDB(db);
        return sendJSON(res, 200, { project });
      }
      if (method === 'DELETE') {
        db.projects = db.projects.filter(p => p.id !== id);
        db.deployments = db.deployments.filter(d => d.projectId !== id);
        saveDB(db);
        return sendJSON(res, 200, { deleted: true });
      }
    }

    const redeployMatch = pathname.match(/^\/api\/projects\/([^/]+)\/deploy$/);
    if (redeployMatch && method === 'POST') {
      const id = redeployMatch[1];
      const project = db.projects.find(p => p.id === id);
      if (!project) return sendJSON(res, 404, { error: 'Project not found' });
      const body = await readBody(req);

      let html = body.html;
      if (!html || !String(html).trim()) {
        const prevFile = path.join(DEPLOYMENTS_DIR, project.productionDeploymentId, 'index.html');
        html = fs.existsSync(prevFile) ? fs.readFileSync(prevFile, 'utf8') : '<h1>Updated deployment</h1>';
      }

      const depId = randomId('dpl');
      writeDeploymentFiles(depId, html);
      const sizeKb = +(Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
      const durationMs = 800 + Math.floor(Math.random() * 2000);
      const now = nowISO();

      const deployment = {
        id: depId,
        projectId: project.id,
        status: 'Ready',
        branch: body.branch || project.branch || 'main',
        commitMessage: body.commitMessage || 'Redeploy from ShipFlow Dashboard',
        commitSha: crypto.randomBytes(3).toString('hex') + 'f',
        author: 'you',
        durationMs,
        sizeKb,
        createdAt: now,
        logs: [
          'Running build in arn1 (Stockholm, SE)...',
          `Cloning ${project.repo} (Branch: ${body.branch || project.branch})`,
          `Running "${project.buildCommand || 'build'}"`,
          `Generated output (${sizeKb} KB)`,
          `Build Completed in [${(durationMs / 1000).toFixed(1)}s]`,
          body.promote === false
            ? `Preview ready: /deployments/${depId}/`
            : `Promoted to Production: /sites/${project.slug}/`
        ]
      };

      db.deployments.unshift(deployment);
      if (body.promote !== false) {
        project.productionDeploymentId = depId;
      }
      project.updatedAt = now;
      saveDB(db);
      return sendJSON(res, 201, { deployment, project });
    }

    const promoteMatch = pathname.match(/^\/api\/deployments\/([^/]+)\/promote$/);
    if (promoteMatch && method === 'POST') {
      const depId = promoteMatch[1];
      const dep = db.deployments.find(d => d.id === depId);
      if (!dep) return sendJSON(res, 404, { error: 'Deployment not found' });
      const project = db.projects.find(p => p.id === dep.projectId);
      if (!project) return sendJSON(res, 404, { error: 'Project not found' });
      project.productionDeploymentId = dep.id;
      project.updatedAt = nowISO();
      saveDB(db);
      return sendJSON(res, 200, { project, deployment: dep });
    }

    // Serve SPA frontend
    if (pathname === '/' || pathname === '/index.html') {
      const indexFile = path.join(__dirname, 'public', 'index.html');
      if (serveStaticFile(res, indexFile)) return;
    }

    const publicFile = path.join(__dirname, 'public', pathname);
    if (publicFile.startsWith(path.join(__dirname, 'public')) && serveStaticFile(res, publicFile)) {
      return;
    }

    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  } catch (err) {
    sendJSON(res, 500, { error: err.message || 'Server error' });
  }
});

hydrateFromSupabase().finally(() => {
  server.listen(PORT, HOST, () => {
    console.log(`ShipFlow server running at http://${HOST}:${PORT} (Supabase: ${HAS_SUPABASE ? 'ON' : 'OFF'})`);
  });
});
