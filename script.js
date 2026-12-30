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

  /* 1b. Interactive Global Payment-Flow Clearing Rail Engine
         (Orthogonal metro/PCB clearing highways + live ISO 20022 & SWIFT packets;
          NO constellation dots, NO click bursts, NO custom cursor circle) */
  const flowCanvas = document.getElementById('payment-flow-canvas');
  if (flowCanvas) {
    const ctx = flowCanvas.getContext('2d');
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0, H = 0, dpr = 1;
    let rails = [];
    let packets = [];
    let hoveredRail = -1;
    const pointer = { x: -9999, y: -9999 };

    const msgPool = [
      { label: 'pacs.008', color: '#2563eb', bg: 'rgba(219,234,254,0.92)' },
      { label: 'MT103',    color: '#db2777', bg: 'rgba(252,231,243,0.92)' },
      { label: 'pacs.009', color: '#7c3aed', bg: 'rgba(237,233,254,0.92)' },
      { label: 'camt.053', color: '#059669', bg: 'rgba(209,250,229,0.92)' },
      { label: 'camt.054', color: '#0284c7', bg: 'rgba(224,242,254,0.92)' },
      { label: 'pain.001', color: '#d97706', bg: 'rgba(254,243,199,0.92)' },
      { label: 'pacs.002', color: '#0d9488', bg: 'rgba(204,251,241,0.92)' },
      { label: 'MT202',    color: '#9333ea', bg: 'rgba(243,232,255,0.92)' },
      { label: 'MT940',    color: '#0f766e', bg: 'rgba(204,251,241,0.92)' },
      { label: 'camt.056', color: '#e11d48', bg: 'rgba(255,228,230,0.92)' }
    ];

    const hubNames = ['CHAPS', 'TARGET2', 'Fedwire', 'CHIPS', 'SEPA', 'CBPR+', 'MEPS', 'EURO1', 'Step1', 'SWIFT GPI'];

    const buildRails = () => {
      rails = [];
      const rowFracs = [0.14, 0.27, 0.42, 0.58, 0.73, 0.87];
      const colors = ['#2563eb', '#7c3aed', '#0ea5e9', '#059669', '#db2777', '#4f46e5'];

      rowFracs.forEach((yf, idx) => {
        const y0 = Math.round(H * yf);
        const dir = idx % 2 === 0 ? 1 : -1;
        const step = 42;
        const bend1 = Math.round(W * (0.20 + ((idx * 7) % 10) * 0.015));
        const bend2 = Math.round(W * (0.50 + ((idx * 5) % 9) * 0.012));
        const bend3 = Math.round(W * (0.78 - ((idx * 3) % 7) * 0.012));
        const offset1 = idx % 2 === 0 ? step : -step;
        const offset2 = -offset1;

        const pts = [
          { x: -120, y: y0 },
          { x: bend1, y: y0 },
          { x: bend1 + 36, y: y0 + offset1 },
          { x: bend2, y: y0 + offset1 },
          { x: bend2 + 36, y: y0 + offset2 },
          { x: bend3, y: y0 + offset2 },
          { x: bend3 + 36, y: y0 },
          { x: W + 120, y: y0 }
        ];

        // Precompute segment lengths for constant-speed packet motion
        const segs = [];
        let totalLen = 0;
        for (let i = 0; i < pts.length - 1; i++) {
          const dx = pts[i + 1].x - pts[i].x;
          const dy = pts[i + 1].y - pts[i].y;
          const len = Math.hypot(dx, dy);
          segs.push({ ax: pts[i].x, ay: pts[i].y, bx: pts[i + 1].x, by: pts[i + 1].y, len, start: totalLen });
          totalLen += len;
        }

        // Hub junctions along the rail
        const hubs = [
          { frac: 0.24, name: hubNames[(idx * 2) % hubNames.length], pulse: 0 },
          { frac: 0.56, name: hubNames[(idx * 2 + 1) % hubNames.length], pulse: 0 },
          { frac: 0.82, name: hubNames[(idx * 2 + 4) % hubNames.length], pulse: 0 }
        ];

        rails.push({
          pts, segs, totalLen, dir,
          color: colors[idx % colors.length],
          baseSpeed: 0.72 + (idx % 3) * 0.22,
          hubs,
          heat: 0
        });
      });

      // Seed ambient payment packets moving cleanly across every rail
      packets = [];
      rails.forEach((rail, rIdx) => {
        const count = W < 640 ? 1 : 2;
        for (let k = 0; k < count; k++) {
          const msg = msgPool[(rIdx * 2 + k) % msgPool.length];
          packets.push({
            railIdx: rIdx,
            dist: (k / count + Math.random() * 0.2) * rail.totalLen,
            speed: rail.baseSpeed * (0.9 + Math.random() * 0.25),
            msg,
            express: false,
            lastHub: -1
          });
        }
      });
    };

    const getPointAt = (rail, d) => {
      const clamped = Math.max(0, Math.min(rail.totalLen, d));
      for (let i = 0; i < rail.segs.length; i++) {
        const s = rail.segs[i];
        if (clamped <= s.start + s.len || i === rail.segs.length - 1) {
          const t = s.len ? (clamped - s.start) / s.len : 0;
          return { x: s.ax + (s.bx - s.ax) * t, y: s.ay + (s.by - s.ay) * t };
        }
      }
      return rail.pts[0];
    };

    const distToRail = (rail, px, py) => {
      let best = Infinity;
      let bestDist = 0;
      for (let i = 0; i < rail.segs.length; i++) {
        const s = rail.segs[i];
        const dx = s.bx - s.ax, dy = s.by - s.ay;
        const l2 = dx * dx + dy * dy;
        const t = l2 ? Math.max(0, Math.min(1, ((px - s.ax) * dx + (py - s.ay) * dy) / l2)) : 0;
        const projX = s.ax + t * dx, projY = s.ay + t * dy;
        const dist = Math.hypot(px - projX, py - projY);
        if (dist < best) { best = dist; bestDist = s.start + t * s.len; }
      }
      return { dist: best, railDist: bestDist };
    };

    const resizeFlow = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      flowCanvas.width = Math.round(W * dpr);
      flowCanvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildRails();
    };
    resizeFlow();
    window.addEventListener('resize', resizeFlow);

    window.addEventListener('pointermove', (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      let nearest = -1, minD = 54;
      rails.forEach((r, idx) => {
        const res = distToRail(r, e.clientX, e.clientY);
        if (res.dist < minD) { minD = res.dist; nearest = idx; }
      });
      hoveredRail = nearest;
    }, { passive: true });

    window.addEventListener('pointerleave', () => { hoveredRail = -1; });

    // Clicking anywhere dispatches an EXPRESS ISO 20022/SWIFT packet onto the nearest clearing rail
    window.addEventListener('pointerdown', (e) => {
      if (e.target.closest('a, button, input, .flip-card, .cert-modal-card')) return;
      let bestIdx = 0, bestD = Infinity, startDist = 0;
      rails.forEach((r, idx) => {
        const res = distToRail(r, e.clientX, e.clientY);
        if (res.dist < bestD) { bestD = res.dist; bestIdx = idx; startDist = res.railDist; }
      });
      const rail = rails[bestIdx];
      rail.heat = 1;
      const msg = msgPool[Math.floor(Math.random() * msgPool.length)];
      packets.push({
        railIdx: bestIdx,
        dist: startDist,
        speed: rail.baseSpeed * 2.55,
        msg,
        express: true,
        lastHub: -1
      });
      if (packets.length > 26) packets.shift();
    }, { passive: true });

    const drawGrid = () => {
      ctx.fillStyle = 'rgba(37, 99, 235, 0.08)';
      const g = 44;
      for (let x = 22; x < W; x += g) {
        for (let y = 22; y < H; y += g) {
          ctx.fillRect(x, y, 1.5, 1.5);
        }
      }
    };

    const drawRail = (rail, idx) => {
      const isHover = idx === hoveredRail;
      rail.heat += ((isHover ? 1 : 0) - rail.heat) * 0.08;

      ctx.beginPath();
      ctx.moveTo(rail.pts[0].x, rail.pts[0].y);
      for (let i = 1; i < rail.pts.length; i++) ctx.lineTo(rail.pts[i].x, rail.pts[i].y);
      ctx.strokeStyle = rail.color;
      ctx.globalAlpha = 0.13 + rail.heat * 0.28;
      ctx.lineWidth = 1.6 + rail.heat * 1.4;
      ctx.lineJoin = 'round';
      ctx.stroke();

      // Subtle dashed center signal line showing direction
      ctx.beginPath();
      ctx.moveTo(rail.pts[0].x, rail.pts[0].y);
      for (let i = 1; i < rail.pts.length; i++) ctx.lineTo(rail.pts[i].x, rail.pts[i].y);
      ctx.setLineDash([6, 14]);
      ctx.lineDashOffset = reduceMotion ? 0 : -(performance.now() * 0.03 * rail.dir * (1 + rail.heat * 1.4));
      ctx.globalAlpha = 0.14 + rail.heat * 0.34;
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;

      // Clearing hub junctions
      rail.hubs.forEach((h) => {
        h.pulse = Math.max(0, h.pulse - 0.025);
        const pos = getPointAt(rail, h.frac * rail.totalLen);
        if (pos.x < -40 || pos.x > W + 40) return;

        // Settlement tick ring when a packet clears through the hub
        if (h.pulse > 0.01) {
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, 7 + (1 - h.pulse) * 18, 0, Math.PI * 2);
          ctx.strokeStyle = rail.color;
          ctx.globalAlpha = h.pulse * 0.55;
          ctx.lineWidth = 1.8;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }

        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 4.5 + h.pulse * 2, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.strokeStyle = rail.color;
        ctx.globalAlpha = 0.38 + h.pulse * 0.55 + rail.heat * 0.25;
        ctx.lineWidth = 1.8;
        ctx.stroke();

        // Crisp subtle scheme label
        ctx.font = '600 9.5px "IBM Plex Mono", monospace';
        ctx.fillStyle = rail.color;
        ctx.globalAlpha = 0.28 + rail.heat * 0.48 + h.pulse * 0.4;
        ctx.textAlign = 'center';
        ctx.fillText(h.name, pos.x, pos.y - 10);
        ctx.globalAlpha = 1;
      });
    };

    const drawPacketPill = (x, y, label, color, bg, express, trailX, trailY) => {
      // Soft directional flow trail
      const g = ctx.createLinearGradient(trailX, trailY, x, y);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(1, color);
      ctx.beginPath();
      ctx.moveTo(trailX, trailY);
      ctx.lineTo(x, y);
      ctx.strokeStyle = g;
      ctx.globalAlpha = express ? 0.55 : 0.3;
      ctx.lineWidth = express ? 3.5 : 2.2;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Capsule pill badge
      ctx.font = '600 9.5px "IBM Plex Mono", monospace';
      const tw = ctx.measureText(label).width;
      const pw = tw + 14;
      const ph = 18;
      const rx = x - pw / 2;
      const ry = y - ph / 2;

      ctx.beginPath();
      ctx.roundRect(rx, ry, pw, ph, 9);
      ctx.fillStyle = bg;
      ctx.globalAlpha = express ? 0.96 : 0.72;
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.globalAlpha = express ? 0.85 : 0.42;
      ctx.lineWidth = express ? 1.5 : 1;
      ctx.stroke();

      ctx.fillStyle = color;
      ctx.globalAlpha = express ? 1 : 0.8;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, x, y + 0.5);
      ctx.globalAlpha = 1;
      ctx.textBaseline = 'alphabetic';
    };

    const renderFlow = () => {
      ctx.clearRect(0, 0, W, H);
      drawGrid();
      rails.forEach(drawRail);

      for (let i = packets.length - 1; i >= 0; i--) {
        const p = packets[i];
        const rail = rails[p.railIdx];
        if (!rail) continue;

        if (!reduceMotion) {
          const boost = p.railIdx === hoveredRail ? 1.9 : 1;
          p.dist += rail.dir * p.speed * boost;
        }

        // Loop ambient packets; retire express packets after crossing viewport
        if (p.dist > rail.totalLen || p.dist < 0) {
          if (p.express) { packets.splice(i, 1); continue; }
          p.dist = rail.dir > 0 ? 0 : rail.totalLen;
          p.lastHub = -1;
          p.msg = msgPool[Math.floor(Math.random() * msgPool.length)];
        }

        // Trigger hub settlement pulse when packet crosses a junction
        rail.hubs.forEach((h, hIdx) => {
          const hd = h.frac * rail.totalLen;
          if (Math.abs(p.dist - hd) < 14 && p.lastHub !== hIdx) {
            h.pulse = 1;
            p.lastHub = hIdx;
          }
        });

        const pos = getPointAt(rail, p.dist);
        if (pos.x < -90 || pos.x > W + 90) continue;
        const trailPos = getPointAt(rail, p.dist - rail.dir * (p.express ? 64 : 40));
        drawPacketPill(pos.x, pos.y, p.msg.label, p.msg.color, p.msg.bg, p.express, trailPos.x, trailPos.y);
      }

      if (!reduceMotion) requestAnimationFrame(renderFlow);
    };
    renderFlow();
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
    const r2 = document.querySelector('.r2'), r3 = document.querySelector('.r3');
    const progArc = document.getElementById('gyro-progress-arc');
    const gcPct = document.getElementById('gc-pct');
    const CIRC = 2 * Math.PI * 158; // 992.74
    const orbBtns = [...document.querySelectorAll('.orb-btn')];
    const baseLabels = orbBtns.map(b => b.textContent);

    const setStage = (idx) => {
      const p = phases[idx];
      const frac = (idx + 1) / phases.length;
      if (progArc) progArc.style.strokeDashoffset = (CIRC * (1 - frac)).toFixed(2);
      if (gcPct) gcPct.textContent = `${Math.round(frac * 100)}% FLOW`;
      orbBtns.forEach((b, i) => {
        b.classList.toggle('active', i === idx);
        b.classList.toggle('completed', i < idx);
        b.textContent = i < idx ? `✓ ${baseLabels[i]}` : baseLabels[i];
      });
      document.getElementById('gc-step').textContent = p.n;
      document.getElementById('gc-name').textContent = p.name;
      document.getElementById('dg-index').textContent = `PHASE ${p.n} / 05 — ${Math.round(frac * 100)}% COMPLETE`;
      document.getElementById('dg-title').textContent = p.t;
      document.getElementById('dg-desc').textContent = p.d;
      document.getElementById('dg-tags').innerHTML = p.tags.map(t => `<span>${t}</span>`).join('');
      if (r2) r2.style.transform = `rotate(${-idx * 72}deg)`;
      if (r3) r3.style.transform = `rotate(${idx * 108}deg)`;
    };

    orbBtns.forEach(btn => {
      btn.addEventListener('click', () => setStage(Number(btn.dataset.s)));
    });
    setStage(0);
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
        mTitle.textContent = btn.dataset.certTitle;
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
