/* ═══════════════════════════════════════════════
   DEXTER — MAIN APP SCRIPT
   Three.js Particles · Charts · Demo · Animations
═══════════════════════════════════════════════ */

'use strict';

// ── THEME ────────────────────────────────────────
const themeToggle = document.getElementById('themeToggle');
const html = document.documentElement;
let isDark = true;

themeToggle?.addEventListener('click', () => {
  isDark = !isDark;
  html.setAttribute('data-theme', isDark ? 'dark' : 'light');
  themeToggle.querySelector('.theme-icon').textContent = isDark ? '◐' : '○';
  redrawCharts();
});

// ── NAV SCROLL ───────────────────────────────────
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav?.classList.toggle('scrolled', window.scrollY > 20);
});

// ── AOS (Animate on Scroll) ──────────────────────
const aosObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) e.target.classList.add('aos-animate');
  });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('[data-aos]').forEach(el => aosObserver.observe(el));

// ── COUNTER ANIMATION ────────────────────────────
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target;
    const target = parseInt(el.dataset.count);
    if (isNaN(target)) return;
    let cur = 0;
    const step = Math.ceil(target / 30);
    const t = setInterval(() => {
      cur = Math.min(cur + step, target);
      el.textContent = cur;
      if (cur >= target) clearInterval(t);
    }, 40);
    counterObserver.unobserve(el);
  });
}, { threshold: 0.5 });

document.querySelectorAll('[data-count]').forEach(el => counterObserver.observe(el));

// ── COPY BUTTONS ─────────────────────────────────
document.querySelectorAll('.copy-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const text = btn.dataset.copy;
    navigator.clipboard.writeText(text).then(() => {
      btn.textContent = '✓ 已复制';
      btn.classList.add('copied');
      setTimeout(() => {
        btn.textContent = '复制';
        btn.classList.remove('copied');
      }, 2000);
    });
  });
});

// ── MARKET TICKER ────────────────────────────────
const TICKER_DATA = [
  { s: 'AAPL',  p: '$189.30',  c: '+2.34%', up: true  },
  { s: 'NVDA',  p: '$875.40',  c: '+1.82%', up: true  },
  { s: 'MSFT',  p: '$415.20',  c: '-0.51%', up: false },
  { s: 'GOOG',  p: '$178.50',  c: '+3.12%', up: true  },
  { s: 'AMZN',  p: '$198.70',  c: '+0.87%', up: true  },
  { s: 'META',  p: '$512.40',  c: '+2.15%', up: true  },
  { s: 'TSLA',  p: '$248.60',  c: '-1.20%', up: false },
  { s: 'BRK.B', p: '$423.80',  c: '+0.34%', up: true  },
  { s: 'BTC',   p: '$97,420',  c: '+4.22%', up: true  },
  { s: 'ETH',   p: '$3,840',   c: '-1.18%', up: false },
  { s: 'SPY',   p: '$524.10',  c: '+0.93%', up: true  },
  { s: 'QQQ',   p: '$441.20',  c: '+1.21%', up: true  },
];

function buildTicker() {
  const track = document.getElementById('tickerTrack');
  if (!track) return;
  const doubled = [...TICKER_DATA, ...TICKER_DATA];
  track.innerHTML = doubled.map(t => `
    <div class="ticker-item">
      <span class="t-symbol">${t.s}</span>
      <span class="t-price">${t.p}</span>
      <span class="t-change ${t.up ? 'up' : 'down'}">${t.c}</span>
    </div>`).join('');
}
buildTicker();

