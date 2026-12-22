/* escenas.js · motor de escenas de Monk (plantilla de Mauro, monk-website-motion), adaptado al Wrapped:
   las escenas se pintan después de descifrar los datos, así que el motor arranca con Escenas.init().
   Cada <section class="scene" id="x"> tiene un .stage que se queda pegado; p va de 0 a 1 en su recorrido.
   - data-at=".3" data-to=".6": la pieza está encendida (.on) entre esos dos puntos.
   - Escenas.fn('id', p => {...}): lo que haga falta fotograma a fotograma.
   Con «reducir movimiento» no se anima nada: la página se lee entera, con los datos finales. */
(() => {
  const fx = !matchMedia('(prefers-reduced-motion: reduce)').matches, de = document.documentElement;
  const $$ = (s, e = document) => [...e.querySelectorAll(s)], cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const fns = {}; const fn = (id, f) => { (fns[id] = fns[id] || []).push(f) };
  const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  let started = false;

  function init() {
    if (fx) de.classList.add('fx');
    /* portada: las palabras suben una detrás de otra */
    $$('.hero h1').forEach(h => { h.innerHTML = h.textContent.trim().split(/\s+/).map((w, i) => `<span class="w" style="--k:${i}">${w}</span>`).join(' ') });
    requestAnimationFrame(() => setTimeout(() => $$('.hero').forEach(h => h.classList.add('go')), 80));

    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { rootMargin: '0px 0px -12% 0px' });
    $$('.rv').forEach(e => io.observe(e));
    if (!fx) return;

    /* cifra que sube con el dedo: data-valor en .n */
    $$('.cifra').forEach(s => { const n = s.querySelector('.n [data-num]'); if (!n) return; const v = +n.dataset.num;
      fn(s.id, p => { n.textContent = fmt(Math.round(cl((p - .05) / .5) * v)) }) });

    /* semana: cada barra se llena con su retraso */
    $$('.semana').forEach(s => { const bs = $$('.bar', s);
      fn(s.id, p => bs.forEach((b, i) => b.style.setProperty('--s', cl((p - .06 - i * .045) / .3).toFixed(3)))) });

    /* reloj: las agujas giran desde las 12 hasta su hora */
    $$('.hora').forEach(s => { const hr = s.querySelector('.hr'), mn = s.querySelector('.mn'), n = s.querySelector('[data-hm]'); if (!hr) return;
      const [H, M] = n.dataset.hm.split(':').map(Number), tot = (H % 24) * 60 + M;
      fn(s.id, p => { const k = cl((p - .05) / .55), m = Math.round(tot * k), h = Math.floor(m / 60), mi = m % 60;
        hr.style.transform = `rotate(${((m / 60) % 12) * 30}deg)`; mn.style.transform = `rotate(${m * 6}deg)`;
        n.textContent = `${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')}` }) });

    /* de cada 10: los Monks se encienden uno a uno */
    $$('.diez').forEach(s => { const is = $$('.mk img', s), v = +s.dataset.valor, n = s.querySelector('.n');
      fn(s.id, p => { const k = Math.round(cl((p - .1) / .5) * v); n.textContent = k; is.forEach((e, i) => e.classList.toggle('a', i < k)) }) });

    /* tarjetas que se apilan */
    $$('.pila').forEach(s => { const pc = $$('.pc', s), li = $$('.rail li', s), r = s.querySelector('.rail');
      fn(s.id, p => { const cur = Math.min(pc.length - 1, Math.floor(p * pc.length * 1.02));
        pc.forEach((c, i) => { c.classList.toggle('on', i <= cur); c.classList.toggle('past', i < cur) }); li.forEach((l, i) => l.classList.toggle('on', i <= cur)); r && r.style.setProperty('--p', cl(p * 1.02).toFixed(3)) }) });

    /* lluvia: cae un Monk por semana de racha (data-n), rebotan poco y se amontonan */
    $$('.lluvia').forEach(s => { const cv = s.querySelector('canvas'); let ya = false;
      fn(s.id, () => { if (ya || s.getBoundingClientRect().top > innerHeight * .3) return; ya = true;
        const ctx = cv.getContext('2d'), img = new Image(), W = cv.clientWidth, H = cv.clientHeight, dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const n = Math.max(1, Math.min(60, +cv.dataset.n || 1)), r = cl(Math.sqrt(W * H * .2 / (Math.PI * Math.max(n, 14))), 20, W > 700 ? 58 : 40), g = 2400, e = .3, z = r * 2.1;
        const bs = Array.from({ length: n }, (_, i) => ({ x: r + Math.random() * (W - 2 * r), y: -r - i * (H * 1.6 / n), vx: (Math.random() - .5) * 90, vy: 200 + Math.random() * 300, a: Math.random() * 6.28, va: (Math.random() - .5) * 6 }));
        let last, t0, calm = 0;
        const tick = t => { const h = Math.min(.033, (t - last) / 1000 || .016) / 3; last = t; let en = 0;
          for (let k = 0; k < 3; k++) { for (const b of bs) { b.vy += g * h; b.x += b.vx * h; b.y += b.vy * h; b.a += b.va * h; if (b.y > H - r) { b.y = H - r; b.vy *= -e; b.vx *= .86; b.va *= .7 } if (b.x < r) { b.x = r; b.vx = Math.abs(b.vx) * e } if (b.x > W - r) { b.x = W - r; b.vx = -Math.abs(b.vx) * e } }
            for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const p = bs[i], q = bs[j], dx = q.x - p.x, dy = q.y - p.y, d2 = dx * dx + dy * dy; if (d2 >= 4 * r * r || !d2) continue; const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, o = r - d / 2; p.x -= nx * o; p.y -= ny * o; q.x += nx * o; q.y += ny * o; const vn = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny; if (vn < 0) { const m = -(1 + e) * vn / 2; p.vx -= m * nx; p.vy -= m * ny; q.vx += m * nx; q.vy += m * ny; p.va *= .9; q.va *= .9 } } }
          ctx.clearRect(0, 0, W, H); for (const b of bs) { b.va *= .985; en += Math.abs(b.vx) + Math.abs(b.vy); ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a); if (W > 700) { ctx.shadowColor = 'rgba(10,15,22,.35)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 8 } ctx.drawImage(img, -z / 2, -z / 2 * .94, z, z * .94); ctx.restore() }
          calm = en / n < 12 ? calm + 1 : 0; if (calm < 30 && t - t0 < 12000) requestAnimationFrame(tick) };
        img.onload = () => { t0 = last = performance.now(); requestAnimationFrame(tick) }; img.src = cv.dataset.img }) });

    /* bucle: solo trabaja si el scroll se ha movido */
    const esc = $$('.scene').map(el => ({ el, at: $$('[data-at]', el) })); let y0 = -1;
    addEventListener('resize', () => { y0 = -1 });
    const bucle = () => { if (scrollY !== y0) { y0 = scrollY; for (const { el, at } of esc) { const r = el.getBoundingClientRect(); if (r.bottom < -50 || r.top > innerHeight * 1.05) continue;
        const len = r.height - innerHeight, p = len > 0 ? cl(-r.top / len) : 0; (fns[el.id] || []).forEach(f => f(p)); at.forEach(e => e.classList.toggle('on', p >= +e.dataset.at && p < (e.dataset.to ? +e.dataset.to : 9))) } } requestAnimationFrame(bucle) };
    requestAnimationFrame(bucle);
    /* deslizado suave (Lenis): si no carga, la página va igual con el scroll normal */
    const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js'; s.async = true;
    s.onload = () => { if (!window.Lenis) return; const l = new Lenis({ lerp: .085, wheelMultiplier: .9 }); const f = t => { l.raf(t); requestAnimationFrame(f) }; requestAnimationFrame(f) };
    document.head.appendChild(s);
  }
  window.Escenas = { fx, cl, fn, init: () => { if (!started) { started = true; init() } } };
})();
