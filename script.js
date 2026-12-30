(() => {
  'use strict';

  /* 1. Interactive Neural Payment Network Canvas */
  const canvas = document.getElementById('network-canvas');
  const ctx = canvas.getContext('2d');
  let width, height, particles = [];
  const mouse = { x: null, y: null, radius: 140 };
  const ripples = [];

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  class Particle {
    constructor() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.vx = (Math.random() - 0.5) * 0.55;
      this.vy = (Math.random() - 0.5) * 0.55;
      this.size = Math.random() * 2 + 1;
      this.hue = Math.random() > 0.5 ? '#00f5ff' : '#a855f7';
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < 0 || this.x > width) this.vx *= -1;
      if (this.y < 0 || this.y > height) this.vy *= -1;

      if (mouse.x !== null) {
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const dist = Math.hypot(dx, dy);
        if (dist < mouse.radius && dist > 0) {
          const force = (mouse.radius - dist) / mouse.radius;
          this.x -= (dx / dist) * force * 2.2;
          this.y -= (dy / dist) * force * 2.2;
        }
      }
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = this.hue;
      ctx.fill();
    }
  }

  function initParticles() {
    particles = [];
    const count = Math.min(85, Math.floor((width * height) / 17000));
    for (let i = 0; i < count; i++) particles.push(new Particle());
  }
  initParticles();

  function animateCanvas() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
      particles[i].draw();
      for (let j = i + 1; j < particles.length; j++) {
        const dist = Math.hypot(particles[i].x - particles[j].x, particles[i].y - particles[j].y);
        if (dist < 130) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(0, 245, 255, ${(1 - dist / 130) * 0.16})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }

    for (let r = ripples.length - 1; r >= 0; r--) {
      const rp = ripples[r];
      rp.radius += 3.5;
      rp.alpha -= 0.018;
      if (rp.alpha <= 0) { ripples.splice(r, 1); continue; }
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(0, 245, 255, ${rp.alpha})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    requestAnimationFrame(animateCanvas);
  }
  animateCanvas();

  window.addEventListener('click', (e) => {
    ripples.push({ x: e.clientX, y: e.clientY, radius: 6, alpha: 0.65 });
  });

  /* 2. Custom Neon Cursor */
  const dot = document.getElementById('cursor-dot');
  const halo = document.getElementById('cursor-halo');
  let hx = 0, hy = 0;
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    dot.style.opacity = '1';
    halo.style.opacity = '1';
    dot.style.left = `${e.clientX}px`;
    dot.style.top = `${e.clientY}px`;
  });

  function animateHalo() {
    if (mouse.x !== null) {
      hx += (mouse.x - hx) * 0.16;
      hy += (mouse.y - hy) * 0.16;
      halo.style.left = `${hx}px`;
      halo.style.top = `${hy}px`;
    }
    requestAnimationFrame(animateHalo);
  }
  animateHalo();

  /* 3. Scroll Laser & Nav & Timeline Progress */
  const scrollLaser = document.getElementById('scroll-laser');
  const navbar = document.getElementById('navbar');
  const timelineProgress = document.getElementById('timeline-progress');

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    scrollLaser.style.width = `${pct}%`;
    navbar.classList.toggle('scrolled', scrollTop > 40);
    if (timelineProgress) {
      timelineProgress.style.height = `${Math.min(100, Math.max(0, (pct - 35) * 2.6))}%`;
    }
  });

  /* 4. Mobile Nav */
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  navToggle.addEventListener('click', () => {
    const open = navMenu.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', open);
  });
  navMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => navMenu.classList.remove('open')));

  /* 5. Scramble-Decode Hero Title */
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%*';
  const scrambleEl = document.querySelector('.scramble-text');
  function runScramble(el) {
    const target = el.dataset.value;
    let iter = 0;
    const timer = setInterval(() => {
      el.textContent = target.split('').map((ch, idx) => {
        if (ch === ' ') return ' ';
        if (idx < iter) return target[idx];
        return chars[Math.floor(Math.random() * chars.length)];
      }).join('');
      iter += 0.45;
      if (iter >= target.length) {
        el.textContent = target;
        clearInterval(timer);
      }
    }, 35);
  }
  if (scrambleEl) {
    runScramble(scrambleEl);
    scrambleEl.addEventListener('mouseenter', () => runScramble(scrambleEl));
  }

  /* 6. Reveal on Scroll & Animated Counters */
  const reveals = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14 });
  reveals.forEach(el => observer.observe(el));

  document.querySelectorAll('.metric-num').forEach(el => {
    const target = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    let current = 0;
    const step = target / 35;
    const timer = setInterval(() => {
      current += step;
      if (current >= target) {
        el.textContent = target.toFixed(decimals);
        clearInterval(timer);
      } else {
        el.textContent = current.toFixed(decimals);
      }
    }, 30);
  });

  /* 7. Spotlight & 3D Tilt Cards */
  document.querySelectorAll('.spotlight-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  });

  document.querySelectorAll('.holo-card, .tilt-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(700px) rotateY(${x * 12}deg) rotateX(${-y * 12}deg) translateY(-3px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  /* 8. Interactive MT <-> MX Coexistence Bridge */
  const mappings = [
    {
      mt: 'MT103', mtName: 'Single Customer Credit Transfer',
      mx: 'pacs.008', mxName: 'FI to FI Customer Credit Transfer',
      role: 'Cross-border & high-value customer credit transfer instruction',
      schemes: 'CBPR+, CHAPS, Fedwire, CHIPS, TARGET2, EURO1, MEPS'
    },
    {
      mt: 'MT202', mtName: 'General Financial Institution Transfer',
      mx: 'pacs.009', mxName: 'Financial Institution Credit Transfer',
      role: 'Bank-to-bank liquidity & treasury settlement instruction',
      schemes: 'CBPR+, CHAPS, Fedwire, CHIPS, TARGET2, MEPS'
    },
    {
      mt: 'MT202 COV', mtName: 'Cover Payment Transfer',
      mx: 'pacs.009', mxName: 'FI Credit Transfer (COV)',
      role: 'Correspondent banking cover payment linked to customer transfer',
      schemes: 'CBPR+, SWIFT GPI'
    },
    {
      mt: 'MT900', mtName: 'Confirmation of Debit',
      mx: 'camt.054', mxName: 'Bank to Customer Debit/Credit Notification',
      role: 'Real-time intraday debit notification for Nostro/Vostro accounts',
      schemes: 'CBPR+, TARGET2, CHAPS, MEPS'
    },
    {
      mt: 'MT910', mtName: 'Confirmation of Credit',
      mx: 'camt.054', mxName: 'Bank to Customer Debit/Credit Notification',
      role: 'Real-time intraday credit notification & liquidity reconciliation',
      schemes: 'CBPR+, TARGET2, CHAPS, MEPS'
    },
    {
      mt: 'MT940', mtName: 'Customer Statement Message',
      mx: 'camt.053', mxName: 'Bank to Customer Statement',
      role: 'End-of-day account statement for corporate & bank reconciliation',
      schemes: 'CBPR+, SEPA, TARGET2'
    },
    {
      mt: 'MT950', mtName: 'Statement Message',
      mx: 'camt.053', mxName: 'Bank to Customer Statement',
      role: 'Interbank account statement for Nostro/Vostro balance confirmation',
      schemes: 'CBPR+, SWIFT GPI'
    },
    {
      mt: 'ACK / NACK', mtName: 'Payment Status Feedback',
      mx: 'pacs.002', mxName: 'FI to FI Payment Status Report',
      role: 'Real-time acceptance, rejection, or pending status reporting',
      schemes: 'CBPR+, CHAPS, Fedwire, TARGET2, EURO1, Step1'
    },
    {
      mt: 'MT192 / 292', mtName: 'Request for Cancellation',
      mx: 'camt.056', mxName: 'FI to FI Payment Cancellation Request',
      role: 'Exception handling & recall workflow across clearing rails',
      schemes: 'CBPR+, SEPA, TARGET2'
    },
    {
      mt: 'PAIN INIT', mtName: 'Customer Initiation Batch',
      mx: 'pain.001', mxName: 'Customer Credit Transfer Initiation',
      role: 'Corporate-to-bank bulk/single payment initiation payload',
      schemes: 'SEPA, Faster Payments, ACH/Batch'
    },
    {
      mt: 'PAIN STAT', mtName: 'Customer Status Report',
      mx: 'pain.002', mxName: 'Customer Payment Status Report',
      role: 'End-to-end status confirmation back to initiating corporate',
      schemes: 'SEPA, Faster Payments, ACH/Batch'
    }
  ];

  const mtContainer = document.getElementById('mt-buttons');
  const mxContainer = document.getElementById('mx-buttons');
  const srcCode = document.getElementById('src-code');
  const srcName = document.getElementById('src-name');
  const tgtCode = document.getElementById('tgt-code');
  const tgtName = document.getElementById('tgt-name');
  const bridgeRole = document.getElementById('bridge-role');
  const bridgeSchemes = document.getElementById('bridge-schemes');

  function selectMapping(idx) {
    const m = mappings[idx];
    srcCode.textContent = m.mt;
    srcName.textContent = m.mtName;
    tgtCode.textContent = m.mx;
    tgtName.textContent = m.mxName;
    bridgeRole.textContent = m.role;
    bridgeSchemes.textContent = m.schemes;

    document.querySelectorAll('.msg-btn').forEach(btn => {
      btn.classList.toggle('active', Number(btn.dataset.idx) === idx);
    });
  }

  mappings.forEach((m, idx) => {
    const b1 = document.createElement('button');
    b1.className = 'msg-btn' + (idx === 0 ? ' active' : '');
    b1.textContent = m.mt;
    b1.dataset.idx = idx;
    b1.addEventListener('click', () => selectMapping(idx));
    mtContainer.appendChild(b1);

    const b2 = document.createElement('button');
    b2.className = 'msg-btn' + (idx === 0 ? ' active' : '');
    b2.textContent = m.mx;
    b2.dataset.idx = idx;
    b2.addEventListener('click', () => selectMapping(idx));
    mxContainer.appendChild(b2);
  });

  /* 9. Global Payment Schemes Matrix */
  const schemes = [
    { name: 'CHAPS', region: 'UK', type: 'High-Value RTGS • ISO 20022 Migration' },
    { name: 'Faster Payments Service', region: 'UK', type: 'Low-Value / Instant Retail Clearing' },
    { name: 'Fedwire', region: 'US', type: 'High-Value RTGS • Federal Reserve' },
    { name: 'CHIPS', region: 'US', type: 'High-Value Clearing • DNS / Netting' },
    { name: 'TARGET2', region: 'EU', type: 'Eurozone RTGS • Central Bank Settlement' },
    { name: 'SEPA', region: 'EU', type: 'Pan-European Credit Transfer & Batch' },
    { name: 'EURO1', region: 'EU', type: 'High-Value Pan-European DNS' },
    { name: 'Step1', region: 'EU', type: 'Cross-Border Single Euro Payments' },
    { name: 'MEPS', region: 'SG', type: 'Singapore RTGS • ISO 20022' },
    { name: 'CBPR+', region: 'SG', type: 'Global Cross-Border Payments & Reporting+' },
    { name: 'SWIFT GPI', region: 'SG', type: 'Global Payments Innovation • UETR Tracking' }
  ];

  const schemesGrid = document.getElementById('schemes-grid');
  function renderSchemes(filter) {
    schemesGrid.innerHTML = '';
    schemes
      .filter(s => filter === 'all' || s.region === filter)
      .forEach(s => {
        const card = document.createElement('article');
        card.className = 'scheme-card';
        card.innerHTML = `
          <span class="scheme-region">${s.region === 'SG' ? 'SG / GLOBAL' : s.region}</span>
          <h3 class="scheme-name">${s.name}</h3>
          <p class="scheme-type">${s.type}</p>
        `;
        schemesGrid.appendChild(card);
      });
  }
  renderSchemes('all');

  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderSchemes(btn.dataset.filter);
    });
  });

  /* 10. Copy to Clipboard Toast */
  const toast = document.getElementById('toast');
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2200);
  }

  document.querySelectorAll('[data-copy]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const val = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(val);
        showToast(`Copied: ${val}`);
      } catch {
        showToast(`Value: ${val}`);
      }
    });
  });
})();
