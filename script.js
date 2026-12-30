(() => {
  'use strict';

  /* 1. Prism Gate Opening */
  const gate = document.getElementById('prism-gate');
  window.addEventListener('load', () => {
    setTimeout(() => {
      gate.classList.add('open');
      document.body.classList.add('ready');
      setTimeout(() => { gate.style.display = 'none'; }, 900);
    }, 520);
  });

  /* 2. Full-Viewport Bright Web3 3D Particle Lattice + Click Spark Bursts (NO mouse circle) */
  const canvas = document.getElementById('web3-canvas');
  const ctx = canvas.getContext('2d');
  let W, H;
  const nodes = [];
  const sparks = [];
  const rings = [];
  const colors = ['#2563eb', '#7c3aed', '#ff2e93', '#0ea5e9', '#00c888'];

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  for (let i = 0; i < 64; i++) {
    nodes.push({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.75,
      vy: (Math.random() - 0.5) * 0.75,
      r: 2 + Math.random() * 2.8,
      c: colors[i % colors.length]
    });
  }

  function spawnBurst(x, y, count = 18) {
    rings.push({ x, y, r: 8, alpha: 0.65, c: colors[Math.floor(Math.random() * colors.length)] });
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.3;
      const spd = 2.2 + Math.random() * 4.5;
      sparks.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 1,
        r: 2 + Math.random() * 3,
        c: colors[i % colors.length]
      });
    }
  }

  window.addEventListener('click', (e) => spawnBurst(e.clientX, e.clientY, 16));

  function tickWeb3() {
    ctx.clearRect(0, 0, W, H);

    // Subtle moving energy links
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      a.x += a.vx; a.y += a.vy;
      if (a.x < 0 || a.x > W) a.vx *= -1;
      if (a.y < 0 || a.y > H) a.vy *= -1;

      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 145) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(37, 99, 235, ${(1 - d / 145) * 0.14})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fillStyle = a.c;
      ctx.globalAlpha = 0.52;
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Expanding shockwave rings on click
    for (let i = rings.length - 1; i >= 0; i--) {
      const rg = rings[i];
      rg.r += 4.2;
      rg.alpha -= 0.02;
      if (rg.alpha <= 0) { rings.splice(i, 1); continue; }
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
      ctx.strokeStyle = rg.c;
      ctx.globalAlpha = rg.alpha;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Spark particles
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx; s.y += s.vy;
      s.vx *= 0.96; s.vy *= 0.96;
      s.life -= 0.024;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r * s.life, 0, Math.PI * 2);
      ctx.fillStyle = s.c;
      ctx.globalAlpha = s.life;
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    requestAnimationFrame(tickWeb3);
  }
  tickWeb3();

  /* 3. Topbar & Mobile Drawer */
  const topbar = document.getElementById('topbar');
  const menuBtn = document.getElementById('tb-menu-btn');
  const drawer = document.getElementById('prism-drawer');
  window.addEventListener('scroll', () => topbar.classList.toggle('scrolled', window.scrollY > 30), { passive: true });
  menuBtn.addEventListener('click', () => {
    const open = drawer.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
    drawer.setAttribute('aria-hidden', !open);
  });
  drawer.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    drawer.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
    drawer.setAttribute('aria-hidden', 'true');
  }));

  /* 4. Interactive Draggable 3D Crystal Cube with Inertia */
  const arena = document.getElementById('crystal-arena');
  const cube = document.getElementById('crystal-cube');
  let rx = -18, ry = 28, vry = 0.45, vrx = 0, dragging = false, lx = 0, ly = 0;

  arena.addEventListener('pointerdown', (e) => {
    dragging = true; lx = e.clientX; ly = e.clientY;
    arena.setPointerCapture(e.pointerId);
  });
  arena.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lx, dy = e.clientY - ly;
    ry += dx * 0.65; rx -= dy * 0.65;
    vry = dx * 0.14; vrx = -dy * 0.1;
    lx = e.clientX; ly = e.clientY;
  });
  const endDrag = () => { dragging = false; };
  arena.addEventListener('pointerup', endDrag);
  arena.addEventListener('pointercancel', endDrag);

  function spinCube() {
    if (!dragging) {
      ry += vry; rx += vrx;
      vry += (0.45 - vry) * 0.025;
      vrx *= 0.94;
    }
    cube.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
    requestAnimationFrame(spinCube);
  }
  spinCube();

  /* 5. Scroll Flip-in & Stat Roll-up */
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.flip-in').forEach(el => io.observe(el));

  document.querySelectorAll('.num-roll').forEach(el => {
    const target = parseFloat(el.dataset.target);
    const dec = parseInt(el.dataset.dec || '0', 10);
    let cur = 0;
    const timer = setInterval(() => {
      cur += target / 34;
      if (cur >= target) { el.textContent = target.toFixed(dec); clearInterval(timer); }
      else el.textContent = cur.toFixed(dec);
    }, 34);
  });

  /* 6. Chapter 1: 3-Ring Lifecycle Gyroscope */
  const phases = [
    { n: '01', name: 'INITIATION', t: 'Initiation', d: 'Validating corporate and bank payment initiation payloads (pain.001, MT103) for schema integrity, mandatory fields, and customer instruction accuracy.', tags: ['pain.001', 'MT103', 'Schema Check'] },
    { n: '02', name: 'PROCESSING', t: 'Processing', d: 'End-to-end validation of enrichment, sanctions routing, MT↔MX translation rules, and duplicate/format checks across concurrent scheme workstreams.', tags: ['MT↔MX Map', 'pain.002', 'Python Validator'] },
    { n: '03', name: 'CLEARING', t: 'Clearing', d: 'Testing RTGS and DNS clearing mechanisms across CHAPS, Fedwire, CHIPS, TARGET2, EURO1, Step1, SEPA, and MEPS with CBPR+ routing.', tags: ['RTGS', 'DNS', 'CBPR+'] },
    { n: '04', name: 'SETTLEMENT', t: 'Settlement', d: 'Verifying correspondent banking flows, Nostro and Vostro account movements, real-time pacs.002 statuses, and SWIFT GPI UETR tracking.', tags: ['Nostro / Vostro', 'pacs.002', 'UETR'] },
    { n: '05', name: 'RECONCILE', t: 'Reconciliation', d: 'Reconciling intraday debit/credit notifications (MT900/910, camt.054) and end-of-day statements (MT940/950, camt.053) plus camt.056 recalls.', tags: ['camt.053', 'camt.054', 'MT940 / MT950'] }
  ];
  const r1 = document.querySelector('.r1'), r2 = document.querySelector('.r2'), r3 = document.querySelector('.r3');
  document.querySelectorAll('.orb-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = Number(btn.dataset.s);
      const p = phases[idx];
      document.querySelectorAll('.orb-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('gc-step').textContent = p.n;
      document.getElementById('gc-name').textContent = p.name;
      document.getElementById('dg-index').textContent = `PHASE ${p.n} / 05`;
      document.getElementById('dg-title').textContent = p.t;
      document.getElementById('dg-desc').textContent = p.d;
      document.getElementById('dg-tags').innerHTML = p.tags.map(t => `<span>${t}</span>`).join('');
      r1.style.transform = `rotate(${idx * 72}deg)`;
      r2.style.transform = `rotate(${-idx * 90}deg)`;
      r3.style.transform = `rotate(${idx * 120}deg)`;
      spawnBurst(e.clientX, e.clientY, 12);
    });
  });

  /* 7. Chapter 2: Live Animated Payment Mesh Canvas */
  const mCanvas = document.getElementById('mesh-canvas');
  const mCtx = mCanvas.getContext('2d');
  const hubs = {
    US: { x: 218, y: 168, col: '#2563eb' },
    UK: { x: 478, y: 124, col: '#7c3aed' },
    EU: { x: 572, y: 200, col: '#ff2e93' },
    SG: { x: 822, y: 248, col: '#00c888' }
  };
  const routes = [
    ['US', 'UK'], ['UK', 'EU'], ['UK', 'SG'], ['EU', 'SG'], ['US', 'EU'], ['US', 'SG']
  ];
  const packets = [];
  let pktTotal = 0;
  let activeHub = 'ALL';
  const pktCounter = document.getElementById('pkt-count');

  function launchPacket(from, to) {
    const a = hubs[from], b = hubs[to];
    packets.push({
      ax: a.x, ay: a.y, bx: b.x, by: b.y,
      cx: (a.x + b.x) / 2, cy: Math.min(a.y, b.y) - 65,
      t: 0, spd: 0.008 + Math.random() * 0.01,
      col: a.col
    });
    pktTotal++;
    pktCounter.textContent = pktTotal;
  }

  function fireBurst(filterHub = activeHub) {
    routes.forEach(([a, b]) => {
      if (filterHub === 'ALL' || a === filterHub || b === filterHub) {
        launchPacket(a, b);
        launchPacket(b, a);
      }
    });
  }
  setInterval(() => {
    const valid = routes.filter(([a, b]) => activeHub === 'ALL' || a === activeHub || b === activeHub);
    const pick = valid[Math.floor(Math.random() * valid.length)];
    if (pick) launchPacket(Math.random() > 0.5 ? pick[0] : pick[1], Math.random() > 0.5 ? pick[1] : pick[0]);
  }, 650);

  function drawMesh() {
    mCtx.clearRect(0, 0, mCanvas.width, mCanvas.height);

    // Subtle soft grid dots
    mCtx.fillStyle = 'rgba(37, 99, 235, 0.08)';
    for (let x = 24; x < mCanvas.width; x += 36) {
      for (let y = 24; y < mCanvas.height; y += 36) {
        mCtx.fillRect(x, y, 2, 2);
      }
    }

    // Arcs
    routes.forEach(([from, to]) => {
      const a = hubs[from], b = hubs[to];
      const cx = (a.x + b.x) / 2, cy = Math.min(a.y, b.y) - 65;
      const hot = activeHub === 'ALL' || from === activeHub || to === activeHub;
      mCtx.beginPath();
      mCtx.moveTo(a.x, a.y);
      mCtx.quadraticCurveTo(cx, cy, b.x, b.y);
      mCtx.strokeStyle = hot ? 'rgba(124, 58, 237, 0.42)' : 'rgba(148, 163, 184, 0.16)';
      mCtx.lineWidth = hot ? 2.5 : 1.2;
      mCtx.setLineDash([6, 6]);
      mCtx.stroke();
      mCtx.setLineDash([]);
    });

    // Travelling glowing packets
    for (let i = packets.length - 1; i >= 0; i--) {
      const p = packets[i];
      p.t += p.spd;
      if (p.t >= 1) { packets.splice(i, 1); continue; }
      const inv = 1 - p.t;
      const x = inv * inv * p.ax + 2 * inv * p.t * p.cx + p.t * p.t * p.bx;
      const y = inv * inv * p.ay + 2 * inv * p.t * p.cy + p.t * p.t * p.by;
      mCtx.beginPath();
      mCtx.arc(x, y, 6, 0, Math.PI * 2);
      mCtx.fillStyle = p.col;
      mCtx.shadowBlur = 14;
      mCtx.shadowColor = p.col;
      mCtx.fill();
      mCtx.shadowBlur = 0;
    }

    requestAnimationFrame(drawMesh);
  }
  drawMesh();

  const schemes = [
    { hub: 'UK', n: 'CHAPS', d: 'High-Value RTGS • ISO 20022' },
    { hub: 'UK', n: 'Faster Payments Service', d: 'Low-Value Instant Clearing' },
    { hub: 'US', n: 'Fedwire', d: 'High-Value US RTGS' },
    { hub: 'US', n: 'CHIPS', d: 'High-Value DNS Clearing' },
    { hub: 'EU', n: 'TARGET2', d: 'Eurozone Central Bank RTGS' },
    { hub: 'EU', n: 'SEPA', d: 'Pan-European Credit & Batch' },
    { hub: 'EU', n: 'EURO1', d: 'Pan-European High-Value DNS' },
    { hub: 'EU', n: 'Step1', d: 'Single Euro Payment Scheme' },
    { hub: 'SG', n: 'MEPS', d: 'Singapore RTGS • ISO 20022' },
    { hub: 'SG', n: 'CBPR+', d: 'Cross-Border Payments & Reporting+' },
    { hub: 'SG', n: 'SWIFT GPI', d: 'Global UETR End-to-End Tracking' }
  ];
  const sMatrix = document.getElementById('schemes-matrix');
  function setHub(h) {
    activeHub = h;
    document.getElementById('hub-label').textContent = h === 'ALL' ? 'ALL NETWORKS' : h;
    document.querySelectorAll('.hub-pill').forEach(b => b.classList.toggle('active', b.dataset.hub === h));
    document.querySelectorAll('.map-node').forEach(b => b.classList.toggle('active', b.dataset.node === h));
    sMatrix.innerHTML = schemes
      .filter(s => h === 'ALL' || s.hub === h)
      .map(s => `<div class="sm-card"><span>${s.hub === 'SG' ? 'SG & GLOBAL' : s.hub}</span><h3>${s.n}</h3><p>${s.d}</p></div>`)
      .join('');
    fireBurst(h);
  }
  document.querySelectorAll('.hub-pill').forEach(b => b.addEventListener('click', () => setHub(b.dataset.hub)));
  document.querySelectorAll('.map-node').forEach(b => b.addEventListener('click', () => setHub(b.dataset.node)));
  document.getElementById('burst-btn').addEventListener('click', () => fireBurst(activeHub));
  setHub('ALL');

  /* 8. Chapter 3: MT ⇄ MX Energy Conduit & Consensus Pipeline */
  const cCanvas = document.getElementById('conduit-canvas');
  const cCtx = cCanvas.getContext('2d');
  const cParts = [];
  for (let i = 0; i < 12; i++) cParts.push({ t: i / 12, dir: i % 2 === 0 ? 1 : -1 });
  function drawConduit() {
    cCtx.clearRect(0, 0, 200, 110);
    cCtx.lineWidth = 2.5;
    cCtx.strokeStyle = 'rgba(255,46,147,0.35)';
    cCtx.beginPath(); cCtx.moveTo(8, 35); cCtx.bezierCurveTo(60, 8, 140, 8, 192, 35); cCtx.stroke();
    cCtx.strokeStyle = 'rgba(37,99,235,0.35)';
    cCtx.beginPath(); cCtx.moveTo(8, 75); cCtx.bezierCurveTo(60, 102, 140, 102, 192, 75); cCtx.stroke();

    cParts.forEach(p => {
      p.t += 0.015;
      if (p.t > 1) p.t = 0;
      const u = p.dir > 0 ? p.t : 1 - p.t;
      const x = 8 + u * 184;
      const y = p.dir > 0 ? 35 - Math.sin(u * Math.PI) * 20 : 75 + Math.sin(u * Math.PI) * 20;
      cCtx.beginPath();
      cCtx.arc(x, y, 4.5, 0, Math.PI * 2);
      cCtx.fillStyle = p.dir > 0 ? '#ff2e93' : '#2563eb';
      cCtx.fill();
    });
    requestAnimationFrame(drawConduit);
  }
  drawConduit();

  const pairs = [
    { mt: 'MT103', cat: 'CAT 1', mtT: 'Single Customer Credit Transfer', mtD: 'Customer-originated cross-border credit transfer instruction.', mx: 'pacs.008', mxT: 'FI to FI Customer Credit Transfer', mxD: 'Structured ISO 20022 XML payload validated across CBPR+, CHAPS, Fedwire, CHIPS, TARGET2, EURO1, and MEPS.' },
    { mt: 'MT202', cat: 'CAT 2', mtT: 'General Financial Institution Transfer', mtD: 'Interbank liquidity and treasury settlement transfer.', mx: 'pacs.009', mxT: 'Financial Institution Credit Transfer', mxD: 'Modern bank-to-bank settlement instruction with structured party data.' },
    { mt: 'MT202 COV', cat: 'CAT 2', mtT: 'Cover Payment Transfer', mtD: 'Correspondent banking cover payment linked to customer transfer.', mx: 'pacs.009', mxT: 'FI Credit Transfer (COV)', mxD: 'Coexistence verified with CBPR+ and SWIFT GPI UETR tracking.' },
    { mt: 'MT900', cat: 'CAT 9', mtT: 'Confirmation of Debit', mtD: 'Intraday debit advice for Nostro/Vostro account.', mx: 'camt.054', mxT: 'Bank to Customer Debit/Credit Notification', mxD: 'Real-time intraday debit notification across clearing schemes.' },
    { mt: 'MT910', cat: 'CAT 9', mtT: 'Confirmation of Credit', mtD: 'Intraday credit confirmation for account liquidity.', mx: 'camt.054', mxT: 'Bank to Customer Debit/Credit Notification', mxD: 'Real-time intraday credit notification supporting reconciliation.' },
    { mt: 'MT940', cat: 'CAT 9', mtT: 'Customer Statement Message', mtD: 'End-of-day account balance statement.', mx: 'camt.053', mxT: 'Bank to Customer Statement', mxD: 'Structured XML statement verified with zero regression impact.' },
    { mt: 'MT950', cat: 'CAT 9', mtT: 'Statement Message', mtD: 'Interbank Nostro/Vostro statement.', mx: 'camt.053', mxT: 'Bank to Customer Statement', mxD: 'Structured balance reconciliation across correspondent accounts.' },
    { mt: 'Status', cat: 'ACK', mtT: 'Payment Status Feedback', mtD: 'Acceptance/rejection confirmation.', mx: 'pacs.002', mxT: 'FI to FI Payment Status Report', mxD: 'Real-time payment status validation across RTGS & DNS.' },
    { mt: 'Recall', cat: 'EXC', mtT: 'Cancellation / Recall', mtD: 'Request for cancellation of payment.', mx: 'camt.056', mxT: 'FI to FI Payment Cancellation Request', mxD: 'Exception handling workflow across coexistence rails.' },
    { mt: 'Init', cat: 'PAIN', mtT: 'Payment Initiation', mtD: 'Corporate single/batch initiation.', mx: 'pain.001', mxT: 'Customer Credit Transfer Initiation', mxD: 'SEPA, Faster Payments, and ACH/Batch initiation payload.' },
    { mt: 'Status Rpt', cat: 'PAIN', mtT: 'Customer Status Report', mtD: 'Initiation status feedback.', mx: 'pain.002', mxT: 'Customer Payment Status Report', mxD: 'End-to-end confirmation back to initiating customer.' }
  ];

  const selRow = document.getElementById('bridge-selectors');
  let curPair = 0;
  function loadPair(idx) {
    curPair = idx;
    const p = pairs[idx];
    document.getElementById('pp-mt-cat').textContent = p.cat;
    document.getElementById('pp-mt-code').textContent = p.mt;
    document.getElementById('pp-mt-title').textContent = p.mtT;
    document.getElementById('pp-mt-desc').textContent = p.mtD;
    document.getElementById('pp-mx-code').textContent = p.mx;
    document.getElementById('pp-mx-title').textContent = p.mxT;
    document.getElementById('pp-mx-desc').textContent = p.mxD;
    selRow.querySelectorAll('.bs-btn').forEach((b, i) => b.classList.toggle('active', i === idx));
    document.querySelectorAll('.proto-panel').forEach(el => {
      el.classList.add('pulse');
      setTimeout(() => el.classList.remove('pulse'), 280);
    });
  }
  pairs.forEach((p, idx) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'bs-btn' + (idx === 0 ? ' active' : '');
    b.textContent = `${p.mt} ⇄ ${p.mx}`;
    b.addEventListener('click', () => loadPair(idx));
    selRow.appendChild(b);
  });

  const cNodes = [...document.querySelectorAll('.c-node')];
  const cLinks = [...document.querySelectorAll('.c-link')];
  const streamText = document.getElementById('stream-text');
  let pipeTimer;
  document.getElementById('run-pipe-btn').addEventListener('click', (e) => {
    clearInterval(pipeTimer);
    spawnBurst(e.clientX, e.clientY, 18);
    const p = pairs[curPair];
    const msgs = [
      `Parsing ${p.mt} & ${p.mx} test payloads via Python utility...`,
      `Validating ISO 20022 schema & mandatory business fields for ${p.mx}...`,
      `Executing bidirectional MT⇄MX coexistence mapping checks...`,
      `Confirming CBPR+ SWIFT GPI routing & end-to-end UETR tracking...`,
      `PASSED — Evidence pack logged in Jira with zero regression impact.`
    ];
    cNodes.forEach(n => n.classList.remove('active', 'done'));
    cLinks.forEach(l => l.classList.remove('lit'));
    let s = 0;
    const step = () => {
      cNodes.forEach((n, i) => {
        n.classList.toggle('done', i < s);
        n.classList.toggle('active', i === s);
      });
      cLinks.forEach((l, i) => l.classList.toggle('lit', i < s));
      streamText.textContent = msgs[s];
      if (s === 4) {
        setTimeout(() => cNodes[4].classList.add('done'), 420);
        clearInterval(pipeTimer);
      }
      s++;
    };
    step();
    pipeTimer = setInterval(step, 680);
  });

  /* 9. Chapter 4: Accordion */
  document.querySelectorAll('.xp-head').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.parentElement;
      const open = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', open);
    });
  });

  /* 10. Chapter 5: Skill Constellation */
  const clusters = {
    iso: ['pacs.008', 'pacs.009', 'pacs.002', 'camt.053', 'camt.054', 'camt.056', 'pain.001', 'pain.002'],
    swift: ['MT103', 'MT202', 'MT202 COV', 'MT900', 'MT910', 'MT940', 'MT950'],
    types: ['Domestic', 'Cross-Border', 'High-Value (RTGS)', 'Low-Value (ACH/Batch)', 'International Payment Flows'],
    domain: ['Payment Transaction Lifecycle', 'Clearing & Settlement Mechanisms', 'Correspondent Banking', 'Nostro & Vostro Accounts', 'Payment Processing & Settlement'],
    testing: ['Functional Testing', 'Integration Testing', 'Regression Testing', 'End-to-End Testing', 'Coexistence Testing (MT to MX)', 'Test Scope Definition', 'Test Case Design', 'Defect Tracking', 'Test Evidencing', 'Traceability Matrix'],
    tools: ['Python', 'Jira', 'IntelliJ IDEA', 'GitLab', 'MS Excel', 'STLC', 'SDLC', 'Agile', 'Scrum']
  };
  const cloud = document.getElementById('orbit-cloud');
  function renderCluster(k) {
    cloud.innerHTML = clusters[k]
      .map((item, i) => `<span class="cloud-node" style="animation-delay:${i * 50}ms, ${i * 180}ms">${item}</span>`)
      .join('');
  }
  renderCluster('iso');
  document.querySelectorAll('.cl-btn').forEach(b => {
    b.addEventListener('click', () => {
      document.querySelectorAll('.cl-btn').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      renderCluster(b.dataset.cl);
    });
  });

  /* 11. Chapter 6: 3D Flip Credentials */
  document.querySelectorAll('.flip-card').forEach(card => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      card.classList.toggle('flipped');
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        if (document.activeElement && document.activeElement.closest('a')) return;
        e.preventDefault();
        card.classList.toggle('flipped');
      }
    });
  });

  /* 12. Copy Toast + Spark Burst */
  const toast = document.getElementById('prism-toast');
  let tTimer;
  document.querySelectorAll('[data-copy]').forEach(el => {
    el.addEventListener('click', async (e) => {
      const val = el.dataset.copy;
      try { await navigator.clipboard.writeText(val); } catch {}
      spawnBurst(e.clientX, e.clientY, 24);
      toast.textContent = `Copied: ${val}`;
      toast.classList.add('show');
      clearTimeout(tTimer);
      tTimer = setTimeout(() => toast.classList.remove('show'), 2200);
    });
  });
})();
