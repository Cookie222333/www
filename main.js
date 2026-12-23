/* ============================================================
   4iw 主页模板 · 引擎
   骨架逻辑，一般不用改；改内容请编辑 config.js
   ============================================================ */
(function () {
'use strict';

/* ---------- 站点抬头 ---------- */
const S = CONFIG.site;
document.getElementById('siteName').textContent = S.name;
document.getElementById('siteSub').textContent = S.subtitle;
document.getElementById('accName').textContent = S.name;
document.getElementById('avatar').textContent = S.avatar;
document.title = S.name + ' · Minecraft 服务器';
document.documentElement.style.setProperty('--tint', S.tint);
document.querySelector('meta[name="theme-color"]').content = S.themeColor;

/* ---------- 弹窗 ---------- */
let pushed = false;
function openDlg(dlg) {
  if (!dlg) return;
  const cur = document.querySelector('dialog[open]');
  if (cur && cur !== dlg) cur.close();
  if (!document.querySelector('dialog[open]')) {
    try { history.pushState({ dlg: dlg.id }, '', '#' + dlg.id); pushed = true; }
    catch (e) { pushed = false; }
  }
  dlg.showModal();
}
function makeDialog(id, d) {
  const el = document.createElement('dialog');
  el.id = id;
  el.innerHTML = '<h2>' + d.title + '</h2>' + d.html +
                 '<button type="button" data-close>' + d.button + '</button>';
  document.body.appendChild(el);
  el.querySelectorAll('[data-close]').forEach(b => b.onclick = () => el.close());
  el.addEventListener('click', e => { if (e.target === el) el.close(); });
  el.addEventListener('close', () => { if (pushed) { pushed = false; history.back(); } });
  return el;
}
const dialogs = {};
Object.keys(CONFIG.dialogs).forEach(id => dialogs[id] = makeDialog(id, CONFIG.dialogs[id]));
const soon = makeDialog('soon', { title:'', html:'<p>这个页面还没开放。</p>', button:'返回' });

addEventListener('popstate', () => {
  pushed = false;
  const d = document.querySelector('dialog[open]');
  if (d) d.close();
});
addEventListener('load', () => {
  pushed = false;
  const d = document.getElementById(location.hash.slice(1));
  if (d && d.tagName === 'DIALOG') openDlg(d);
});

/* ---------- 磁贴 ---------- */
const grid = document.getElementById('grid');
const svg = name => '<svg viewBox="0 0 24 24">' + (ICONS[name] || '') + '</svg>';

function actionOf(t, el) {
  const a = t.action;
  if (!a) return;
  if (a.type === 'dialog') el.onclick = e => { e.preventDefault(); openDlg(dialogs[a.id] || soon); };
  else if (a.type === 'link') {
    const url = CONFIG.links[a.key];
    if (url) el.href = url;
    else { el.href = '#'; el.onclick = e => { e.preventDefault(); openDlg(soon); }; }
  }
}
function buildTile(t) {
  const isStatus = t.type === 'status';
  const el = document.createElement(isStatus ? 'div' : 'a');
  el.className = 't' + (isStatus ? ' w status autoback' : '');
  el.style.setProperty('--c', t.color);

  let front;
  if (isStatus) {
    front = '<span class="st">' +
      '<span class="st-main"><span class="dot checking" id="dot"></span>' +
      '<span style="min-width:0"><span class="ip" style="display:block">' + CONFIG.server.host + '</span>' +
      '<span class="meta" id="meta" style="display:block">正在查询服务器状态…</span></span></span>' +
      '<span class="st-act"><button class="copy" id="refresh">刷新状态</button>' +
      '<button class="copy" id="copyBtn">' + CONFIG.server.copyText + '</button></span></span>';
  } else {
    front = svg(t.icon) + '<span class="label">' + t.label + '</span>';
  }
  el.innerHTML = '<span class="roll"><span class="f">' + front + '</span>' +
                 '<span class="f b">' + (t.back || '') + '</span></span>';
  if (!isStatus) actionOf(t, el);
  return el;
}
CONFIG.groups.forEach(g => {
  const sec = document.createElement('section');
  sec.innerHTML = '<h2 class="gh">' + g.title + '</h2><div class="grid"></div>';
  g.tiles.forEach(t => {
    const el = buildTile(t);
    if (t.desc) {
      el.classList.add('w', 'wide');
      el.querySelector('.f').innerHTML = svg(t.icon) + '<span><b>' + t.label + '</b>' + t.desc + '</span>';
    }
    sec.lastChild.appendChild(el);
  });
  grid.appendChild(sec);
});
const tiles = [...grid.querySelectorAll('.t')];

/* ---------- 复制 IP ---------- */
const copyBtn = document.getElementById('copyBtn');
if (copyBtn) copyBtn.onclick = () => {
  navigator.clipboard.writeText(CONFIG.server.host).then(() => {
    copyBtn.textContent = '已复制!';
    setTimeout(() => copyBtn.textContent = CONFIG.server.copyText, 1500);
  }).catch(() => { copyBtn.textContent = '复制失败'; });
};

/* ---------- 服务器状态：主源 + 备用源，字段归一化 ---------- */
const STATUS_APIS = CONFIG.server.api ? [CONFIG.server.api] : [
  'https://api.mcsrvstat.us/3/' + encodeURIComponent(CONFIG.server.host),
  'https://api.mc-status.com/v1/status/java/' + encodeURIComponent(CONFIG.server.host)
];
function normalize(d) {
  if (!d || typeof d !== 'object') throw new Error('bad payload');
  const p = d.players || {};
  const ver = (typeof d.version === 'string' && d.version) ||
              (d.version && d.version.name) ||
              (d.protocol && d.protocol.name) || '未知版本';
  const lat = typeof d.latency === 'number' ? d.latency :
              typeof d.latencyMs === 'number' ? d.latencyMs : null;
  return { online: d.online === true, n: p.online, max: p.max, version: ver, latency: lat };
}
const dot = document.getElementById('dot');
const meta = document.getElementById('meta');
const refreshBtn = document.getElementById('refresh');
const setState = (kind, text) => { if (dot) dot.className = 'dot ' + kind; if (meta) meta.textContent = text; };

async function queryStatus() {
  if (!refreshBtn) return;
  refreshBtn.disabled = true;
  setState('checking', '正在查询服务器状态…');
  const t0 = performance.now();
  let data = null;
  for (const url of STATUS_APIS) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8000);
    try {
      const res = await fetch(url, { signal: ctrl.signal, cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      data = normalize(await res.json());
      clearTimeout(timer);
      break;
    } catch (e) { clearTimeout(timer); }
  }
  const ms = Math.round(performance.now() - t0);
  const latency = data && data.latency != null ? `延迟 ${data.latency}ms` : `接口响应 ${ms}ms`;
  if (data && data.online) {
    const time = new Date().toLocaleTimeString('zh-CN', { hour:'2-digit', minute:'2-digit', hour12:false });
    setState('online', `版本 ${data.version} · 在线 ${data.n ?? '?'} / ${data.max ?? '?'} · ${latency} · 更新于 ${time}`);
  } else if (data) {
    setState('offline', `服务器离线，或防火墙/代理屏蔽了状态查询 · ${latency}`);
  } else {
    setState('unknown', '状态接口暂时不可用（超时 / 网络受限 / 公共服务限流）。可填 server.api 用自建接口，或点「刷新状态」重试。');
  }
  refreshBtn.disabled = false;
}
if (refreshBtn) {
  refreshBtn.onclick = queryStatus;
  queryStatus();
  setInterval(queryStatus, CONFIG.server.refreshMs);
}

/* ---------- 背景：预加载 + 4K 校验 + 交叉淡入 ---------- */
const B = CONFIG.background;
let bgSlot = 1, bgIdx = 0;
const layers = [document.getElementById('bgA'), document.getElementById('bgB')];
// 首屏直出用配置里的第一张，保证 config 改了图片也对得上
layers[0].style.backgroundImage = `url("${B.images[0]}")`;
function loadBg() {
  if (!B.images.length) return;
  let tries = 0;
  const attempt = () => {
    if (tries >= B.images.length) return;      // 这一轮无达标图，保留当前背景
    const url = B.images[(bgIdx + tries) % B.images.length];
    tries++;
    const img = new Image();
    const timer = setTimeout(() => { img.src = ''; attempt(); }, 9000);
    img.onload = () => {
      clearTimeout(timer);
      const w = img.naturalWidth, h = img.naturalHeight;
      if (w < B.minWidth || w / h < B.minRatio) { attempt(); return; }
      const next = layers[bgSlot];
      next.style.backgroundImage = `url("${url}")`;
      next.classList.add('on');
      layers[1 - bgSlot].classList.remove('on');
      bgSlot = 1 - bgSlot;
      bgIdx = (bgIdx + tries) % B.images.length;
    };
    img.onerror = () => { clearTimeout(timer); attempt(); };
    img.src = url;
  };
  attempt();
}
loadBg();
setInterval(loadBg, B.rotateMs);
addEventListener('pointermove', e => {
  document.documentElement.style.setProperty('--parallax', ((e.clientX / innerWidth - .5) * 10).toFixed(1) + 'px');
}, { passive:true });

/* ---------- 铺平布局 ---------- */
function fit() {
  const vw = innerWidth;
  const u = vw >= 1600 ? 104 : vw <= 920 ? Math.min(84, (vw - 58) / 4) : 96;
  document.documentElement.style.setProperty('--u', u + 'px');
}
fit();
addEventListener('resize', fit);

/* ---------- Win8.1 入场与动态磁贴慢轮播 ---------- */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reduce) {
  tiles.forEach((t, i) => {
    t.style.animationDelay = (i * 55) + 'ms';
    t.addEventListener('animationend', () => { t.style.animation = 'none'; }, { once:true });
  });
  const SLIDE_MS = 900;
  tiles.filter(t => !t.classList.contains('wide')).forEach((t, i) => {
    const info   = t.classList.contains('autoback');
    const period = info ? 45000 + Math.random() * 7000 : 30000 + Math.random() * 8000;
    const back   = info ? 2400 : 8000 + Math.random() * 4000;
    const phase  = i * (period / tiles.length);
    function schedule(delay) {
      setTimeout(() => {
        t.classList.add('up');
        setTimeout(() => t.classList.remove('up'), back + SLIDE_MS);
        schedule(period);
      }, delay);
    }
    schedule(phase + 800);
  });
}

function tick() {
  const d = new Date();
  document.getElementById('clk').textContent = d.toLocaleTimeString('zh-CN', { hour:'2-digit', minute:'2-digit', hour12:false });
  document.getElementById('day').textContent = d.toLocaleDateString('zh-CN', { month:'long', day:'numeric', weekday:'long' });
}
tick();
setInterval(tick, 1000);
})();

/* 磁贴依次入场 */
document.querySelectorAll('.t').forEach((t, i) => t.style.setProperty('--i', i));