// ── THREE.JS HERO CANVAS ─────────────────────────
(function initHeroParticles() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas || !window.THREE) return;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(canvas.offsetWidth, canvas.offsetHeight);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, canvas.offsetWidth / canvas.offsetHeight, 0.1, 1000);
  camera.position.z = 80;

  // Particles
  const COUNT = 1200;
  const positions = new Float32Array(COUNT * 3);
  const velocities = [];

  for (let i = 0; i < COUNT; i++) {
    positions[i * 3]     = (Math.random() - 0.5) * 200;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 120;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 80;
    velocities.push({ x: (Math.random() - 0.5) * 0.02, y: (Math.random() - 0.5) * 0.01 });
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const mat = new THREE.PointsMaterial({
    size: 0.6,
    color: 0x6366f1,
    transparent: true,
    opacity: 0.6,
    sizeAttenuation: true,
  });

  const particles = new THREE.Points(geo, mat);
  scene.add(particles);

  // Grid lines
  const lineMat = new THREE.LineBasicMaterial({ color: 0x6366f1, transparent: true, opacity: 0.06 });
  for (let i = -10; i <= 10; i += 2) {
    const h = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-100, i * 6, -20), new THREE.Vector3(100, i * 6, -20)
    ]);
    const v = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(i * 10, -60, -20), new THREE.Vector3(i * 10, 60, -20)
    ]);
    scene.add(new THREE.Line(h, lineMat));
    scene.add(new THREE.Line(v, lineMat));
  }

  let mouse = { x: 0, y: 0 };
  document.addEventListener('mousemove', e => {
    mouse.x = (e.clientX / window.innerWidth - 0.5) * 0.3;
    mouse.y = (e.clientY / window.innerHeight - 0.5) * 0.2;
  });

  let frame = 0;
  function animate() {
    requestAnimationFrame(animate);
    frame++;

    const pos = geo.attributes.position.array;
    for (let i = 0; i < COUNT; i++) {
      pos[i * 3]     += velocities[i].x;
      pos[i * 3 + 1] += velocities[i].y;
      if (Math.abs(pos[i * 3]) > 100) velocities[i].x *= -1;
      if (Math.abs(pos[i * 3 + 1]) > 60) velocities[i].y *= -1;
    }
    geo.attributes.position.needsUpdate = true;

    camera.position.x += (mouse.x * 10 - camera.position.x) * 0.05;
    camera.position.y += (-mouse.y * 6 - camera.position.y) * 0.05;
    particles.rotation.y = frame * 0.0003;

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    const w = canvas.offsetWidth, h = canvas.offsetHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });
})();

