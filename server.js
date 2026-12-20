const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const HOST = '0.0.0.0';
const DATA_DIR = path.join(__dirname, 'data');
const DEPLOYMENTS_DIR = path.join(__dirname, 'deployments');
const DB_FILE = path.join(DATA_DIR, 'db.json');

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
      return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    } catch {}
  }
  const templates = getStarterTemplates();
  const d1 = randomId('dpl');
  const d2 = randomId('dpl');
  const d3 = randomId('dpl');

  writeDeploymentFiles(d1, templates.landing.html);
  writeDeploymentFiles(d2, templates.portfolio.html);
  writeDeploymentFiles(d3, templates.counter.html);

  const initial = {
    projects: [
      {
        id: 'prj_novacloud',
        name: 'novacloud-web',
        slug: 'novacloud-web',
        framework: 'Next.js',
        repo: 'alex/novacloud-web',
        branch: 'main',
        buildCommand: 'npm run build',
        outputDir: '.next',
        rootDir: './',
        domains: ['novacloud.shipflow.app'],
        envVars: [
          { key: 'NEXT_PUBLIC_API_URL', value: 'https://api.novacloud.io', env: 'Production' },
          { key: 'ANALYTICS_KEY', value: 'sf_live_9821a', env: 'Production' }
        ],
        productionDeploymentId: d1,
        hits: 1284,
        createdAt: new Date(Date.now() - 86400000 * 6).toISOString(),
        updatedAt: new Date(Date.now() - 3600000 * 2).toISOString()
      },
      {
        id: 'prj_portfolio',
        name: 'dev-portfolio',
        slug: 'dev-portfolio',
        framework: 'HTML / CSS',
        repo: 'alex/portfolio',
        branch: 'main',
        buildCommand: 'none',
        outputDir: 'dist',
        rootDir: './',
        domains: ['alex.shipflow.app'],
        envVars: [],
        productionDeploymentId: d2,
        hits: 432,
        createdAt: new Date(Date.now() - 86400000 * 14).toISOString(),
        updatedAt: new Date(Date.now() - 86400000 * 1).toISOString()
      },
      {
        id: 'prj_counter',
        name: 'counter-app',
        slug: 'counter-app',
        framework: 'Vite',
        repo: 'alex/counter-demo',
        branch: 'feat/ui',
        buildCommand: 'vite build',
        outputDir: 'dist',
        rootDir: './',
        domains: ['counter.shipflow.app'],
        envVars: [{ key: 'VITE_MODE', value: 'production', env: 'Preview' }],
        productionDeploymentId: d3,
        hits: 97,
        createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
        updatedAt: new Date(Date.now() - 60000 * 40).toISOString()
      }
    ],
    deployments: [
      {
        id: d1,
        projectId: 'prj_novacloud',
        status: 'Ready',
        branch: 'main',
        commitMessage: 'feat: обновлена секция тарифов и hero-блок',
        commitSha: 'a4f912c',
        author: 'alex',
        durationMs: 4200,
        sizeKb: 18.4,
        createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
        logs: [
          'Running build in fra1 (Frankfurt, DE)...',
          'Cloning github.com/alex/novacloud-web (Branch: main, Commit: a4f912c)',
          'Installing dependencies...',
          'added 124 packages in 1.8s',
          'Running "npm run build"',
          'Compiled successfully in 1.9s',
          'Collecting page data...',
          'Generating static pages (4/4)',
          'Build Completed in /shipflow/output [4.2s]',
          'Deployment ready: /sites/novacloud-web/'
        ]
      },
      {
        id: d2,
        projectId: 'prj_portfolio',
        status: 'Ready',
        branch: 'main',
        commitMessage: 'chore: добавлен проект ShipFlow CLI',
        commitSha: '8c11b02',
        author: 'alex',
        durationMs: 1100,
        sizeKb: 6.2,
        createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
        logs: [
          'Running build in fra1 (Frankfurt, DE)...',
          'Detected static HTML/CSS site',
          'Uploading 1 asset (6.2 KB)...',
          'Build Completed in [1.1s]',
          'Deployment ready: /sites/dev-portfolio/'
        ]
      },
      {
        id: d3,
        projectId: 'prj_counter',
        status: 'Ready',
        branch: 'feat/ui',
        commitMessage: 'style: улучшен контраст кнопок',
        commitSha: 'e09d441',
        author: 'alex',
        durationMs: 2400,
        sizeKb: 4.8,
        createdAt: new Date(Date.now() - 60000 * 40).toISOString(),
        logs: [
          'Running build in arn1 (Stockholm, SE)...',
          'Running "vite build"',
          'dist/index.html   4.8 kB',
          '✓ built in 2.40s',
          'Deployment ready: /sites/counter-app/'
        ]
      }
    ]
  };
  saveDB(initial);
  return initial;
}

function saveDB(db) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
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

  // Live deployed sites: /sites/<slug>/
  if (pathname.startsWith('/sites/')) {
    const slug = pathname.split('/')[2];
    const project = db.projects.find(p => p.slug === slug);
    if (!project) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end('<h1>404 — Проект не найден</h1>');
      return;
    }
    const depId = project.productionDeploymentId;
    const file = path.join(DEPLOYMENTS_DIR, depId, 'index.html');
    project.hits = (project.hits || 0) + 1;
    saveDB(db);
    if (!serveStaticFile(res, file)) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Deployment files not found');
    }
    return;
  }

  // Preview deployment by ID: /deployments/<depId>/
  if (pathname.startsWith('/deployments/')) {
    const depId = pathname.split('/')[2];
    const file = path.join(DEPLOYMENTS_DIR, depId, 'index.html');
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

    if (pathname === '/api/templates' && method === 'GET') {
      return sendJSON(res, 200, getStarterTemplates());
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
      writeDeploymentFiles(depId, html);

      const sizeKb = +(Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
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

server.listen(PORT, HOST, () => {
  console.log(`ShipFlow server running at http://${HOST}:${PORT}`);
});
