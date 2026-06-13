// ===== Di Dark Inn — animated experience =====
(function () {
  'use strict';
  const isTouch = window.matchMedia('(hover: none)').matches;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = typeof gsap !== 'undefined';
  if (hasGsap && typeof ScrollTrigger !== 'undefined') gsap.registerPlugin(ScrollTrigger);

  /* ---- Lenis smooth scroll ---- */
  if (hasGsap && typeof Lenis !== 'undefined' && !reduceMotion) {
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  /* ---- Page enter ---- */
  const veil = document.querySelector('.page-veil');
  if (hasGsap) gsap.to('body', { opacity: 1, duration: .45, ease: 'power1.out' });
  else document.body.style.opacity = 1;

  /* ---- Split text helper ---- */
  function splitChars(el) {
    if (!el) return [];
    if (el.dataset.split === 'done') return el.querySelectorAll('.ch');
    const frag = document.createDocumentFragment();
    const walk = (node, em) => {
      if (node.nodeType === 3) {
        node.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span');
          w.className = 'word' + (em ? ' em' : '');
          [...part].forEach(c => { const s = document.createElement('span'); s.className = 'ch'; s.textContent = c; w.appendChild(s); });
          frag.appendChild(w);
        });
      } else if (node.nodeType === 1) { [...node.childNodes].forEach(n => walk(n, true)); }
    };
    [...el.childNodes].forEach(n => walk(n, false));
    el.innerHTML = ''; el.appendChild(frag); el.dataset.split = 'done';
    return el.querySelectorAll('.ch');
  }

  /* ---- Hero intro ---- */
  function heroIntro() {
    const hero = document.querySelector('.hero');
    if (!hero || !hasGsap) return;
    const chars = splitChars(hero.querySelector('h1'));
    const tl = gsap.timeline();
    tl.from('.navbar', { y: -56, opacity: 0, duration: .8, ease: 'power3.out' })
      .from(hero.querySelector('.hero-tag'), { y: 26, opacity: 0, duration: .6, ease: 'power3.out' }, '-=.4');
    if (chars.length) tl.from(chars, { yPercent: 130, stagger: .022, duration: 1, ease: 'power4.out' }, '-=.35');
    const p = hero.querySelector('.hero-p');
    if (p) tl.from(p, { y: 32, opacity: 0, duration: .7, ease: 'power3.out' }, '-=.55');
    const btns = hero.querySelectorAll('.hero-btns .btn');
    if (btns.length) tl.from(btns, { y: 26, opacity: 0, stagger: .12, duration: .6, ease: 'power3.out' }, '-=.4');
    const si = hero.querySelector('.scroll-ind');
    if (si) tl.from(si, { opacity: 0, duration: .6 }, '-=.2');
  }

  /* ---- Preloader (home) ---- */
  const pre = document.querySelector('.preloader');
  if (pre && hasGsap && !reduceMotion) {
    const num = pre.querySelector('.pre-num');
    const o = { v: 0 };
    gsap.to(o, {
      v: 100, duration: 1.7, ease: 'power2.inOut',
      onUpdate: () => { if (num) num.textContent = Math.round(o.v) + '%'; },
      onComplete: () => gsap.to(pre, { yPercent: -100, duration: .85, ease: 'power4.inOut', onComplete: () => { pre.remove(); heroIntro(); } })
    });
  } else { if (pre) pre.remove(); heroIntro(); }

  /* ---- Scroll animations ---- */
  if (hasGsap && typeof ScrollTrigger !== 'undefined' && !reduceMotion) {
    document.querySelectorAll('.split').forEach(h => {
      const chars = splitChars(h);
      gsap.from(chars, { yPercent: 120, duration: .8, ease: 'power4.out', stagger: .018, scrollTrigger: { trigger: h, start: 'top 86%' } });
    });
    gsap.utils.toArray('[data-reveal]').forEach(el => {
      const dir = el.dataset.reveal || 'up';
      const map = { up: { y: 70 }, down: { y: -70 }, left: { x: -80 }, right: { x: 80 }, zoom: { scale: .86 } };
      gsap.from(el, Object.assign({ opacity: 0, duration: 1, ease: 'power3.out', delay: +(el.dataset.delay || 0), scrollTrigger: { trigger: el, start: 'top 88%' } }, map[dir] || map.up));
    });
    gsap.utils.toArray('[data-speed]').forEach(el => {
      gsap.to(el, { yPercent: +el.dataset.speed, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: 1 } });
    });
    gsap.utils.toArray('.giant-bg').forEach(el => {
      gsap.fromTo(el, { xPercent: -56 }, { xPercent: -44, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: 1.2 } });
    });
    window.addEventListener('load', () => ScrollTrigger.refresh());
  }

  /* ---- 3D tilt cards ---- */
  if (!isTouch && typeof VanillaTilt !== 'undefined') {
    VanillaTilt.init(document.querySelectorAll('.tilt'), { max: 9, speed: 600, perspective: 900, glare: true, 'max-glare': .14, scale: 1.02 });
  }

  /* ---- Custom cursor ---- */
  if (!isTouch && hasGsap) {
    const dot = document.createElement('div'); dot.className = 'cursor-dot';
    const ring = document.createElement('div'); ring.className = 'cursor-ring';
    const lbl = document.createElement('span'); ring.appendChild(lbl);
    document.body.append(dot, ring);
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y;
    addEventListener('mousemove', e => { x = e.clientX; y = e.clientY; dot.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; });
    gsap.ticker.add(() => { rx += (x - rx) * .14; ry += (y - ry) * .14; ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`; });
    document.querySelectorAll('a, button, .tilt').forEach(el => {
      el.addEventListener('mouseenter', () => {
        const c = el.dataset.cursor;
        if (c) { lbl.textContent = c; ring.classList.add('label'); } else ring.classList.add('grow');
      });
      el.addEventListener('mouseleave', () => ring.classList.remove('grow', 'label'));
    });
  }

  /* ---- Ember particles ---- */
  if (!reduceMotion) {
    const cv = document.createElement('canvas'); cv.id = 'embers'; document.body.appendChild(cv);
    const ctx = cv.getContext('2d');
    let W, H; const P = [];
    const resize = () => { W = cv.width = innerWidth; H = cv.height = innerHeight; };
    resize(); addEventListener('resize', resize);
    const N = innerWidth < 768 ? 28 : 60;
    for (let i = 0; i < N; i++) P.push({ x: Math.random() * W, y: Math.random() * H, r: .6 + Math.random() * 1.8, vy: .25 + Math.random() * .65, vx: (Math.random() - .5) * .3, a: .15 + Math.random() * .5, ph: Math.random() * Math.PI * 2 });
    (function loop(t) {
      ctx.clearRect(0, 0, W, H);
      P.forEach(p => {
        p.y -= p.vy; p.x += p.vx + Math.sin(t / 1400 + p.ph) * .2;
        if (p.y < -12) { p.y = H + 12; p.x = Math.random() * W; }
        const fl = .7 + Math.sin(t / 300 + p.ph) * .3;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(212,162,78,${p.a * fl})`; ctx.fill();
      });
      requestAnimationFrame(loop);
    })(0);
  }

  /* ---- Magnetic buttons ---- */
  if (!isTouch && hasGsap) {
    document.querySelectorAll('.btn').forEach(b => {
      b.addEventListener('mousemove', e => {
        const r = b.getBoundingClientRect();
        gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .28, y: (e.clientY - r.top - r.height / 2) * .28, duration: .3 });
      });
      b.addEventListener('mouseleave', () => gsap.to(b, { x: 0, y: 0, duration: .5, ease: 'elastic.out(1,.45)' }));
    });
  }

  /* ---- Page transitions ---- */
  if (veil && hasGsap) {
    document.querySelectorAll('a[href]').forEach(a => {
      const href = a.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('http') || !href.endsWith('.html')) return;
      a.addEventListener('click', e => {
        e.preventDefault();
        gsap.set(veil, { transformOrigin: 'bottom' });
        gsap.to(veil, { scaleY: 1, duration: .5, ease: 'power4.inOut', onComplete: () => location.href = href });
      });
    });
  }

  /* ---- Navbar ---- */
  const nav = document.querySelector('.navbar');
  let lastY = 0;
  addEventListener('scroll', () => {
    const y = scrollY;
    if (nav) {
      nav.classList.toggle('scrolled', y > 50);
      nav.classList.toggle('nav-hidden', y > 420 && y > lastY);
    }
    lastY = y;
  });

  /* ---- Mobile menu ---- */
  const burger = document.querySelector('.hamburger');
  const links = document.querySelector('.nav-links');
  if (burger && links) {
    burger.addEventListener('click', () => { burger.classList.toggle('open'); links.classList.toggle('open'); });
    links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { burger.classList.remove('open'); links.classList.remove('open'); }));
  }

  /* ---- Testimonial slider ---- */
  const slides = document.querySelectorAll('.testimonial');
  const dotsWrap = document.querySelector('.t-dots');
  if (slides.length && dotsWrap) {
    let i = 0, timer;
    slides.forEach((_, idx) => {
      const b = document.createElement('button');
      b.setAttribute('aria-label', 'Testimonial ' + (idx + 1));
      b.addEventListener('click', () => { show(idx); restart(); });
      dotsWrap.appendChild(b);
    });
    const dots = dotsWrap.querySelectorAll('button');
    function show(n) { i = n; slides.forEach((s, k) => s.classList.toggle('active', k === i)); dots.forEach((d, k) => d.classList.toggle('active', k === i)); }
    function restart() { clearInterval(timer); timer = setInterval(() => show((i + 1) % slides.length), 5200); }
    show(0); restart();
  }

  /* ---- Menu tabs ---- */
  const tabs = document.querySelectorAll('.menu-tabs button');
  tabs.forEach(t => t.addEventListener('click', () => {
    tabs.forEach(b => b.classList.remove('active')); t.classList.add('active');
    document.querySelectorAll('.menu-panel').forEach(p => p.classList.remove('active'));
    const panel = document.getElementById(t.dataset.tab);
    if (panel) {
      panel.classList.add('active');
      if (hasGsap) gsap.from(panel.querySelectorAll('.menu-item'), { y: 34, opacity: 0, stagger: .05, duration: .55, ease: 'power3.out' });
    }
  }));

  /* ---- Counters ---- */
  const counters = document.querySelectorAll('.num[data-count]');
  if (counters.length) {
    const cio = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target, target = +el.dataset.count, suf = el.dataset.suffix || '';
        let cur = 0; const step = Math.max(1, Math.round(target / 70));
        const tick = setInterval(() => { cur += step; if (cur >= target) { cur = target; clearInterval(tick); } el.textContent = cur + suf; }, 22);
        cio.unobserve(el);
      });
    }, { threshold: .5 });
    counters.forEach(c => cio.observe(c));
  }

  /* ---- Lightbox ---- */
  const gLinks = Array.from(document.querySelectorAll('.gallery-grid a'));
  const lightbox = document.querySelector('.lightbox');
  if (gLinks.length && lightbox) {
    const lbImg = lightbox.querySelector('img');
    let cur = 0;
    const open = n => { cur = (n + gLinks.length) % gLinks.length; lbImg.src = gLinks[cur].href; lightbox.classList.add('open'); };
    gLinks.forEach((a, n) => a.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); open(n); }));
    lightbox.querySelector('.lb-close').addEventListener('click', () => lightbox.classList.remove('open'));
    lightbox.querySelector('.lb-prev').addEventListener('click', () => open(cur - 1));
    lightbox.querySelector('.lb-next').addEventListener('click', () => open(cur + 1));
    lightbox.addEventListener('click', e => { if (e.target === lightbox) lightbox.classList.remove('open'); });
    document.addEventListener('keydown', e => {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') lightbox.classList.remove('open');
      if (e.key === 'ArrowLeft') open(cur - 1);
      if (e.key === 'ArrowRight') open(cur + 1);
    });
  }

  /* ---- Forms ---- */
  document.querySelectorAll('form.js-form').forEach(form => {
    form.addEventListener('submit', e => {
      e.preventDefault();
      let ok = true;
      form.querySelectorAll('[required]').forEach(field => {
        const group = field.closest('.form-group');
        let valid = field.value.trim() !== '';
        if (valid && field.type === 'email') valid = /^\S+@\S+\.\S+$/.test(field.value);
        if (valid && field.type === 'tel') valid = /^[0-9+\-\s]{7,15}$/.test(field.value);
        group && group.classList.toggle('invalid', !valid);
        if (!valid) ok = false;
      });
      if (!ok) return;
      const fields = form.querySelector('.form-fields');
      const success = form.querySelector('.form-success');
      if (fields && success) { fields.style.display = 'none'; success.style.display = 'block'; }
    });
  });

  /* ---- Footer year ---- */
  document.querySelectorAll('.year').forEach(el => el.textContent = new Date().getFullYear());
})();
