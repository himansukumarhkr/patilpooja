(() => {
  'use strict';

  /* 1. Editorial Curtain Split Reveal */
  const curtain = document.getElementById('curtain');
  window.addEventListener('load', () => {
    setTimeout(() => {
      curtain.classList.add('open');
      document.body.classList.add('revealed');
      setTimeout(() => { curtain.style.display = 'none'; }, 900);
    }, 520);
  });

  /* 2. Soft Bright Floating Paper Confetti Canvas (Zero Mouse Circle) */
  const canvas = document.getElementById('paper-canvas');
  const ctx = canvas.getContext('2d');
  let W, H, shapes = [];
  const palette = ['rgba(255,77,45,0.16)', 'rgba(29,78,216,0.14)', 'rgba(245,183,0,0.18)', 'rgba(15,157,107,0.14)'];

  function sizeCanvas() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  sizeCanvas();
  window.addEventListener('resize', sizeCanvas);

  for (let i = 0; i < 22; i++) {
    shapes.push({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 8 + Math.random() * 18,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.25,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.008,
      type: i % 3,
      col: palette[i % palette.length]
    });
  }

  function drawPaper() {
    ctx.clearRect(0, 0, W, H);
    shapes.forEach(s => {
      s.x += s.vx; s.y += s.vy; s.rot += s.vr;
      if (s.x < -30) s.x = W + 30;
      if (s.x > W + 30) s.x = -30;
      if (s.y < -30) s.y = H + 30;
      if (s.y > H + 30) s.y = -30;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);
      ctx.fillStyle = s.col;
      if (s.type === 0) {
        ctx.beginPath(); ctx.arc(0, 0, s.r * 0.65, 0, Math.PI * 2); ctx.fill();
      } else if (s.type === 1) {
        ctx.fillRect(-s.r / 2, -s.r / 2, s.r, s.r * 0.45);
      } else {
        ctx.beginPath();
        ctx.moveTo(0, -s.r * 0.7);
        ctx.lineTo(s.r * 0.65, s.r * 0.5);
        ctx.lineTo(-s.r * 0.65, s.r * 0.5);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    });
    requestAnimationFrame(drawPaper);
  }
  drawPaper();

  /* 3. Masthead, Menu & Parallax + Active Chapter Rail */
  const masthead = document.getElementById('masthead');
  const menuBtn = document.getElementById('menu-trigger');
  const fullMenu = document.getElementById('full-menu');
  const parallaxEls = document.querySelectorAll('[data-parallax]');
  const driftEls = document.querySelectorAll('.kinetic-drift');
  const sections = [...document.querySelectorAll('main > section')];
  const dots = [...document.querySelectorAll('.rail-dot')];

  menuBtn.addEventListener('click', () => {
    const open = fullMenu.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
    fullMenu.setAttribute('aria-hidden', !open);
  });
  fullMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    fullMenu.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
    fullMenu.setAttribute('aria-hidden', 'true');
  }));

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    masthead.classList.toggle('stuck', y > 24);
    parallaxEls.forEach(el => {
      const rate = parseFloat(el.dataset.parallax);
      el.style.transform = `translateY(${y * rate}px)`;
    });
    driftEls.forEach(el => {
      const rect = el.getBoundingClientRect();
      const offset = (rect.top - window.innerHeight * 0.5) * 0.04;
      el.style.transform = `translateX(${Math.max(-24, Math.min(24, offset))}px)`;
    });
    let current = 0;
    sections.forEach((sec, idx) => {
      if (sec.getBoundingClientRect().top < window.innerHeight * 0.45) current = idx;
    });
    dots.forEach((d, idx) => d.classList.toggle('active', idx === current));
  }, { passive: true });

  /* 4. Count-Up Numbers & Scroll Reveals */
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.14 });
  document.querySelectorAll('.reveal-up').forEach(el => io.observe(el));

  const countObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = parseFloat(el.dataset.to);
      const dec = parseInt(el.dataset.dec || '0', 10);
      let start = 0;
      const t = setInterval(() => {
        start += target / 30;
        if (start >= target) { el.textContent = target.toFixed(dec); clearInterval(t); }
        else el.textContent = start.toFixed(dec);
      }, 32);
      countObserver.unobserve(el);
    });
  }, { threshold: 0.4 });
  document.querySelectorAll('.count-up').forEach(el => countObserver.observe(el));

  /* 5. Chapter I: Interactive Payment Lifecycle Wheel */
  const stages = [
    { num: '01', label: 'INITIATION', title: 'Initiation', desc: 'Validating corporate and bank payment initiation payloads (pain.001, MT103) for schema compliance, mandatory fields, and customer instructions.', chips: ['pain.001', 'MT103', 'Schema Check'] },
    { num: '02', label: 'PROCESSING', title: 'Processing', desc: 'End-to-end validation of enrichment, sanctions routing, MT↔MX translation rules, and duplicate/format checks across concurrent scheme workstreams.', chips: ['MT↔MX Map', 'pain.002', 'Python Validator'] },
    { num: '03', label: 'CLEARING', title: 'Clearing', desc: 'Testing RTGS and DNS clearing mechanisms across CHAPS, Fedwire, CHIPS, TARGET2, EURO1, Step1, SEPA, and MEPS with CBPR+ routing.', chips: ['RTGS', 'DNS', 'CBPR+'] },
    { num: '04', label: 'SETTLEMENT', title: 'Settlement', desc: 'Verifying correspondent banking flows, Nostro and Vostro account movements, real-time pacs.002 statuses, and SWIFT GPI UETR tracking.', chips: ['Nostro / Vostro', 'pacs.002', 'UETR'] },
    { num: '05', label: 'RECONCILE', title: 'Reconciliation', desc: 'Reconciling intraday debit/credit notifications (MT900/910, camt.054) and end-of-day statements (MT940/950, camt.053) plus camt.056 recalls.', chips: ['camt.053', 'camt.054', 'MT940 / MT950'] }
  ];
  const wheelArc = document.getElementById('wheel-arc');
  const wcActive = document.getElementById('wc-active');
  const wcName = document.getElementById('wc-name');
  const stageBadge = document.getElementById('stage-badge');
  const stageTitle = document.getElementById('stage-title');
  const stageDesc = document.getElementById('stage-desc');
  const stageChips = document.getElementById('stage-chips');

  document.querySelectorAll('.wheel-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.stage);
      const s = stages[idx];
      document.querySelectorAll('.wheel-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      wheelArc.style.transform = `rotate(${-90 + idx * 72}deg)`;
      wcActive.textContent = s.num;
      wcName.textContent = s.label;
      stageBadge.textContent = `STAGE ${s.num} OF 05`;
      stageTitle.textContent = s.title;
      stageDesc.textContent = s.desc;
      stageChips.innerHTML = s.chips.map(c => `<span>${c}</span>`).join('');
    });
  });

  /* 6. Chapter II: Global Corridors Map & Sliding Tabs */
  const schemeData = [
    { hub: 'UK', name: 'CHAPS', desc: 'High-Value RTGS • ISO 20022 Migration' },
    { hub: 'UK', name: 'Faster Payments Service', desc: 'Domestic Low-Value / Instant Rail' },
    { hub: 'US', name: 'Fedwire', desc: 'US High-Value RTGS Settlement' },
    { hub: 'US', name: 'CHIPS', desc: 'High-Value DNS Clearing House' },
    { hub: 'EU', name: 'TARGET2', desc: 'Eurozone Central Bank RTGS' },
    { hub: 'EU', name: 'SEPA', desc: 'Pan-European Credit Transfer & ACH' },
    { hub: 'EU', name: 'EURO1', desc: 'Pan-European High-Value DNS' },
    { hub: 'EU', name: 'Step1', desc: 'Single Euro Payment Clearing' },
    { hub: 'SG', name: 'MEPS', desc: 'Singapore RTGS • ISO 20022' },
    { hub: 'SG', name: 'CBPR+', desc: 'Cross-Border Payments & Reporting+' },
    { hub: 'SG', name: 'SWIFT GPI', desc: 'UETR End-to-End Global Tracking' }
  ];

  const strip = document.getElementById('scheme-strip');
  const hubTabs = [...document.querySelectorAll('.hub-tab')];
  const slider = document.getElementById('hub-slider');
  const arcs = [...document.querySelectorAll('.flow-arc')];
  const pins = [...document.querySelectorAll('.hub-pin')];

  function moveSlider(activeBtn) {
    const parent = activeBtn.parentElement.getBoundingClientRect();
    const r = activeBtn.getBoundingClientRect();
    slider.style.width = `${r.width}px`;
    slider.style.transform = `translateX(${r.left - parent.left - 5}px)`;
  }

  function setHub(hub) {
    const btn = hubTabs.find(b => b.dataset.hub === hub);
    hubTabs.forEach(b => b.classList.toggle('active', b === btn));
    if (btn) moveSlider(btn);

    arcs.forEach(a => {
      const match = hub === 'ALL' || a.dataset.corridor.includes(hub);
      a.classList.toggle('hot', hub !== 'ALL' && match);
      a.classList.toggle('dim', hub !== 'ALL' && !match);
    });
    pins.forEach(p => p.classList.toggle('active', hub !== 'ALL' && p.dataset.pin === hub));

    strip.innerHTML = schemeData
      .filter(s => hub === 'ALL' || s.hub === hub)
      .map(s => `<article class="scheme-tile"><span>${s.hub === 'SG' ? 'SG & GLOBAL' : s.hub}</span><h3>${s.name}</h3><p>${s.desc}</p></article>`)
      .join('');
  }

  hubTabs.forEach(b => b.addEventListener('click', () => setHub(b.dataset.hub)));
  pins.forEach(p => p.addEventListener('click', () => setHub(p.dataset.pin)));
  window.addEventListener('resize', () => {
    const active = document.querySelector('.hub-tab.active');
    if (active) moveSlider(active);
  });
  setTimeout(() => setHub('ALL'), 60);

  /* 7. Chapter III: MT & MX Coexistence Studio + Animated Stepper */
  const pairs = [
    { mt: 'MT103', mtCat: 'CAT 1', mtT: 'Single Customer Credit Transfer', mtD: 'Legacy customer-originated cross-border credit transfer format.', mx: 'pacs.008', mxT: 'FI to FI Customer Credit Transfer', mxD: 'Structured ISO 20022 XML credit transfer validated across CBPR+, CHAPS, Fedwire, CHIPS, TARGET2, EURO1, and MEPS.' },
    { mt: 'MT202', mtCat: 'CAT 2', mtT: 'General Financial Institution Transfer', mtD: 'Interbank treasury & liquidity instruction between institutions.', mx: 'pacs.009', mxT: 'Financial Institution Credit Transfer', mxD: 'Modern bank-to-bank settlement instruction with structured party identifiers.' },
    { mt: 'MT202 COV', mtCat: 'CAT 2', mtT: 'Cover Payment Transfer', mtD: 'Correspondent banking cover payment paired with underlying customer transfer.', mx: 'pacs.009', mxT: 'FI Credit Transfer (COV)', mxD: 'Coexistence mapping verified with CBPR+ and SWIFT GPI UETR continuity.' },
    { mt: 'MT900', mtCat: 'CAT 9', mtT: 'Confirmation of Debit', mtD: 'Debit advice sent to Nostro/Vostro account owner.', mx: 'camt.054', mxT: 'Bank to Customer Debit/Credit Notification', mxD: 'Real-time intraday debit notification supporting reconciliation.' },
    { mt: 'MT910', mtCat: 'CAT 9', mtT: 'Confirmation of Credit', mtD: 'Credit advice confirming incoming liquidity.', mx: 'camt.054', mxT: 'Bank to Customer Debit/Credit Notification', mxD: 'Real-time intraday credit notification across clearing rails.' },
    { mt: 'MT940', mtCat: 'CAT 9', mtT: 'Customer Statement Message', mtD: 'End-of-day account balance & transaction statement.', mx: 'camt.053', mxT: 'Bank to Customer Statement', mxD: 'Structured ISO 20022 statement verified for zero-regression reconciliation.' },
    { mt: 'MT950', mtCat: 'CAT 9', mtT: 'Statement Message', mtD: 'Interbank Nostro/Vostro statement report.', mx: 'camt.053', mxT: 'Bank to Customer Statement', mxD: 'Rich XML statement supporting automated balance checks.' },
    { mt: 'Status', mtCat: 'ACK', mtT: 'Payment Status Feedback', mtD: 'Acceptance or rejection feedback from network.', mx: 'pacs.002', mxT: 'FI to FI Payment Status Report', mxD: 'End-to-end payment status validation across RTGS and DNS schemes.' },
    { mt: 'Recall', mtCat: 'EXC', mtT: 'Cancellation / Recall Request', mtD: 'Exception request to cancel an executed instruction.', mx: 'camt.056', mxT: 'FI to FI Payment Cancellation Request', mxD: 'Validated exception & cancellation workflow across coexistence rails.' },
    { mt: 'Batch Init', mtCat: 'PAIN', mtT: 'Customer Payment Initiation', mtD: 'Single or batch corporate initiation instruction.', mx: 'pain.001', mxT: 'Customer Credit Transfer Initiation', mxD: 'Validated initiation XML for SEPA, Faster Payments, and ACH/Batch flows.' },
    { mt: 'Batch Stat', mtCat: 'PAIN', mtT: 'Customer Status Confirmation', mtD: 'Feedback sent back to initiating corporate.', mx: 'pain.002', mxT: 'Customer Payment Status Report', mxD: 'Confirms acceptance, processing, or rejection status end to end.' }
  ];

  const deck = document.getElementById('spec-deck');
  const mtCode = document.getElementById('mt-code');
  const mtCat = document.getElementById('mt-cat');
  const mtTitle = document.getElementById('mt-title');
  const mtDesc = document.getElementById('mt-desc');
  const mxCode = document.getElementById('mx-code');
  const mxTitle = document.getElementById('mx-title');
  const mxDesc = document.getElementById('mx-desc');
  const sheetMT = document.querySelector('.sheet-mt');
  const sheetMX = document.querySelector('.sheet-mx');

  let activePair = 0;
  function selectPair(i) {
    activePair = i;
    const p = pairs[i];
    sheetMT.classList.add('swap'); sheetMX.classList.add('swap');
    setTimeout(() => {
      mtCode.textContent = p.mt; mtCat.textContent = p.mtCat; mtTitle.textContent = p.mtT; mtDesc.textContent = p.mtD;
      mxCode.textContent = p.mx; mxTitle.textContent = p.mxT; mxDesc.textContent = p.mxD;
      sheetMT.classList.remove('swap'); sheetMX.classList.remove('swap');
    }, 150);
    deck.querySelectorAll('.spec-pill').forEach((el, idx) => el.classList.toggle('active', idx === i));
  }

  pairs.forEach((p, idx) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'spec-pill' + (idx === 0 ? ' active' : '');
    b.textContent = `${p.mt} ↔ ${p.mx}`;
    b.addEventListener('click', () => selectPair(idx));
    deck.appendChild(b);
  });

  // Pipeline playback
  const pipeSteps = [...document.querySelectorAll('.pipe-step')];
  const pipeFill = document.getElementById('pipe-fill');
  const pipeLog = document.getElementById('pipe-log');
  const runBtn = document.getElementById('run-sim');
  let simTimer = null;

  runBtn.addEventListener('click', () => {
    if (simTimer) clearInterval(simTimer);
    const p = pairs[activePair];
    const logs = [
      `[1/5] Parsed ${p.mt} / ${p.mx} payload via Python test data generator.`,
      `[2/5] Schema & business-rule validation passed for ${p.mx}.`,
      `[3/5] Bidirectional MT↔MX coexistence mapping verified.`,
      `[4/5] Routing confirmed with CBPR+ SWIFT GPI UETR tracking.`,
      `[5/5] Evidence pack generated in Jira — zero regression impact.`
    ];
    pipeSteps.forEach(s => s.classList.remove('active', 'done'));
    pipeFill.style.width = '0%';
    let idx = 0;

    function tick() {
      pipeSteps.forEach((s, i) => {
        s.classList.toggle('done', i < idx);
        s.classList.toggle('active', i === idx);
      });
      pipeFill.style.width = `${(idx / 4) * 100}%`;
      pipeLog.textContent = logs[idx];
      if (idx === 4) {
        setTimeout(() => pipeSteps[4].classList.add('done'), 450);
        clearInterval(simTimer);
        simTimer = null;
      }
      idx++;
    }
    tick();
    simTimer = setInterval(tick, 750);
  });

  /* 8. Chapter IV: Accordion Ledger */
  document.querySelectorAll('.acc-head').forEach(btn => {
    btn.addEventListener('click', () => {
      const row = btn.parentElement;
      const isOpen = row.classList.toggle('open');
      btn.setAttribute('aria-expanded', isOpen);
    });
  });

  /* 9. Chapter V: Technical Index Spring Tabs */
  const skillCatalog = {
    iso: ['pacs.008', 'pacs.009', 'pacs.002', 'camt.053', 'camt.054', 'camt.056', 'pain.001', 'pain.002'],
    swift: ['MT103', 'MT202', 'MT202 COV', 'MT900', 'MT910', 'MT940', 'MT950'],
    types: ['Domestic', 'Cross-Border', 'High-Value (RTGS)', 'Low-Value (ACH/Batch)', 'International Payment Flows'],
    domain: ['Payment Transaction Lifecycle', 'Clearing & Settlement Mechanisms', 'Correspondent Banking', 'Nostro & Vostro Accounts', 'Payment Processing & Settlement'],
    testing: ['Functional Testing', 'Integration Testing', 'Regression Testing', 'End-to-End Testing', 'Coexistence Testing (MT to MX)', 'Test Scope Definition', 'Test Case Design', 'Defect Tracking', 'Test Evidencing', 'Traceability Matrix'],
    tools: ['Python', 'Jira', 'IntelliJ IDEA', 'GitLab', 'MS Excel', 'STLC', 'SDLC', 'Agile', 'Scrum']
  };
  const stage = document.getElementById('skill-stage');
  function renderSkills(cat) {
    stage.innerHTML = skillCatalog[cat]
      .map((item, i) => `<span class="skill-chip" style="animation-delay:${i * 45}ms">${item}</span>`)
      .join('');
  }
  renderSkills('iso');
  document.querySelectorAll('.s-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.s-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderSkills(btn.dataset.cat);
    });
  });

  /* 10. Copy to Clipboard Banner */
  const banner = document.getElementById('copy-banner');
  let toastT;
  document.querySelectorAll('[data-copy]').forEach(el => {
    el.addEventListener('click', async () => {
      const val = el.dataset.copy;
      try { await navigator.clipboard.writeText(val); } catch {}
      banner.textContent = `Copied ${val}`;
      banner.classList.add('show');
      clearTimeout(toastT);
      toastT = setTimeout(() => banner.classList.remove('show'), 2200);
    });
  });
})();
