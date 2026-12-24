/* Monk Wrapped · letra estirada y sol de los 365 días. Necesita Creato 900 cargada.
   LETRAS.svg → para la pantalla · LETRAS.lienzo → lo mismo en un canvas (la tarjeta que se comparte) · LETRAS.sol → los 365 puntos */
window.LETRAS = (() => {
  const g = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), F = '900 700px Creato', visto = {};
  /* contorno de cada letra por filas: el hueco se mide de tinta a tinta, así la tilde de la Í no separa la A */
  const borde = ch => { if (visto[ch]) return visto[ch]; const c = g.canvas, X = 300, Y = 1000; c.width = 1500; c.height = 1300; g.font = F; g.fillText(ch, X, Y); const d = g.getImageData(0, 0, 1500, 1300).data, l = [], r = [];
    for (let y = 0; y < 1300; y += 4) { let a = 1e9, b = -1e9; for (let x = 0; x < 1500; x++) if (d[(y * 1500 + x) * 4 + 3] > 128) { if (a > 1e8) a = x; b = x } l.push(a - X); r.push(b - X) } return visto[ch] = { l, r, a: Math.min(...l), b: Math.max(...r) } };
  /* dónde va cada letra. Con una sola cifra no se estira a todo el ancho: queda deforme */
  const mide = (s, x0, y0, x1, y1, gap) => { const L = [...s], B = L.map(borde), P = [0]; if (L.length === 1) { const w = (y1 - y0) * (s === '1' ? .62 : .95), c = (x0 + x1) / 2; if (w < x1 - x0) { x0 = c - w / 2; x1 = c + w / 2 } }
    for (let i = 1; i < L.length; i++) { let m = -1e9; const u = B[i - 1], v = B[i]; for (let y = 0; y < u.r.length; y++) for (let k = -6; k <= 6; k++) if (u.r[y] > -1e8 && v.l[y + k] < 1e8) m = Math.max(m, u.r[y] - v.l[y + k]); P.push(P[i - 1] + (m > -1e8 ? m : u.b - v.a)) }
    g.font = F; let a = 0, b = 0; for (const ch of L) { const m = g.measureText(ch); a = Math.max(a, m.actualBoundingBoxAscent); b = Math.max(b, m.actualBoundingBoxDescent) }
    const k = (y1 - y0) * .026, n = L.length - 1, ini = Math.min(...B.map((q, i) => P[i] + q.a)), W0 = Math.max(...B.map((q, i) => P[i] + q.b)) - ini, sx = (x1 - x0 - k - n * (gap + k)) / W0, sy = (y1 - y0 - k) / (a + b), e = (gap + k) / sx;
    return { L, k, sx, sy, x: x0 + k / 2, y: y0 + k / 2 + a * sy, X: L.map((_, i) => P[i] - ini + i * e) } };
  const svg = (s, x0, y0, x1, y1, gap) => { const m = mide(s, x0, y0, x1, y1, gap); return `<g transform="translate(${m.x} ${m.y}) scale(${m.sx} ${m.sy})" fill="currentColor" stroke="currentColor" stroke-linejoin="round" style="font:900 700px Creato;letter-spacing:0">${m.L.map((ch, i) => `<text x="${m.X[i]}" y="0" stroke-width="${m.k}" vector-effect="non-scaling-stroke">${ch}</text>`).join('')}</g>` };
  /* número y unidad, uno encima del otro */
  const bloque = (num, uni, w, h) => { const c = h * .572; return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${num} ${uni}">${svg(num, 0, 0, w, c, h * .034)}${svg(uni, 0, c + h * .028, w, h, h * .024)}</svg>` };
  const lienzo = (o, s, x0, y0, x1, y1, gap) => { const m = mide(s, x0, y0, x1, y1, gap); o.save(); o.textAlign = 'left'; o.font = F; for (let v = 0; v < 25; v++) { const q = v * Math.PI / 12, r = v < 24 ? m.k / 2 : 0; o.setTransform(m.sx, 0, 0, m.sy, m.x + Math.cos(q) * r, m.y + Math.sin(q) * r); m.L.forEach((ch, i) => o.fillText(ch, m.X[i], 0)) } o.restore() };
  /* espiral de 365 puntos; los d primeros, encendidos del centro hacia fuera */
  const sol = (d, cx, cy, r0, R) => { const N = 365, p = Math.sqrt(Math.PI * (R * R - r0 * r0) / N), n = Math.min(d, N); return Array.from({ length: N }, (_, i) => { const f = (i + .5) / N, r = Math.sqrt(r0 * r0 + f * (R * R - r0 * r0)), a = i * 2.399963, on = i < n, q = on ? (n < 60 ? 1 : Math.min(1, (i + .5) / n)) : 0;
    return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, s: p * .56 * (.62 + .5 * f) * (on && n < 60 ? 1.35 : 1), on, q, a: on ? .55 + .45 * q : .24 } }) };
  return { bloque, lienzo, sol };
})();
