const API = '';
const MAP_BOUNDS = {
  minX: -4000, maxX: 4000,
  minY: -4000, maxY: 8000
};

let token = localStorage.getItem('cloudshield_token');
let selectedPlayerId = null;
let dashboardState = { players: [], detections: [], reports: [] };

const els = {
  loginView: document.getElementById('loginView'),
  panelView: document.getElementById('panelView'),
  loginForm: document.getElementById('loginForm'),
  onlineCount: document.getElementById('onlineCount'),
  playersList: document.getElementById('playersList'),
  detectionsList: document.getElementById('detectionsList'),
  reportsList: document.getElementById('reportsList'),
  replayLog: document.getElementById('replayLog'),
  replayBtn: document.getElementById('replayBtn'),
  logoutBtn: document.getElementById('logoutBtn'),
  mapCanvas: document.getElementById('mapCanvas'),
  reportForm: document.getElementById('reportForm')
};

const ctx = els.mapCanvas.getContext('2d');
const mapImg = new Image();
mapImg.crossOrigin = 'anonymous';
mapImg.src = 'https://i.imgur.com/l7X6bYF.jpeg';

function toCanvas(pos) {
  const x = ((pos.x - MAP_BOUNDS.minX) / (MAP_BOUNDS.maxX - MAP_BOUNDS.minX)) * els.mapCanvas.width;
  const y = els.mapCanvas.height - ((pos.y - MAP_BOUNDS.minY) / (MAP_BOUNDS.maxY - MAP_BOUNDS.minY)) * els.mapCanvas.height;
  return { x, y };
}

function drawMap(players = []) {
  ctx.clearRect(0, 0, els.mapCanvas.width, els.mapCanvas.height);
  if (mapImg.complete) {
    ctx.globalAlpha = 0.85;
    ctx.drawImage(mapImg, 0, 0, els.mapCanvas.width, els.mapCanvas.height);
  }
  ctx.globalAlpha = 1;

  for (const player of players) {
    if (!player.position) continue;
    const p = toCanvas(player.position);
    ctx.beginPath();
    ctx.fillStyle = player.id === selectedPlayerId ? '#ff4d4d' : '#4f8cff';
    ctx.arc(p.x, p.y, player.id === selectedPlayerId ? 7 : 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function renderList(listEl, items, format) {
  listEl.innerHTML = items.map(format).join('') || '<li>Nenhum dado</li>';
}

async function login(username, password) {
  const res = await fetch(`${API}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Falha no login');
  token = data.token;
  localStorage.setItem('cloudshield_token', token);
}

async function authFetch(path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(options.headers || {})
    }
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Erro de API');
  return data;
}

async function refreshDashboard() {
  if (!token) return;
  const data = await authFetch('/api/panel/dashboard');
  dashboardState = data;
  els.onlineCount.textContent = data.onlinePlayers;

  renderList(els.playersList, data.players, (p) =>
    `<li><button data-player="${p.id}">#${p.id} ${p.name}</button><br/>Flags: ${p.flags || 0}
      <button data-action="kick" data-player="${p.id}">Kick</button>
      <button data-action="ban" data-player="${p.id}">Ban</button>
    </li>`
  );
  renderList(els.detectionsList, data.detections.slice(-20).reverse(), (d) =>
    `<li>#${d.player.id} ${d.player.name} - ${d.reason} (F:${d.totalFlags})</li>`
  );
  renderList(els.reportsList, data.reports.slice(-20).reverse(), (r) =>
    `<li>#${r.playerId} ${r.title}<br/>${r.description}</li>`
  );

  drawMap(data.players);
}

async function loadReplay() {
  if (!selectedPlayerId) return;
  const data = await authFetch(`/api/panel/replay/${selectedPlayerId}`);
  renderList(els.replayLog, data.replay.slice(-30).reverse(), (p) =>
    `<li>x:${p.x.toFixed(1)} y:${p.y.toFixed(1)} z:${p.z.toFixed(1)} s:${p.speed.toFixed(1)}</li>`
  );

  drawMap(dashboardState.players);
  const points = data.replay.map(toCanvas);
  ctx.strokeStyle = '#59ff9f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  points.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
  ctx.stroke();
}

function showPanel() {
  els.loginView.classList.add('hidden');
  els.panelView.classList.remove('hidden');
  refreshDashboard();
  setInterval(() => refreshDashboard().catch(console.error), 2000);

  const socket = io();
  ['player:update', 'player:movement', 'detection:new', 'player:disconnect', 'panel:report'].forEach((evt) => {
    socket.on(evt, () => refreshDashboard().catch(console.error));
  });
}

els.loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    await login(document.getElementById('username').value, document.getElementById('password').value);
    showPanel();
  } catch (err) {
    alert(err.message);
  }
});

els.logoutBtn.addEventListener('click', () => {
  localStorage.removeItem('cloudshield_token');
  location.reload();
});

els.playersList.addEventListener('click', async (e) => {
  const playerId = Number(e.target.dataset.player);
  if (!playerId) return;

  selectedPlayerId = playerId;

  if (e.target.dataset.action) {
    const type = e.target.dataset.action;
    await authFetch('/api/panel/actions', {
      method: 'POST',
      body: JSON.stringify({
        serverId: 'main-fivem-01',
        playerId,
        type,
        reason: `Ação ${type} via painel`
      })
    });
  }

  drawMap(dashboardState.players);
});

els.replayBtn.addEventListener('click', () => loadReplay().catch(console.error));

els.reportForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  await authFetch('/api/panel/reports', {
    method: 'POST',
    body: JSON.stringify({
      playerId: Number(document.getElementById('reportPlayerId').value),
      title: document.getElementById('reportTitle').value,
      description: document.getElementById('reportDescription').value
    })
  });
  e.target.reset();
  refreshDashboard();
});

if (token) showPanel();
