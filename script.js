(() => {
  'use strict';

  /* 1. Page Veil Transition */
  const veil = document.getElementById('page-veil');
  window.addEventListener('DOMContentLoaded', () => {
    document.body.classList.add('ready');
    document.querySelectorAll('.rise-in').forEach((el, i) => {
      setTimeout(() => el.classList.add('show'), 80 + i * 60);
    });
    if (veil) setTimeout(() => veil.classList.add('done'), 90);
  });

  /* 1b. Original Interactive Liquid Silk-Wave Ribbon Engine
         (NO constellation dots, NO spark bursts, NO custom cursor circle) */
  const silkCanvas = document.getElementById('silk-wave-canvas');
  if (silkCanvas) {
    const ctx = silkCanvas.getContext('2d');
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0, H = 0, dpr = 1;
    const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999, vx: 0, energy: 0 };
    const waveCrests = []; // horizontal traveling crests inside the ribbons when clicked

    const resizeSilk = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      silkCanvas.width = Math.round(W * dpr);
      silkCanvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeSilk();
    window.addEventListener('resize', resizeSilk);

    window.addEventListener('pointermove', (e) => {
      if (pointer.tx > -1000) {
        pointer.vx = Math.max(-45, Math.min(45, e.clientX - pointer.tx));
      }
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
      pointer.energy = Math.min(1, pointer.energy + 0.14);
    }, { passive: true });

    window.addEventListener('pointerleave', () => {
      pointer.tx = -9999;
      pointer.ty = -9999;
    });

    // Clicking sends a silky horizontal harmonic crest across the ribbons (no burst particles!)
    window.addEventListener('pointerdown', (e) => {
      waveCrests.push({ x: e.clientX, y: e.clientY, age: 0, amp: 26 + Math.random() * 14 });
      if (waveCrests.length > 5) waveCrests.shift();
    }, { passive: true });

    // 7 layered translucent silk ribbons spanning the bright viewport
    const ribbons = [
      { yFrac: 0.18, amp: 38, freq: 0.0024, speed: 0.00055, thick: 54, c0: 'rgba(37,99,235,0.16)', c1: 'rgba(124,58,237,0.14)', c2: 'rgba(14,165,233,0.12)', edge: 'rgba(37,99,235,0.34)', phase: 0.0 },
      { yFrac: 0.28, amp: 46, freq: 0.0020, speed: -0.00048, thick: 44, c0: 'rgba(14,165,233,0.14)', c1: 'rgba(0,200,136,0.14)', c2: 'rgba(37,99,235,0.10)', edge: 'rgba(14,165,233,0.32)', phase: 1.3 },
      { yFrac: 0.42, amp: 52, freq: 0.0026, speed: 0.00062, thick: 62, c0: 'rgba(124,58,237,0.13)', c1: 'rgba(255,46,147,0.12)', c2: 'rgba(37,99,235,0.12)', edge: 'rgba(124,58,237,0.30)', phase: 2.5 },
      { yFrac: 0.56, amp: 42, freq: 0.0022, speed: -0.00058, thick: 48, c0: 'rgba(255,46,147,0.11)', c1: 'rgba(245,158,11,0.10)', c2: 'rgba(124,58,237,0.12)', edge: 'rgba(255,46,147,0.28)', phase: 3.8 },
      { yFrac: 0.70, amp: 48, freq: 0.0025, speed: 0.00052, thick: 56, c0: 'rgba(0,200,136,0.14)', c1: 'rgba(14,165,233,0.13)', c2: 'rgba(37,99,235,0.11)', edge: 'rgba(0,200,136,0.34)', phase: 5.0 },
      { yFrac: 0.84, amp: 36, freq: 0.0019, speed: -0.00044, thick: 68, c0: 'rgba(37,99,235,0.12)', c1: 'rgba(124,58,237,0.12)', c2: 'rgba(255,46,147,0.10)', edge: 'rgba(37,99,235,0.26)', phase: 6.1 },
      { yFrac: 0.50, amp: 60, freq: 0.0017, speed: 0.00038, thick: 30, c0: 'rgba(255,255,255,0.52)', c1: 'rgba(224,231,255,0.40)', c2: 'rgba(252,231,243,0.45)', edge: 'rgba(255,255,255,0.85)', phase: 0.7 }
    ];

    const stepX = 28;
    const renderSilk = (now) => {
      ctx.clearRect(0, 0, W, H);

      // Smooth pointer spring interpolation (no drawn circle anywhere!)
      if (pointer.tx > -1000) {
        if (pointer.x < -1000) { pointer.x = pointer.tx; pointer.y = pointer.ty; }
        pointer.x += (pointer.tx - pointer.x) * 0.09;
        pointer.y += (pointer.ty - pointer.y) * 0.09;
      } else {
        pointer.x = -9999;
        pointer.y = -9999;
      }
      pointer.energy *= 0.94;
      pointer.vx *= 0.9;

      // Update traveling harmonic crests
      for (let c = waveCrests.length - 1; c >= 0; c--) {
        waveCrests[c].age += 1;
        if (waveCrests[c].age > 110) waveCrests.splice(c, 1);
      }

      const t = reduceMotion ? 0 : now;

      ribbons.forEach((rb) => {
        const baseY = rb.yFrac * H;
        const ptsTop = [];
        const ptsBot = [];
        const cols = Math.ceil(W / stepX) + 2;
        const dynamicAmp = rb.amp * (1 + pointer.energy * 0.35);
        const shiftX = t * rb.speed;

        for (let i = 0; i < cols; i++) {
          const x = i * stepX;
          // Multi-harmonic liquid silk curve
          let y = baseY
            + Math.sin(x * rb.freq + shiftX + rb.phase) * dynamicAmp
            + Math.sin(x * rb.freq * 1.9 - shiftX * 0.8 + rb.phase * 1.4) * (dynamicAmp * 0.32);

          // Organic magnetic silk pull near pointer (zero visible cursor circle)
          if (pointer.x > -1000) {
            const dx = x - pointer.x;
            const dy = baseY - pointer.y;
            const distSq = dx * dx + dy * dy;
            const radius = 260;
            if (distSq < radius * radius) {
              const influence = Math.pow(1 - Math.sqrt(distSq) / radius, 2);
              const pullDir = dy >= 0 ? 1 : -1;
              y += pullDir * influence * (46 + Math.abs(pointer.vx) * 0.65);
            }
          }

          // Traveling harmonic ribbon crests triggered by clicks
          for (let c = 0; c < waveCrests.length; c++) {
            const wc = waveCrests[c];
            const distFromOrigin = Math.abs(x - wc.x);
            const waveFront = wc.age * 11;
            const delta = distFromOrigin - waveFront;
            const verticalFade = Math.max(0, 1 - Math.abs(baseY - wc.y) / (H * 0.55));
            const envelope = Math.exp(-(delta * delta) / 9500) * Math.max(0, 1 - wc.age / 110) * verticalFade;
            y += Math.sin(delta * 0.045) * wc.amp * envelope;
          }

          const thickness = rb.thick * (0.72 + 0.35 * Math.sin(x * 0.004 + shiftX * 0.7 + rb.phase));
          ptsTop.push({ x, y: y - thickness * 0.5 });
          ptsBot.push({ x, y: y + thickness * 0.5 });
        }

        // Smooth filled ribbon band
        const grad = ctx.createLinearGradient(0, baseY - 60, W, baseY + 60);
        grad.addColorStop(0, rb.c0);
        grad.addColorStop(0.5, rb.c1);
        grad.addColorStop(1, rb.c2);

        ctx.beginPath();
        ctx.moveTo(ptsTop[0].x, ptsTop[0].y);
        for (let i = 1; i < ptsTop.length - 1; i++) {
          const xc = (ptsTop[i].x + ptsTop[i + 1].x) * 0.5;
          const yc = (ptsTop[i].y + ptsTop[i + 1].y) * 0.5;
          ctx.quadraticCurveTo(ptsTop[i].x, ptsTop[i].y, xc, yc);
        }
        for (let i = ptsBot.length - 1; i > 0; i--) {
          const xc = (ptsBot[i].x + ptsBot[i - 1].x) * 0.5;
          const yc = (ptsBot[i].y + ptsBot[i - 1].y) * 0.5;
          ctx.quadraticCurveTo(ptsBot[i].x, ptsBot[i].y, xc, yc);
        }
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();

        // Crisp luminous top contour thread
        ctx.beginPath();
        ctx.moveTo(ptsTop[0].x, ptsTop[0].y);
        for (let i = 1; i < ptsTop.length - 1; i++) {
          const xc = (ptsTop[i].x + ptsTop[i + 1].x) * 0.5;
          const yc = (ptsTop[i].y + ptsTop[i + 1].y) * 0.5;
          ctx.quadraticCurveTo(ptsTop[i].x, ptsTop[i].y, xc, yc);
        }
        ctx.strokeStyle = rb.edge;
        ctx.lineWidth = 1.25;
        ctx.stroke();
      });

      if (!reduceMotion) requestAnimationFrame(renderSilk);
    };
    requestAnimationFrame(renderSilk);
  }

  /* 2. Mobile Top-Bar Drawer */
  const menuBtn = document.getElementById('tb-menu-btn');
  const drawer = document.getElementById('top-drawer');
  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => {
      const open = drawer.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open);
    });
  }

  /* 3. Home: Draggable 3D Crystal Cube */
  const arena = document.getElementById('crystal-arena');
  const cube = document.getElementById('crystal-cube');
  if (arena && cube) {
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
    const end = () => { dragging = false; };
    arena.addEventListener('pointerup', end);
    arena.addEventListener('pointercancel', end);
    const spin = () => {
      if (!dragging) {
        ry += vry; rx += vrx;
        vry += (0.45 - vry) * 0.025;
        vrx *= 0.94;
      }
      cube.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
      requestAnimationFrame(spin);
    };
    spin();
  }

  /* 4. Stat Counter Roll-up */
  document.querySelectorAll('.num-roll').forEach(el => {
    const target = parseFloat(el.dataset.target);
    const dec = parseInt(el.dataset.dec || '0', 10);
    let cur = 0;
    const t = setInterval(() => {
      cur += target / 28;
      if (cur >= target) { el.textContent = target.toFixed(dec); clearInterval(t); }
      else el.textContent = cur.toFixed(dec);
    }, 30);
  });

  /* 5. Sub-tab Switcher (Payments & Experience Pages) */
  document.querySelectorAll('[data-subtab]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.subtab;
      const group = btn.closest('.subtab-bar').dataset.group;
      document.querySelectorAll(`.subtab-bar[data-group="${group}"] .subtab-btn`).forEach(b => b.classList.toggle('active', b === btn));
      document.querySelectorAll(`.subpanel[data-group="${group}"]`).forEach(p => p.classList.toggle('active', p.id === target));
    });
  });

  /* 6. Payments Page: 3-Ring Lifecycle Gyroscope */
  if (document.getElementById('gyro-system')) {
    const phases = [
      { n: '01', name: 'INITIATION', t: 'Initiation', d: 'Validating corporate and bank payment initiation payloads (pain.001, MT103) for schema integrity, mandatory fields, and customer instruction accuracy.', tags: ['pain.001', 'MT103', 'Schema Check'] },
      { n: '02', name: 'PROCESSING', t: 'Processing', d: 'End-to-end validation of enrichment, sanctions routing, MT↔MX translation rules, and duplicate/format checks across concurrent scheme workstreams.', tags: ['MT↔MX Map', 'pain.002', 'Python Validator'] },
      { n: '03', name: 'CLEARING', t: 'Clearing', d: 'Testing RTGS and DNS clearing mechanisms across CHAPS, Fedwire, CHIPS, TARGET2, EURO1, Step1, SEPA, and MEPS with CBPR+ routing.', tags: ['RTGS', 'DNS', 'CBPR+'] },
      { n: '04', name: 'SETTLEMENT', t: 'Settlement', d: 'Verifying correspondent banking flows, Nostro and Vostro account movements, real-time pacs.002 statuses, and SWIFT GPI UETR tracking.', tags: ['Nostro / Vostro', 'pacs.002', 'UETR'] },
      { n: '05', name: 'RECONCILE', t: 'Reconciliation', d: 'Reconciling intraday debit/credit notifications (MT900/910, camt.054) and end-of-day statements (MT940/950, camt.053) plus camt.056 recalls.', tags: ['camt.053', 'camt.054', 'MT940 / MT950'] }
    ];
    const r1 = document.querySelector('.r1'), r2 = document.querySelector('.r2'), r3 = document.querySelector('.r3');
    document.querySelectorAll('.orb-btn').forEach(btn => {
      btn.addEventListener('click', () => {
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
      });
    });
  }

  /* 7. Payments Page: Animated Global Payment Mesh Canvas */
  const mCanvas = document.getElementById('mesh-canvas');
  if (mCanvas) {
    const mCtx = mCanvas.getContext('2d');
    const hubs = {
      US: { x: 218, y: 168, col: '#2563eb' },
      UK: { x: 478, y: 124, col: '#7c3aed' },
      EU: { x: 572, y: 200, col: '#ff2e93' },
      SG: { x: 822, y: 248, col: '#00c888' }
    };
    const routes = [['US', 'UK'], ['UK', 'EU'], ['UK', 'SG'], ['EU', 'SG'], ['US', 'EU'], ['US', 'SG']];
    const packets = [];
    let pktTotal = 0;
    let activeHub = 'ALL';
    const pktCounter = document.getElementById('pkt-count');

    const launch = (from, to) => {
      const a = hubs[from], b = hubs[to];
      packets.push({ ax: a.x, ay: a.y, bx: b.x, by: b.y, cx: (a.x + b.x) / 2, cy: Math.min(a.y, b.y) - 65, t: 0, spd: 0.008 + Math.random() * 0.01, col: a.col });
      pktTotal++; pktCounter.textContent = pktTotal;
    };
    const burst = (h = activeHub) => {
      routes.forEach(([a, b]) => {
        if (h === 'ALL' || a === h || b === h) { launch(a, b); launch(b, a); }
      });
    };
    setInterval(() => {
      const valid = routes.filter(([a, b]) => activeHub === 'ALL' || a === activeHub || b === activeHub);
      const pick = valid[Math.floor(Math.random() * valid.length)];
      if (pick) launch(Math.random() > 0.5 ? pick[0] : pick[1], Math.random() > 0.5 ? pick[1] : pick[0]);
    }, 650);

    const drawMesh = () => {
      mCtx.clearRect(0, 0, mCanvas.width, mCanvas.height);
      routes.forEach(([from, to]) => {
        const a = hubs[from], b = hubs[to];
        const cx = (a.x + b.x) / 2, cy = Math.min(a.y, b.y) - 65;
        const hot = activeHub === 'ALL' || from === activeHub || to === activeHub;
        mCtx.beginPath(); mCtx.moveTo(a.x, a.y); mCtx.quadraticCurveTo(cx, cy, b.x, b.y);
        mCtx.strokeStyle = hot ? 'rgba(124, 58, 237, 0.42)' : 'rgba(148, 163, 184, 0.16)';
        mCtx.lineWidth = hot ? 2.5 : 1.2; mCtx.setLineDash([6, 6]); mCtx.stroke(); mCtx.setLineDash([]);
      });
      for (let i = packets.length - 1; i >= 0; i--) {
        const p = packets[i]; p.t += p.spd;
        if (p.t >= 1) { packets.splice(i, 1); continue; }
        const inv = 1 - p.t;
        const x = inv * inv * p.ax + 2 * inv * p.t * p.cx + p.t * p.t * p.bx;
        const y = inv * inv * p.ay + 2 * inv * p.t * p.cy + p.t * p.t * p.by;
        mCtx.beginPath(); mCtx.arc(x, y, 6, 0, Math.PI * 2); mCtx.fillStyle = p.col; mCtx.fill();
      }
      requestAnimationFrame(drawMesh);
    };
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
    const setHub = (h) => {
      activeHub = h;
      document.getElementById('hub-label').textContent = h === 'ALL' ? 'ALL NETWORKS' : h;
      document.querySelectorAll('.hub-pill').forEach(b => b.classList.toggle('active', b.dataset.hub === h));
      document.querySelectorAll('.map-node').forEach(b => b.classList.toggle('active', b.dataset.node === h));
      sMatrix.innerHTML = schemes
        .filter(s => h === 'ALL' || s.hub === h)
        .map(s => `<div class="sm-card"><span>${s.hub === 'SG' ? 'SG & GLOBAL' : s.hub}</span><h3>${s.n}</h3><p>${s.d}</p></div>`)
        .join('');
      burst(h);
    };
    document.querySelectorAll('.hub-pill').forEach(b => b.addEventListener('click', () => setHub(b.dataset.hub)));
    document.querySelectorAll('.map-node').forEach(b => b.addEventListener('click', () => setHub(b.dataset.node)));
    document.getElementById('burst-btn').addEventListener('click', () => burst(activeHub));
    setHub('ALL');
  }

  /* 8. Payments Page: MT <-> MX Bridge Conduit & Pipeline */
  const cCanvas = document.getElementById('conduit-canvas');
  if (cCanvas) {
    const cCtx = cCanvas.getContext('2d');
    const cParts = Array.from({ length: 12 }, (_, i) => ({ t: i / 12, dir: i % 2 === 0 ? 1 : -1 }));
    const drawConduit = () => {
      cCtx.clearRect(0, 0, 200, 110);
      cCtx.lineWidth = 2.5;
      cCtx.strokeStyle = 'rgba(255,46,147,0.35)';
      cCtx.beginPath(); cCtx.moveTo(8, 35); cCtx.bezierCurveTo(60, 8, 140, 8, 192, 35); cCtx.stroke();
      cCtx.strokeStyle = 'rgba(37,99,235,0.35)';
      cCtx.beginPath(); cCtx.moveTo(8, 75); cCtx.bezierCurveTo(60, 102, 140, 102, 192, 75); cCtx.stroke();
      cParts.forEach(p => {
        p.t += 0.015; if (p.t > 1) p.t = 0;
        const u = p.dir > 0 ? p.t : 1 - p.t;
        const x = 8 + u * 184;
        const y = p.dir > 0 ? 35 - Math.sin(u * Math.PI) * 20 : 75 + Math.sin(u * Math.PI) * 20;
        cCtx.beginPath(); cCtx.arc(x, y, 4.5, 0, Math.PI * 2); cCtx.fillStyle = p.dir > 0 ? '#ff2e93' : '#2563eb'; cCtx.fill();
      });
      requestAnimationFrame(drawConduit);
    };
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
    const loadPair = (idx) => {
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
        el.classList.add('pulse'); setTimeout(() => el.classList.remove('pulse'), 280);
      });
    };
    pairs.forEach((p, idx) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'bs-btn' + (idx === 0 ? ' active' : '');
      b.textContent = `${p.mt} ⇄ ${p.mx}`;
      b.addEventListener('click', () => loadPair(idx));
      selRow.appendChild(b);
    });

    const cNodes = [...document.querySelectorAll('.c-node')];
    const cLinks = [...document.querySelectorAll('.c-link')];
    const streamText = document.getElementById('stream-text');
    let pipeTimer;
    document.getElementById('run-pipe-btn').addEventListener('click', () => {
      clearInterval(pipeTimer);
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
        cNodes.forEach((n, i) => { n.classList.toggle('done', i < s); n.classList.toggle('active', i === s); });
        cLinks.forEach((l, i) => l.classList.toggle('lit', i < s));
        streamText.textContent = msgs[s];
        if (s === 4) { setTimeout(() => cNodes[4].classList.add('done'), 420); clearInterval(pipeTimer); }
        s++;
      };
      step();
      pipeTimer = setInterval(step, 680);
    });
  }

  /* 9. Experience Page: Accordion */
  document.querySelectorAll('.xp-head').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.parentElement;
      const open = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', open);
    });
  });

  /* 10. Experience Page: Skills Tabs */
  const cloud = document.getElementById('orbit-cloud');
  if (cloud) {
    const clusters = {
      iso: ['pacs.008', 'pacs.009', 'pacs.002', 'camt.053', 'camt.054', 'camt.056', 'pain.001', 'pain.002'],
      swift: ['MT103', 'MT202', 'MT202 COV', 'MT900', 'MT910', 'MT940', 'MT950'],
      types: ['Domestic', 'Cross-Border', 'High-Value (RTGS)', 'Low-Value (ACH/Batch)', 'International Payment Flows'],
      domain: ['Payment Transaction Lifecycle', 'Clearing & Settlement Mechanisms', 'Correspondent Banking', 'Nostro & Vostro Accounts', 'Payment Processing & Settlement'],
      testing: ['Functional Testing', 'Integration Testing', 'Regression Testing', 'End-to-End Testing', 'Coexistence Testing (MT to MX)', 'Test Scope Definition', 'Test Case Design', 'Defect Tracking', 'Test Evidencing', 'Traceability Matrix'],
      tools: ['Python', 'Jira', 'IntelliJ IDEA', 'GitLab', 'MS Excel', 'STLC', 'SDLC', 'Agile', 'Scrum']
    };
    const render = (k) => {
      cloud.innerHTML = clusters[k].map((item, i) => `<span class="cloud-node" style="animation-delay:${i * 45}ms">${item}</span>`).join('');
    };
    render('iso');
    document.querySelectorAll('.cl-btn').forEach(b => {
      b.addEventListener('click', () => {
        document.querySelectorAll('.cl-btn').forEach(x => x.classList.remove('active'));
        b.classList.add('active');
        render(b.dataset.cl);
      });
    });
  }

  /* 11. Credentials Page: 3D Flip Cards & Certificate Modal */
  document.querySelectorAll('.flip-card').forEach(card => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('a, button')) return;
      card.classList.toggle('flipped');
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        if (document.activeElement && document.activeElement.closest('a, button')) return;
        e.preventDefault();
        card.classList.toggle('flipped');
      }
    });
  });

  const certModal = document.getElementById('cert-modal');
  if (certModal) {
    const mTitle = document.getElementById('cert-modal-title');
    const mOpen = document.getElementById('cert-modal-open');
    const mVerify = document.getElementById('cert-modal-verify');
    const mBody = document.getElementById('cert-modal-body');
    const mClose = document.getElementById('cert-modal-close');

    const closeModal = () => {
      certModal.classList.remove('open');
      certModal.setAttribute('aria-hidden', 'true');
      setTimeout(() => {
        if (!certModal.classList.contains('open')) mBody.innerHTML = '';
      }, 360);
    };

    document.querySelectorAll('[data-cert-img]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const imgSrc = btn.dataset.certImg;
        const fileSrc = btn.dataset.certFile || imgSrc;
        mTitle.textContent = btn.dataset.certTitle;
        mOpen.href = fileSrc;
        mOpen.textContent = fileSrc.endsWith('.pdf') ? 'Open PDF ↗' : 'Open File ↗';
        mVerify.href = btn.dataset.certVerify;
        mBody.innerHTML = `<img src="${imgSrc}" alt="${btn.dataset.certTitle}" />`;
        requestAnimationFrame(() => {
          certModal.classList.add('open');
          certModal.setAttribute('aria-hidden', 'false');
        });
      });
    });

    mClose.addEventListener('click', closeModal);
    certModal.addEventListener('click', (e) => { if (e.target === certModal) closeModal(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
  }

  /* 12. Copy Toast (NO spark burst) */
  const toast = document.getElementById('prism-toast');
  let tTimer;
  document.querySelectorAll('[data-copy]').forEach(el => {
    el.addEventListener('click', async () => {
      const val = el.dataset.copy;
      try { await navigator.clipboard.writeText(val); } catch {}
      toast.textContent = `Copied: ${val}`;
      toast.classList.add('show');
      clearTimeout(tTimer);
      tTimer = setTimeout(() => toast.classList.remove('show'), 2200);
    });
  });
})();