// ── CTA CANVAS PARTICLES ─────────────────────────
(function initCtaParticles() {
  const canvas = document.getElementById('ctaCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const pts = Array.from({ length: 80 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    vx: (Math.random() - 0.5) * 0.4,
    vy: (Math.random() - 0.5) * 0.4,
    r: Math.random() * 2 + 0.5,
  }));

  function draw() {
    requestAnimationFrame(draw);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const dark = html.getAttribute('data-theme') === 'dark';
    ctx.fillStyle = dark ? 'rgba(5,5,8,0.95)' : 'rgba(79,70,229,0.05)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    pts.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
      if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(99,102,241,0.5)';
      ctx.fill();
    });

    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 100) {
          ctx.beginPath();
          ctx.moveTo(pts[i].x, pts[i].y);
          ctx.lineTo(pts[j].x, pts[j].y);
          ctx.strokeStyle = `rgba(99,102,241,${0.15 * (1 - dist / 100)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
  }
  draw();
})();

// ── HERO TERMINAL ANIMATION ──────────────────────
(function animateHeroTerminal() {
  const el = document.getElementById('termThinking');
  if (!el) return;

  const steps = [
    { text: '🤔 分析查询: NVDA内在价值...', delay: 1200, cls: 'dim' },
    { text: '⚡ get_financials("NVDA cash flow")', delay: 600, cls: 'dim' },
    { text: '✅ FCF: $4.7B→$27.4B (5年)', delay: 800, cls: '' },
    { text: '⚡ skill("dcf-valuation", "NVDA")', delay: 600, cls: 'dim' },
    { text: '✅ DCF完成: WACC=9.8%, 公平价$892', delay: 900, cls: '' },
    { text: '💬 当前价$875，接近公允价值，安全边际偏低<span class="term-cursor"></span>', delay: 0, cls: '' },
  ];

  let i = 0;
  function next() {
    if (i >= steps.length) return;
    const s = steps[i++];
    const line = document.createElement('div');
    line.className = `term-line ${s.cls}`;
    line.innerHTML = s.text;
    el.appendChild(line);
    el.parentElement.scrollTop = el.parentElement.scrollHeight;
    if (i < steps.length) setTimeout(next, s.delay);
  }
  setTimeout(next, 2000);
})();

// ── GAUGE CANVAS ─────────────────────────────────
function drawGauge(value = 2.0) {
  const canvas = document.getElementById('gaugeCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const cx = 100, cy = 100, r = 70;

  ctx.clearRect(0, 0, 200, 120);

  // Background arc
  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.PI, 0);
  ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.stroke();

  // Value arc (normalize -30% to +30%)
  const norm = Math.max(-1, Math.min(1, value / 30));
  const endAngle = Math.PI + norm * Math.PI;
  const gradient = ctx.createLinearGradient(cx - r, cy, cx + r, cy);

  if (value >= 0) {
    gradient.addColorStop(0, '#6366f1');
    gradient.addColorStop(1, '#22d3a0');
  } else {
    gradient.addColorStop(0, '#f87171');
    gradient.addColorStop(1, '#fb923c');
  }

  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.PI, endAngle);
  ctx.strokeStyle = gradient;
  ctx.lineWidth = 12;
  ctx.stroke();

  // Needle
  const needleAngle = Math.PI + norm * Math.PI;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(needleAngle) * 58, cy + Math.sin(needleAngle) * 58);
  ctx.strokeStyle = '#818cf8';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, 6, 0, Math.PI * 2);
  ctx.fillStyle = '#818cf8';
  ctx.fill();

  // Labels
  ctx.fillStyle = isDark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.3)';
  ctx.font = '11px Inter';
  ctx.textAlign = 'center';
  ctx.fillText('低估', cx - 56, cy + 18);
  ctx.fillText('高估', cx + 56, cy + 18);
}

// ── PRICE CHART ───────────────────────────────────
function drawPriceChart() {
  const canvas = document.getElementById('priceChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  // Fake NVDA price data (30 points)
  const data = [620,635,628,645,658,672,680,665,670,690,705,715,
                708,720,735,748,760,755,770,785,795,780,800,815,
                828,840,835,852,868,875];

  const min = Math.min(...data) * 0.98;
  const max = Math.max(...data) * 1.02;

  // Grid
  ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 5; i++) {
    const y = H * 0.1 + (H * 0.8 / 4) * i;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }

  // Gradient fill
  const grd = ctx.createLinearGradient(0, 0, 0, H);
  grd.addColorStop(0, 'rgba(99,102,241,0.3)');
  grd.addColorStop(1, 'rgba(99,102,241,0)');

  ctx.beginPath();
  data.forEach((v, i) => {
    const x = (i / (data.length - 1)) * W;
    const y = H * 0.9 - ((v - min) / (max - min)) * H * 0.8;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  });
  ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
  ctx.fillStyle = grd; ctx.fill();

  // Line
  const lineGrd = ctx.createLinearGradient(0, 0, W, 0);
  lineGrd.addColorStop(0, '#6366f1');
  lineGrd.addColorStop(1, '#22d3a0');
  ctx.beginPath();
  data.forEach((v, i) => {
    const x = (i / (data.length - 1)) * W;
    const y = H * 0.9 - ((v - min) / (max - min)) * H * 0.8;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  });
  ctx.strokeStyle = lineGrd; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.stroke();

  // Last dot
  const lx = W, ly = H * 0.9 - ((data[data.length - 1] - min) / (max - min)) * H * 0.8;
  ctx.beginPath(); ctx.arc(lx - 2, ly, 5, 0, Math.PI * 2);
  ctx.fillStyle = '#22d3a0'; ctx.fill();
  ctx.beginPath(); ctx.arc(lx - 2, ly, 9, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(34,211,160,0.2)'; ctx.fill();
}

function redrawCharts() {
  setTimeout(() => { drawGauge(2.0); drawPriceChart(); }, 50);
}

// Draw on load
window.addEventListener('load', () => { drawGauge(2.0); drawPriceChart(); });

// ── PERIOD TABS ───────────────────────────────────
document.querySelectorAll('.ptab').forEach(tab => {
  tab.addEventListener('click', function () {
    document.querySelectorAll('.ptab').forEach(t => t.classList.remove('active'));
    this.classList.add('active');
    drawPriceChart(); // Would swap data in real impl
  });
});

// ── FEATURE DEMO ANIMATION ────────────────────────
const demoSteps = document.querySelectorAll('.demo-step');
let stepIdx = 0;
setInterval(() => {
  demoSteps.forEach(s => s.classList.remove('active'));
  demoSteps[stepIdx % demoSteps.length]?.classList.add('active');
  stepIdx++;
}, 1200);

// ── BRAIN FLOW ANIMATION ─────────────────────────
(function animateBrainFlow() {
  const tools = document.querySelectorAll('.node-tool');
  const nodes = [
    document.getElementById('flowInput'),
    document.getElementById('flowPlanner'),
    ...tools,
    document.getElementById('flowReflect'),
    document.getElementById('flowOutput'),
  ].filter(Boolean);

  let i = 0;
  function pulse() {
    nodes.forEach(n => n.classList.remove('active'));
    nodes[i % nodes.length]?.classList.add('active');
    i++;
    setTimeout(pulse, 800);
  }
  setTimeout(pulse, 500);
})();

// ── SCRATCHPAD LIVE ANIMATION ────────────────────
(function animateScratchpad() {
  const body = document.getElementById('scratchpadBody');
  if (!body) return;
  const newEntries = [
    { cls: 'tool-start', type: '⚡ tool_start', text: 'get_market_data("NVDA price snapshot")', isCode: true },
    { cls: 'tool-result', type: '✅ tool_result', text: '当前价: $875.40, 市值: $2.15T, 今日涨幅: +1.82%', isCode: false },
    { cls: 'thinking', type: '🤔 thinking', text: '价格处于公允价值附近，安全边际不足15%。对风险厌恶型投资者建议观望。', isCode: false },
  ];
  let i = 0;
  const spObserver = new IntersectionObserver(entries => {
    if (!entries[0].isIntersecting) return;
    function addEntry() {
      if (i >= newEntries.length) { i = 0; body.innerHTML = ''; return setTimeout(addEntry, 3000); }
      const e = newEntries[i++];
      const div = document.createElement('div');
      div.className = `sp-entry ${e.cls}`;
      div.innerHTML = `<span class="sp-type">${e.type}</span>` +
        (e.isCode ? `<code>${e.text}</code>` : `<p>${e.text}</p>`);
      div.style.opacity = '0';
      div.style.transform = 'translateY(10px)';
      body.appendChild(div);
      body.scrollTop = body.scrollHeight;
      requestAnimationFrame(() => {
        div.style.transition = 'all 0.4s';
        div.style.opacity = '1';
        div.style.transform = 'translateY(0)';
      });
      setTimeout(addEntry, 1800);
    }
    setTimeout(addEntry, 1000);
    spObserver.disconnect();
  }, { threshold: 0.3 });
  spObserver.observe(body);
})();

// ── INTERACTIVE DEMO ──────────────────────────────
const DEMO_SCENARIOS = [
  {
    query: "AAPL的内在价值是多少？",
    steps: [
      { type: 'thinking', text: '需要获取苹果5年现金流数据，然后运行DCF估值...' },
      { type: 'tool', text: 'memory_search("AAPL user preference risk tolerance")' },
      { type: 'result', text: '用户偏好: 价值投资, 风险中低, 持有苹果股票' },
      { type: 'tool', text: 'get_financials("AAPL annual cash flow 5 years")' },
      { type: 'result', text: 'FCF历史: $73.4B → $92.9B → $99.6B → $107.0B → $108.8B' },
      { type: 'thinking', text: 'FCF CAGR约10.3%，稳定增长。应用15%保守折扣→8.8%增长率...' },
      { type: 'tool', text: 'skill("dcf-valuation", ticker="AAPL")' },
      { type: 'result', text: 'DCF完成 | WACC=9.1% | 增长率=8.8% | 公允价值=$208/股' },
      { type: 'tool', text: 'get_market_data("AAPL price snapshot")' },
      { type: 'result', text: '当前价格: $189.30 | 市值: $2.89T | P/E: 31.2x' },
      { type: 'answer', text: '**苹果 (AAPL) DCF估值分析**\n\n公允价值: **$198–$224/股** (中值 $208)\n当前价格: $189.30\n**折价: 9.1%** → 具备一定安全边际\n\nWACC: 9.1% | 5年增长: 8.8% | 终值增长: 2.5%\n\n敏感性区间: $182 (悲观) → $241 (乐观)\n\n结论: 当前价格低于公允价值，苹果强大的现金流和回购计划为长期投资者提供支撑。' },
    ],
    tools: ['tt-memory', 'tt-financials', 'tt-skill', 'tt-market'],
  },
  {
    query: "比较MSFT和GOOG的盈利能力",
    steps: [
      { type: 'thinking', text: '需要对比两家公司的关键盈利指标: 毛利率, 净利润率, ROE, ROIC...' },
      { type: 'tool', text: 'get_financials("MSFT GOOG profitability metrics comparison")' },
      { type: 'result', text: 'MSFT净利润率36.4% | GOOG净利润率24.0%' },
      { type: 'tool', text: 'get_financials("MSFT GOOG ROE ROIC revenue growth")' },
      { type: 'result', text: 'MSFT ROE=38% ROIC=29% | GOOG ROE=31% ROIC=26%' },
      { type: 'thinking', text: 'MSFT各项指标略优，但GOOG估值更低，需要对比PE和FCF收益率...' },
      { type: 'tool', text: 'get_market_data("MSFT GOOG valuation metrics")' },
      { type: 'result', text: 'MSFT P/E=35x FCF收益率=2.7% | GOOG P/E=23x FCF收益率=4.1%' },
      { type: 'answer', text: '**微软 vs 谷歌盈利能力对比**\n\n| 指标 | MSFT | GOOG |\n|---|---|---|\n| 净利润率 | **36.4%** | 24.0% |\n| ROE | **38%** | 31% |\n| ROIC | **29%** | 26% |\n| P/E | 35x | **23x** |\n| FCF收益率 | 2.7% | **4.1%** |\n\n**结论:** MSFT盈利质量略高，但GOOG估值更具吸引力。价值投资者可能偏好GOOG，成长投资者可能偏好MSFT的云业务护城河。' },
    ],
    tools: ['tt-financials', 'tt-financials', 'tt-market'],
  },
  {
    query: "PE低于15且ROE高于20%的股票",
    steps: [
      { type: 'thinking', text: '这是股票筛选任务。需要使用stock_screener工具按PE和ROE标准筛选...' },
      { type: 'tool', text: 'stock_screener({ pe_ratio: {max:15}, roe: {min:0.20}, limit:20 })' },
      { type: 'result', text: '找到23只候选股票，按ROE排序...' },
      { type: 'thinking', text: '筛选结果需要进一步验证质量，排除周期性行业的暂时高ROE...' },
      { type: 'tool', text: 'get_financials("BRK.B JPM BAC V key metrics")' },
      { type: 'result', text: 'BRK.B: PE=12.4 ROE=24% | JPM: PE=11.8 ROE=18% | V: PE=14.6 ROE=52%' },
      { type: 'answer', text: '**价值筛选结果: PE<15 & ROE>20%**\n\n头部候选 (按质量综合评分):\n\n**1. V (Visa)** — PE 14.6x, ROE 52%, 资产轻, 护城河极宽\n**2. BRK.B** — PE 12.4x, ROE 24%, 分散化, Buffett背书\n**3. BAC** — PE 13.2x, ROE 21%, 利率敏感, 需关注信贷周期\n**4. JPM** — PE 11.8x, ROE 18%(接近阈值), 行业最强执行\n\n注意: 金融股ROE受杠杆影响，需结合有形账面价值回报率(ROTCE)综合判断。' },
    ],
    tools: ['tt-screen', 'tt-financials'],
  },
  {
    query: "NVDA最新10-K的主要风险",
    steps: [
      { type: 'thinking', text: '需要读取NVDA最新的10-K年报，提取风险因素部分...' },
      { type: 'tool', text: 'read_filings({ ticker:"NVDA", form_type:"10-K", items:["1A"] })' },
      { type: 'result', text: '读取10-K风险因素部分 (34页)，正在提取关键风险...' },
      { type: 'thinking', text: '风险集中在：出口管制、竞争加剧、供应链集中度、估值过高预期风险...' },
      { type: 'tool', text: 'web_search("NVDA export controls China AI chip 2026")' },
      { type: 'result', text: '最新: 美国扩大AI芯片出口限制，NVDA H20中国销售受限...' },
      { type: 'answer', text: '**NVIDIA 10-K 主要风险因素**\n\n**🔴 高危风险:**\n• **出口管制** — 美国对华AI芯片限制持续升级，H20销售受威胁。FY2025中国营收占比约15%\n• **客户集中度** — 前10大客户贡献>50%收入，大客户砍单风险高\n\n**🟡 中危风险:**\n• **竞争加剧** — AMD MI300X、谷歌TPU、亚马逊Trainium快速追赶\n• **供应链集中** — 先进制程依赖台积电，地缘政治风险敞口\n• **估值风险** — 当前PE 48x，远高于历史均值，AI支出放缓将重创估值\n\n**建议:** 密切跟踪出口政策变化和数据中心资本支出指引。' },
    ],
    tools: ['tt-filings', 'tt-web'],
  },
  {
    query: "AI芯片行业的竞争格局分析",
    steps: [
      { type: 'thinking', text: '需要综合分析AI芯片行业：市场份额、技术差距、竞争者路线图...' },
      { type: 'tool', text: 'web_search("AI chip market share NVDA AMD Intel 2026 analysis")' },
      { type: 'result', text: 'NVDA GPU市场份额约80%+，AMD快速增长，定制芯片(TPU/Trainium)崛起...' },
      { type: 'tool', text: 'get_financials("NVDA AMD INTC revenue growth margin comparison")' },
      { type: 'result', text: 'NVDA营收增长122% | AMD增长24% | INTC下降3%' },
      { type: 'tool', text: 'web_search("Google TPU Amazon Trainium Microsoft custom AI chip 2026")' },
      { type: 'result', text: '超大规模云厂商加速定制芯片研发，预计2027年内部使用量达30%+...' },
      { type: 'thinking', text: 'NVDA短期垄断地位稳固，但中长期面临软件生态迁移成本下降的风险...' },
      { type: 'answer', text: '**AI芯片行业竞争格局分析 (2026)**\n\n**当前格局:**\n• NVDA: ~80% GPU市场份额，CUDA生态护城河极深\n• AMD: MI300X份额约12%，性价比路线，差距缩小中\n• 英特尔: Gaudi 3落后，重组中，短期不构成威胁\n\n**新兴颠覆力量:**\n• 谷歌 TPU v5: 内部工作负载替代率持续提升\n• 亚马逊 Trainium: 已用于Claude模型训练\n• 苹果自研芯片: 边缘AI推理市场\n\n**3年展望:**\n NVDA护城河来自CUDA软件生态，非硬件本身。随着PyTorch等框架提升可移植性，竞争或于2027-28年实质化。\n\n**投资含义:** NVDA短期盈利可见度高，但需警惕估值定价了"永久垄断"的可能性。' },
    ],
    tools: ['tt-web', 'tt-financials', 'tt-web'],
  },
];

// Demo state
let demoRunning = false;
let demoTimeout = null;

function clearToolHighlights() {
  document.querySelectorAll('.tt-item').forEach(el => {
    el.classList.remove('active', 'done');
  });
}

function highlightTool(id, done = false) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove('active', 'done');
  el.classList.add(done ? 'done' : 'active');
}

function resetDemo() {
  const body = document.getElementById('demoBody');
  if (body) body.innerHTML = `
    <div class="dt-welcome">
      <div class="dw-icon">⬡</div>
      <div class="dw-title">Dexter 已就绪</div>
      <div class="dw-desc">选择左侧问题，开始自主研究演示</div>
    </div>`;
  document.getElementById('iterCount').textContent = '迭代: 0/10';
  clearToolHighlights();
  if (demoTimeout) clearTimeout(demoTimeout);
  demoRunning = false;
}

function runDemo(scenarioIdx) {
  if (demoRunning) { clearTimeout(demoTimeout); demoRunning = false; }
  demoRunning = true;
  clearToolHighlights();

  const sc = DEMO_SCENARIOS[scenarioIdx];
  const body = document.getElementById('demoBody');
  const iterEl = document.getElementById('iterCount');
  if (!body || !sc) return;

  body.innerHTML = '';

  // User message
  const userLine = document.createElement('div');
  userLine.className = 'demo-user-msg';
  userLine.textContent = sc.query;
  body.appendChild(userLine);

  let stepI = 0;
  let toolCallCount = 0;
  let usedTools = [];

  function runStep() {
    if (stepI >= sc.steps.length) {
      iterEl.textContent = `迭代: ${Math.min(stepI, 10)}/10 ✓`;
      demoRunning = false;
      return;
    }

    const s = sc.steps[stepI++];
    iterEl.textContent = `迭代: ${Math.min(Math.ceil(stepI / 2), 10)}/10`;

    const el = document.createElement('div');
    el.style.opacity = '0';
    el.style.transform = 'translateX(-8px)';

    if (s.type === 'thinking') {
      el.className = 'demo-thinking';
      el.textContent = s.text;
    } else if (s.type === 'tool') {
      el.className = 'demo-tool';
      el.textContent = s.text;
      toolCallCount++;
      // Highlight corresponding tool
      if (sc.tools && usedTools.length < sc.tools.length) {
        const tid = sc.tools[usedTools.length];
        highlightTool(tid, false);
        usedTools.push(tid);
      }
    } else if (s.type === 'result') {
      el.className = 'demo-result';
      el.textContent = s.text;
      // Mark previous tool as done
      if (usedTools.length > 0) {
        highlightTool(usedTools[usedTools.length - 1], true);
      }
    } else if (s.type === 'answer') {
      el.className = 'demo-answer';
      // Format answer with bold and newlines
      el.innerHTML = s.text
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/\n/g, '<br>');
      const iterLine = document.createElement('div');
      iterLine.className = 'demo-iter';
      iterLine.textContent = `完成 · ${toolCallCount} 次工具调用 · ${stepI} 个推理步骤`;
      body.appendChild(el);
      body.appendChild(iterLine);
      requestAnimationFrame(() => {
        el.style.transition = 'all 0.4s'; el.style.opacity = '1'; el.style.transform = 'translateX(0)';
      });
      body.scrollTop = body.scrollHeight;
      demoRunning = false;
      return;
    }

    body.appendChild(el);
    requestAnimationFrame(() => {
      el.style.transition = 'all 0.35s'; el.style.opacity = '1'; el.style.transform = 'translateX(0)';
    });
    body.scrollTop = body.scrollHeight;

    const delay = s.type === 'tool' ? 900 : s.type === 'result' ? 700 : 600;
    demoTimeout = setTimeout(runStep, delay);
  }

  setTimeout(runStep, 300);
}

// Bind query buttons
document.querySelectorAll('.query-btn').forEach(btn => {
  btn.addEventListener('click', function () {
    document.querySelectorAll('.query-btn').forEach(b => b.classList.remove('active'));
    this.classList.add('active');
    runDemo(parseInt(this.dataset.query));
  });
});

// Demo input
const demoInput = document.getElementById('demoInput');
const demoSend  = document.getElementById('demoSend');

function handleDemoInput() {
  const val = demoInput?.value.trim();
  if (!val) return;
  // Find best match scenario
  const lower = val.toLowerCase();
  let idx = 0;
  if (lower.includes('goog') || lower.includes('msft') || lower.includes('比较')) idx = 1;
  else if (lower.includes('筛') || lower.includes('pe') || lower.includes('roe')) idx = 2;
  else if (lower.includes('风险') || lower.includes('10-k') || lower.includes('filing')) idx = 3;
  else if (lower.includes('行业') || lower.includes('竞争') || lower.includes('chip')) idx = 4;
  else idx = 0;

  document.querySelectorAll('.query-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.query-btn')[idx]?.classList.add('active');
  runDemo(idx);
  demoInput.value = '';
}

demoSend?.addEventListener('click', handleDemoInput);
demoInput?.addEventListener('keydown', e => { if (e.key === 'Enter') handleDemoInput(); });

// Auto-start first demo
setTimeout(() => runDemo(0), 1500);

// ── PORTFOLIO PRICE ANIMATION ────────────────────
setInterval(() => {
  document.querySelectorAll('.port-item').forEach(item => {
    const changeEl = item.querySelector('.port-change');
    if (!changeEl) return;
    const cur = parseFloat(changeEl.textContent);
    const delta = (Math.random() - 0.48) * 0.05;
    const newVal = (cur + delta).toFixed(2);
    const up = newVal >= 0;
    changeEl.textContent = `${up ? '+' : ''}${newVal}%`;
    changeEl.className = `port-change ${up ? 'up' : 'down'}`;
  });
}, 2500);

// ── CODE TABS ─────────────────────────────────────
document.querySelectorAll('.ctab').forEach(tab => {
  tab.addEventListener('click', function () {
    const block = this.closest('.code-block');
    block?.querySelectorAll('.ctab').forEach(t => t.classList.remove('active'));
    this.classList.add('active');
    // Would swap code content in real implementation
  });
});

// ── SETUP TERMINAL ANIMATION ──────────────────────
(function animateSetupTerminal() {
  const cursor = document.querySelector('.spt-cursor');
  if (!cursor) return;
  // Already rendered; just ensure cursor blinks
})();

// ── DCF TICKER SELECT ─────────────────────────────
const dcfTicker = document.getElementById('dcfTicker');
const TICKER_VALS = { NVDA: 2.0, AAPL: 9.1, MSFT: -4.5 };
dcfTicker?.addEventListener('change', function () {
  const v = TICKER_VALS[this.value] ?? 0;
  drawGauge(v);
  const valEl = document.querySelector('.gauge-value');
  if (valEl) {
    const sign = v >= 0 ? '+' : '';
    valEl.textContent = `${sign}${v.toFixed(1)}%`;
    valEl.style.color = v >= 0 ? 'var(--accent2)' : 'var(--red)';
  }
});

// ── MOBILE NAV ────────────────────────────────────
const mobileToggle = document.getElementById('mobileToggle');
mobileToggle?.addEventListener('click', () => {
  const links = document.querySelector('.nav-links');
  const actions = document.querySelector('.nav-actions');
  const show = links?.style.display !== 'flex';
  if (links) links.style.cssText = show ? 'display:flex;flex-direction:column;position:absolute;top:64px;left:0;right:0;background:var(--bg2);padding:16px 24px;gap:16px;border-bottom:1px solid var(--border);z-index:999' : '';
  if (actions) actions.style.cssText = show ? 'display:flex;position:absolute;top:calc(64px + 4 * 44px);left:0;right:0;background:var(--bg2);padding:12px 24px;gap:12px;border-bottom:1px solid var(--border);z-index:999' : '';
});

// ── SMOOTH SECTION LINKS ──────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const offset = target.getBoundingClientRect().top + window.scrollY - 72;
      window.scrollTo({ top: offset, behavior: 'smooth' });
    }
  });
});

// ── INTERSECTION OBSERVER for period tabs chart ───
const chartSection = document.querySelector('.dashboard-section');
if (chartSection) {
  const chartObserver = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) {
      drawGauge(2.0);
      drawPriceChart();
      chartObserver.disconnect();
    }
  }, { threshold: 0.2 });
  chartObserver.observe(chartSection);
}

console.log('%cDEXTER Financial Agent', 'font-size:20px;font-weight:bold;color:#6366f1');
console.log('%cAutonomous · Deep Research · Data-Driven', 'color:#818cf8');

// ═══════════════════════════════════════════════
//   AUTONOMOUS TRADING INTERACTIONS
// ═══════════════════════════════════════════════

// ── Trading Mode Toggle ────────────────────────
const modeButtons = document.querySelectorAll('.mode-btn');
const modeContents = document.querySelectorAll('.mode-info');

modeButtons.forEach(btn => {
  btn.addEventListener('click', function () {
    modeButtons.forEach(b => b.classList.remove('active'));
    this.classList.add('active');

    const target = this.id.replace('mode', '').toLowerCase();
    modeContents.forEach(c => {
      c.classList.remove('active');
      if (c.classList.contains(target)) c.classList.add('active');
    });
  });
});

// ── Autonomous Decision Simulation ────────────
const DECISION_STEPS = [
  { id: 'df-1', icon: '📡', delay: 600 },
  { id: 'df-2', icon: '📊', delay: 1400 },
  { id: 'df-3', icon: '🔬', delay: 2200 },
  { id: 'df-4', icon: '✅', delay: 3000 },
  { id: 'df-5', icon: '🛡️', delay: 3700 },
  { id: 'df-6', icon: '⚡', delay: 4400 },
];

let decisionRunning = false;
const runDecisionBtn = document.getElementById('runDecisionBtn');

function resetDecisionFlow() {
  DECISION_STEPS.forEach(s => {
    const el = document.getElementById(s.id);
    if (!el) return;
    el.classList.remove('active', 'done');
    el.querySelector('.df-status').textContent = '待执行';
    el.querySelector('.df-status').className = 'df-status pending';
  });
}

function runDecisionFlow() {
  if (decisionRunning) return;
  decisionRunning = true;
  resetDecisionFlow();

  const btn = document.getElementById('runDecisionBtn');
  if (btn) { btn.disabled = true; btn.textContent = '⏳ 分析中...'; }

  let completed = 0;
  DECISION_STEPS.forEach((s, idx) => {
    setTimeout(() => {
      const el = document.getElementById(s.id);
      if (!el) return;

      // Mark previous as done
      if (idx > 0) {
        const prev = document.getElementById(DECISION_STEPS[idx - 1].id);
        prev?.classList.remove('active');
        prev?.classList.add('done');
        const prevStatus = prev?.querySelector('.df-status');
        if (prevStatus) { prevStatus.textContent = '✓ 完成'; prevStatus.className = 'df-status done'; }
      }

      // Activate current
      el.classList.add('active');
      const statusEl = el.querySelector('.df-status');
      if (statusEl) { statusEl.textContent = '⏳ 执行中'; statusEl.className = 'df-status active'; }

      completed++;
      if (completed === DECISION_STEPS.length) {
        // All done — show final
        setTimeout(() => {
          el.classList.remove('active');
          el.classList.add('done');
          if (statusEl) { statusEl.textContent = '✓ 完成'; statusEl.className = 'df-status done'; }

          // Final order result
          const flow = document.getElementById('decisionFlow');
          if (flow) {
            const resultEl = document.createElement('div');
            resultEl.className = 'df-result';
            resultEl.innerHTML = `
              <div class="df-result-inner">
                <div class="df-result-badge">✅ 订单已提交</div>
                <div class="df-result-detail">BUY NVDA × 5 @ market + 止损 -5%</div>
                <div class="df-result-detail">Order ID: <span style="font-family:JetBrains Mono,monospace">8F2A...</span></div>
                <div class="df-result-detail" style="color:#22d3a0">置信度: 82% | Risk/Reward: 2:1</div>
              </div>`;
            flow.appendChild(resultEl);
          }

          if (btn) { btn.disabled = false; btn.textContent = '⚡ 再次触发'; }
          decisionRunning = false;
        }, 800);
      }
    }, s.delay);
  });
}

runDecisionBtn?.addEventListener('click', runDecisionFlow);

// ── Live Account Ticker (simulated) ───────────
function updateAccountSim() {
  const equityEl = document.querySelector('.account-val.highlight');
  const cashEl = document.querySelector('.account-row:nth-child(3) .account-val');
  if (equityEl) {
    const base = 50000;
    const offset = Math.sin(Date.now() / 5000) * 500 + Math.random() * 100;
    equityEl.textContent = `$${(base + offset).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
  }
  if (cashEl) {
    const baseCash = 32450;
    const offset = Math.cos(Date.now() / 7000) * 200;
    cashEl.textContent = `$${(baseCash + offset).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
  }
}
setInterval(updateAccountSim, 3000);

// ── Position P&L Animation ────────────────────
function updatePositionPnL() {
  document.querySelectorAll('.position-row').forEach(row => {
    const pnlEl = row.querySelector('.pos-pnl');
    if (!pnlEl) return;
    const isGreen = pnlEl.classList.contains('green');
    const delta = (Math.random() - 0.48) * 2;
    const current = parseFloat(pnlEl.textContent.replace(/[^0-9.-]/g, ''));
    const newVal = (current + delta).toFixed(2);
    const sign = newVal >= 0 ? '+' : '';
    pnlEl.textContent = `${sign}$${newVal} (${sign}${(Math.abs(parseFloat(newVal)) / 100 * 0.01).toFixed(2)}%)`;
    pnlEl.className = `pos-pnl ${newVal >= 0 ? 'green' : 'red'}`;
  });
}
setInterval(updatePositionPnL, 4000);
