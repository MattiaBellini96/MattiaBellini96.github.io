/* La Corona di Cenere — effetti della pagina */
(() => {
  'use strict';
  const EN = document.documentElement.lang === 'en';
  const calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* NAV: sfondo dopo lo scroll, barra di avanzamento, menu mobile */
  const nav = $('.nav'), bar = $('.progress'), heroBg = $('.hero-bg'), cits = $$('.citazione-bg');
  const onScroll = () => {
    const y = window.scrollY, h = document.documentElement.scrollHeight - innerHeight;
    if (nav) nav.classList.toggle('solid', y > 40);
    if (bar) bar.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    if (heroBg && !calmo && y < innerHeight * 1.2) heroBg.style.transform = `scale(1.08) translateY(${y * 0.25}px)`;
    if (!calmo) for (const c of cits) {
      const r = c.parentElement.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) c.style.transform = `translateY(${(r.top + r.height / 2 - innerHeight / 2) * -0.18}px)`;
    }
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const burger = $('.burger'), links = $('.links');
  if (burger && links) {
    burger.addEventListener('click', () => {
      const o = links.classList.toggle('open');
      burger.setAttribute('aria-expanded', o); burger.textContent = o ? '✕' : '☰';
    });
    $$('a', links).forEach(a => a.addEventListener('click', () => { links.classList.remove('open'); burger.textContent = '☰'; burger.setAttribute('aria-expanded', false); }));
  }

  /* Voce di menu attiva mentre si scorre */
  const voci = $$('.links a[href^="#"]');
  if (voci.length && 'IntersectionObserver' in window) {
    const perId = new Map(voci.map(a => [a.getAttribute('href').slice(1), a]));
    const so = new IntersectionObserver(es => es.forEach(e => {
      const a = perId.get(e.target.id);
      if (a && e.isIntersecting) { voci.forEach(v => v.classList.remove('attiva')); a.classList.add('attiva'); }
    }), { rootMargin: '-45% 0px -50% 0px' });
    perId.forEach((a, id) => { const s = document.getElementById(id); if (s) so.observe(s); });
  }

  /* Lume che segue il cursore (solo con mouse) */
  if (!calmo && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    const l = document.createElement('div'); l.className = 'lume'; document.body.appendChild(l);
    let tx = 0, ty = 0, x = 0, y = 0, acceso = false;
    addEventListener('mousemove', e => {
      tx = e.clientX; ty = e.clientY;
      if (!acceso) { acceso = true; x = tx; y = ty; l.classList.add('on'); }
    }, { passive: true });
    document.documentElement.addEventListener('mouseleave', () => l.classList.remove('on'));
    document.documentElement.addEventListener('mouseenter', () => { if (acceso) l.classList.add('on'); });
    const segui = () => { x += (tx - x) * 0.12; y += (ty - y) * 0.12; l.style.transform = `translate(${x}px,${y}px)`; requestAnimationFrame(segui); };
    requestAnimationFrame(segui);
  }

  /* Rivelazione delle sezioni e contatori */
  const conta = el => {
    const fine = +el.dataset.n, suff = el.dataset.s || '';
    if (calmo) { el.textContent = fine.toLocaleString(EN ? 'en' : 'it') + suff; return; }
    const t0 = performance.now(), dur = 1800;
    const step = t => {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(fine * e).toLocaleString(EN ? 'en' : 'it') + suff;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      $$('[data-n]', e.target).forEach(conta);
      io.unobserve(e.target);
    }), { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    $$('.reveal').forEach(el => io.observe(el));
  } else {
    $$('.reveal').forEach(el => { el.classList.add('in'); $$('[data-n]', el).forEach(conta); });
  }

  /* Braci che salgono */
  const cv = $('#braci');
  if (cv && !calmo) {
    const ctx = cv.getContext('2d');
    let W, H, dpr, braci = [];
    const nuova = (iniz) => {
      const cenere = Math.random() < 0.3;   // fiocchi di cenere che scendono, oltre alle braci che salgono
      return {
        cenere, x: Math.random() * W, y: iniz ? Math.random() * H : (cenere ? -10 : H + 10),
        r: cenere ? Math.random() * 1.4 + 0.6 : Math.random() * 2.2 + 0.4,
        vy: cenere ? -(Math.random() * 0.3 + 0.12) : Math.random() * 0.7 + 0.25,
        vx: (Math.random() - 0.5) * 0.3, fase: Math.random() * 6.28,
        vita: Math.random() * 0.5 + 0.5, hue: 18 + Math.random() * 26
      };
    };
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(140, W * H / 9000));
      braci = Array.from({ length: n }, () => nuova(true));
    };
    resize(); addEventListener('resize', resize);
    let visibile = true;
    new IntersectionObserver(e => { visibile = e[0].isIntersecting; }).observe(cv);
    const frame = t => {
      if (visibile) {
        ctx.clearRect(0, 0, W, H);
        ctx.globalCompositeOperation = 'lighter';
        for (const b of braci) {
          b.y -= b.vy; b.x += b.vx + Math.sin(t / 900 + b.fase) * 0.35;
          if (b.cenere) {
            const a = b.vita * 0.45 * Math.min(1, b.y / 80) * (0.7 + 0.3 * Math.sin(t / 400 + b.fase));
            ctx.fillStyle = `hsla(30,12%,72%,${Math.max(0, a)})`;
            ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.283); ctx.fill();
            if (b.y > H + 20) Object.assign(b, nuova(false));
            continue;
          }
          const alt = 1 - b.y / H;
          const a = Math.max(0, b.vita * (1 - alt * 0.9)) * (0.6 + 0.4 * Math.sin(t / 200 + b.fase));
          const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r * 5);
          g.addColorStop(0, `hsla(${b.hue},100%,70%,${a})`);
          g.addColorStop(0.35, `hsla(${b.hue - 8},100%,50%,${a * 0.5})`);
          g.addColorStop(1, 'hsla(10,100%,40%,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 5, 0, 6.283); ctx.fill();
          if (b.y < -20 || (a <= 0.01 && alt > 0.5)) Object.assign(b, nuova(false));
        }
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  /* Copertina che segue il mouse */
  const card = $('.cover-card');
  if (card && !calmo && matchMedia('(hover:hover)').matches) {
    const box = card.parentElement;
    box.addEventListener('mousemove', e => {
      const r = box.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `rotateY(${x * 16}deg) rotateX(${-y * 16}deg)`;
    });
    box.addEventListener('mouseleave', () => { card.style.transform = ''; });
  }

  /* Galleria: visore a tutto schermo */
  const lb = $('.lightbox');
  if (lb) {
    const img = $('img', lb), cap = $('p', lb);
    $$('.galleria figure').forEach(f => {
      f.tabIndex = 0;
      const apri = () => {
        const i = $('img', f); img.src = i.src; img.alt = i.alt;
        const fc = $('figcaption', f); cap.textContent = fc ? fc.textContent : '';
        lb.classList.add('open'); document.body.style.overflow = 'hidden';
      };
      f.addEventListener('click', apri);
      f.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); apri(); } });
    });
    const chiudi = () => { lb.classList.remove('open'); document.body.style.overflow = ''; };
    lb.addEventListener('click', chiudi);
    addEventListener('keydown', e => { if (e.key === 'Escape') chiudi(); });
  }

  /* Carosello dei personaggi */
  const car = $('.carosello');
  if (car) {
    const passo = () => { const v = car.querySelector('.volto'); return (v ? v.offsetWidth : 260) + 19; };
    const p = $('.frecce .prev'), n = $('.frecce .next');
    if (p) p.addEventListener('click', () => car.scrollBy({ left: -passo(), behavior: 'smooth' }));
    if (n) n.addEventListener('click', () => car.scrollBy({ left: passo(), behavior: 'smooth' }));
  }

  /* d20 */
  const d = $('.d20'), esito = $('.esito');
  if (d && esito) {
    const T = EN ? {
      20: 'Natural 20! A critical hit: even the Ash King takes a step back.',
      1: 'Critical failure… the blade slips, and the goblins are laughing.',
      alto: 'Success. The door gives way, the story moves on.',
      medio: 'By a hair. Luck is on your side, for now.',
      basso: 'Not enough. Something in the dark has noticed you.'
    } : {
      20: 'Venti naturale! Colpo critico: persino il Re Cinereo arretra di un passo.',
      1: 'Fallimento critico… la lama scivola, e i goblin ridono.',
      alto: 'Successo. La porta cede, la storia va avanti.',
      medio: 'Per un soffio. La fortuna è dalla tua parte, per ora.',
      basso: 'Non basta. Qualcosa nel buio si è accorto di te.'
    };
    const val = $('.val', d);
    let occupato = false;
    d.addEventListener('click', () => {
      if (occupato) return; occupato = true;
      const n = 1 + Math.floor(Math.random() * 20);
      d.classList.remove('rolla', 'crit', 'fail'); void d.offsetWidth; d.classList.add('rolla');
      esito.textContent = '…';
      let k = 0;
      const giro = setInterval(() => { val.textContent = 1 + Math.floor(Math.random() * 20); if (++k > 12) clearInterval(giro); }, 60);
      setTimeout(() => {
        clearInterval(giro); val.textContent = n;
        if (n === 20) d.classList.add('crit');
        if (n === 1) d.classList.add('fail');
        esito.textContent = n === 20 ? T[20] : n === 1 ? T[1] : n >= 14 ? T.alto : n >= 10 ? T.medio : T.basso;
        occupato = false;
      }, calmo ? 50 : 900);
    });
  }

  $$('.anno').forEach(e => { e.textContent = new Date().getFullYear(); });
})();
/* EPIC */
/* Video intro come sfondo dell'hero: solo in verticale e senza risparmio dati / reduced motion */
(function () {
  const v = document.querySelector('.hero-video'); if (!v || !v.dataset.src) return;
  const c = navigator.connection || {};
  const ok = matchMedia('(orientation: portrait)').matches
    && !matchMedia('(prefers-reduced-motion: reduce)').matches
    && !c.saveData && !/2g/.test(c.effectiveType || '');
  if (!ok) return;
  v.src = v.dataset.src; v.classList.add('on');
  const p = v.play(); if (p && p.catch) p.catch(() => v.classList.remove('on'));
})();
/* Dock di download: compare dopo l'hero, sparisce sulla CTA finale */
(function () {
  const d = document.querySelector('.dock'); if (!d) return;
  const fin = document.getElementById('accesso');
  let fineVisibile = false;
  const agg = () => d.classList.toggle('on', scrollY > innerHeight * .85 && !fineVisibile);
  if (fin && 'IntersectionObserver' in window) {
    new IntersectionObserver(e => { fineVisibile = e[0].isIntersecting; agg(); }, { threshold: .12 }).observe(fin);
  }
  addEventListener('scroll', agg, { passive: true }); agg();
})();
