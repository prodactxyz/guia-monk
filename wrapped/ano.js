(() => {
'use strict';
/* ============ DATOS ============
   Los de cada persona llegan descifrados desde index.html. Una pantalla solo sale si existe su dato. */
const D = window.WR_DATOS, IMG = window.IMG, EV = (t, p) => { try { window.WR_EV && window.WR_EV(t, p || {}) } catch (_) {} };
/* se cuenta hasta el día en que se sacaron los datos, no hasta el día en que se abre */
const HOY = new Date(Math.min(+new Date((D.fecha_datos || new Date().toISOString().slice(0, 10)) + 'T12:00:00'), +new Date(2026, 11, 31, 12)));
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v) };
const io3 = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, out3 = t => 1 - Math.pow(1 - t, 3);
const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const DK = 'LMXJVSD', DN = { L: 'lunes', M: 'martes', X: 'miércoles', J: 'jueves', V: 'viernes', S: 'sábados', D: 'domingos' };
const menos = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x) };

/* lo que se calcula de los datos */
const alta = new Date(D.fecha_alta + 'T12:00:00'), dd = (a, b) => Math.round((b - a) / 864e5);
const DIAS = Math.max(1, dd(alta, HOY)), ANO = Math.min(DIAS, dd(new Date(2025, 11, 31, 12), HOY));
/* qué días exactos: un 0 o un 1 por día desde el 1 de enero. Si no viene, no hay calendario por meses (nunca se inventa) */
const DIA = /^[01]*1[01]*$/.test(D.dias || '') ? D.dias.slice(0, 365) : '', USO = DIA ? [...DIA].filter(c => c === '1').length : Math.min(D.dias_uso_ano || 0, 365);
const REC = D.horas_recuperadas || 0, RACHA = D.racha_semanas || 0, PERDIDOS = Math.max(0, ANO - USO);
/* 3 horas al día son 1.095 al año. A 16 horas despierto por día, 68 días. Lo recuperado se cuenta igual */
const DESP = 16, MOVIL = Math.round(3 * 365 / DESP), RDIAS = REC >= 40 ? Math.round(REC / DESP) : 0;
const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], LM = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
let q0 = 0, sem0 = 3; const MESES = LM.map((n, m) => { const o = { m, n, d0: q0, w: sem0, uso: [...DIA.slice(q0, q0 + n)].filter(c => c === '1').length, v: Math.max(1, Math.min(n, DIA.length - q0)) }; q0 += n; sem0 = (sem0 + n) % 7; return o });
const MEJOR = MESES.reduce((a, b) => b.uso > a.uso || b.uso === a.uso && b.uso / b.n >= a.uso / a.n ? b : a), PERF = MESES.filter(x => x.uso === x.n).length, HAYMES = MEJOR.uso >= 5;
/* el año en 12 meses pequeños. Dice dónde va cada día y dónde va el nombre de cada mes */
const calendario = (cols, x, y, w, h, rot, hx = 1, hy = .7) => { const fi = 12 / cols, p = Math.min(w / (cols * 7 + (cols - 1) * hx), (h - fi * rot) / (fi * 6 + (fi - 1) * hy)), ox = x + (w - p * (cols * 7 + (cols - 1) * hx)) / 2, M = MESES.map(k => ({ x: ox + (k.m % cols) * (7 + hx) * p, y: y + Math.floor(k.m / cols) * ((6 + hy) * p + rot) + rot }));
  return { p, M, en: i => { const k = MESES.filter(z => z.d0 <= i).pop(), q = i - k.d0 + k.w; return [M[k.m].x + (q % 7 + .5) * p, M[k.m].y + (Math.floor(q / 7) + .5) * p] } } };
const u = (n, uno, varios) => n === 1 ? uno : varios;
const N = 365; let sel = -1, selM = -1;

/* ============ MEDIDAS Y FORMACIONES ============
   Cada formación dice dónde va cada Monk: x, y (centro, px), s (tamaño), r (giro), a (opacidad), l (encendido), c (tono de noche) */
const K = 7; let W, H, LH, CW, X0, F = {}, card; const gigH = e => Math.min(H * .25, CW * .62) * e;
const EI = innerHeight < 700 ? .8 : 1;
const nueva = () => { const f = new Float32Array(N * K); for (let i = 0; i < N; i++) { f[i * K] = W * (.5 + (rnd(i) - .5) * 1.7); f[i * K + 1] = H * (rnd(i + 900) > .5 ? 1.12 + rnd(i) * .2 : -.12 - rnd(i) * .2); f[i * K + 2] = 14; f[i * K + 3] = (rnd(i + 5) - .5) * 2; f[i * K + 5] = 1 } return f };
const pon = (f, i, x, y, s, a = 1, l = 1, r = 0, c = 0) => { if (i < N) f.set([x, y, s, r, a, l, c], i * K) };
function rejilla(n, x, y, w, h, hueco = .84) { let c = 1, p = 0; for (let k = 1; k <= n; k++) { const q = Math.min(w / k, h / Math.ceil(n / k)); if (q > p) { p = q; c = k } }
  const fi = Math.ceil(n / c), ox = x + (w - c * p) / 2 + p / 2, oy = y + (h - fi * p) / 2 + p / 2; return { p, c, fi, en: i => [ox + (i % c) * p, oy + Math.floor(i / c) * p], s: p * hueco } }

function medir() {
  const s = $('.t') || document.body; W = innerWidth; H = s.classList && s.classList.contains('t') ? s.offsetHeight : innerHeight; LH = $('#gl').offsetHeight || innerHeight; CW = Math.min(W - 44, 440); X0 = (W - CW) / 2;
  let g, f; F = {};
  /* un cuadrado por día. Primero en bloque (cuántos), luego en marco alrededor del Monk y luego en su calendario (cuáles) */
  { const y0 = 278 + gigH(EI), g = rejilla(N, X0 + 7, y0 + 4, CW - 14, H - 112 - y0, .82), blo = n => { const o = nueva(); for (let i = 0; i < N; i++) pon(o, i, ...g.en(i), g.s, i < n ? 1 : .2, i < n ? 1 : 0); return o }; F.movil = blo(MOVIL); F.tuyo = blo(RDIAS); F.caja = [y0, g.en(0)[1] + g.p * (g.fi - .5) + 6]; if (!DIA) F.dias = blo(USO) }
  if (DIA) { f = F.dias = nueva(); const y0 = 66 + gigH(.78) + 88, c = F.cal = calendario(3, X0, y0, CW, H - 18 - y0, 20); for (let i = 0; i < N; i++) { const si = DIA[i] === '1'; pon(f, i, ...c.en(i), c.p * .84, si ? 1 : i < DIA.length ? .2 : .08, si ? 1 : 0) } }
  /* los 365 días salen del Monk: anillos cuadrados que crecen hacia fuera, como un túnel */
  { const tunel = (cy, a, l) => { const o = nueva(), R0 = Math.min(W * .235, H * .125), q = 1.235; for (let i = 0; i < N; i++) { const k = Math.floor(i / 28), j = i % 28, R = R0 * Math.pow(q, k), d = j % 7, lado = Math.floor(j / 7), t = d / 7 * 2 - 1, [x, yy] = [[t, -1], [1, t], [-t, 1], [-1, -t]][lado]; pon(o, i, W / 2 + x * R, cy + yy * R, 2 * R / 7 * .62, (k > 12 ? 0 : a * Math.pow(.84, k)) * (cy + yy * R < 66 + gigH(1) + 84 ? .3 : 1), l) } return o };
    const m = Math.min(W * .4, H * .215); F.marco = tunel(H * .655, 1, 1); F.solC = { cy: H * .655, m };  }
  F.fuera = nueva();
  /* tu mejor mes, con un Monk por día */
  if (HAYMES) { f = F.mes = nueva(); const p = Math.min(CW / 7, H * .385 / 6), y = H * .59 + p / 2; F.mj = { p, y }; for (let i = 0; i < MEJOR.n; i++) { const q = i + MEJOR.w, si = DIA[MEJOR.d0 + i] === '1'; pon(f, i, W / 2 + (q % 7 - 3) * p, y + Math.floor(q / 7) * p, p * .86, 1, si ? 1 : 0) } }
  /* tu semana: de cada 10 lunes, cuántos (solo si hay un día que cambia de verdad) */
  if (D.semana) { f = F.semana = nueva(); const p = Math.min(CW / 7, H * .5 / 10), pw = Math.min(CW / 7, p * 1.18), y1 = H * .885; F.sem = { p, pw, x: W / 2 - 3 * pw, y1 }; [...DK].forEach((k, c) => { const v = Math.round(D.semana[k] / 10); for (let j = 0; j < 10; j++) pon(f, c * 10 + j, W / 2 + (c - 3) * pw, y1 - (j + .5) * p, p * .93, 1, j < v ? 1 : 0) }) }
  /* tu racha: una torre, un Monk por semana */
  if (RACHA) { f = F.racha = nueva(); const t = Math.ceil(RACHA / 12), por = Math.ceil(RACHA / t), alto = H * .45, s = Math.min(CW * (t > 1 ? .92 / t : .5), alto / (1 + .185 * (por - 1))); F.torre = { por, s }; for (let i = 0; i < RACHA; i++) { const c = Math.floor(i / por), j = i % por; pon(f, i, W / 2 + (c - (t - 1) / 2) * s * 1.06 + (rnd(i + 3) - .5) * s * .05, H * .945 - s / 2 - j * s * .185, s, 1, 1, (rnd(i + 40) - .5) * .07) } }
  /* uno solo, en medio: de aquí se abren las fotos */
  f = F.centro = nueva(); pon(f, 0, W / 2, H * .5, 120); { const q = RACHA ? F.racha.slice((RACHA - 1) * K) : f; F.boca = { x: q[0], y: q[1] - q[2] * .03, m: q[2] * .9 } }
  /* enero de 2027 empieza en viernes */
  { f = F.enero = nueva(); const p = Math.min(CW / 7, H * .46 / 5), y = H * .445; F.ene = { p, y, x: W / 2 - 3 * p }; for (let i = 0; i < 31; i++) { const q = i + 4; pon(f, i, W / 2 + (q % 7 - 3) * p, y + Math.floor(q / 7) * p, p * .86) } }
}

/* ============ GUION: una escena detrás de otra, sin cortes ============ */
const L = (h, k = 0) => `<div class="l" style="--k:${k}">${h}</div>`;
const E = [];
const gigante = (n, uni, k, e = 1) => L(`<div class="gig" data-num="${typeof n === 'number' ? fmt(n) : n}" data-u="${uni}" data-e="${e}"></div>`, k);
E.push({ id: 'sabias', len: .3, form: 'movil', punto: 1, sky: 'noche', osc: 1, html: `<div class="ar">${L('<p class="k pre">¿Sabías que 3 horas al día con el móvil son</p>')}${gigante(MOVIL, 'DÍAS', 1, EI)}${L('<p class="k">cada año?</p><p class="x">1.095 horas, a 16 horas despierto por día</p>', 3)}</div><div class="ab">${L('<span class="cue">Baja despacio<i></i></span>', 8)}</div>`,
  dyn: (o, t, h, ms) => { if (!pinta.t0) pinta.t0 = ms; const q = (ms - pinta.t0 - 700) / 1500; if (!menos && q < 1.2) for (let i = 0; i < MOVIL; i++) { const e = cl((q * (MOVIL + 6) - i) / 6); o[i * K + 4] = mix(.2, 1, e); o[i * K + 5] = e } } });
/* al bajar, los 68 días se convierten en los suyos: el número cambia, se encienden sus cuadrados y las fotos suben por detrás de un cristal */
const AHORA = u => Math.max(0, mix(MOVIL, RDIAS, io3(cl((u - .12) / 1.05))));
if (RDIAS) E.push({ id: 'tuyo', len: 3, vida: 1, form: 'tuyo', punto: 1, suave: 1, sky: 'noche', osc: 1, html: `<div class="ar">${L('<p class="k pre">Tú, este año, has recuperado</p>')}${gigante(RDIAS, u(RDIAS, 'DÍA', 'DÍAS'), 1, EI)}${L(`<p class="k">para vivir</p><p class="x">${fmt(REC)} ${u(REC, 'hora', 'horas')} monkeándote,<br>a 16 horas despierto por día</p>`, 2)}</div>`,
  dyn: (o, t, h, ms, u) => { const n = AHORA(u), f = ss(.2, .9, u); for (let i = 0; i < N; i++) { const e = cl(n - i); o[i * K + 4] = mix(mix(.2, .3, f), 1, e); o[i * K + 5] = e; o[i * K + 2] *= 1 + .05 * e * f } } });
/* el nombre manda. Si es muy largo para estirarlo, va en letra normal */
const NOM = String(D.nombre || '').trim().split(/\s+/)[0], corto = NOM.length > 1 && NOM.length < 11;
E.push({ id: 'portada', len: 1.8, form: 'marco', punto: 1, late: 1, sky: 'noche', osc: 1, html: `<div class="ar">${corto ? gigante(NOM.toUpperCase(), '2026', 0) + L('<h2>Este es tu año <span class="mel">monkeado</span></h2>', 2) : L(`<h1>${NOM ? NOM + ', este' : 'Este'} es tu año <span class="mel">monkeado</span></h1>`)}</div><img class="mk l" style="--k:3" id="mk0" alt="" src="${IMG.frente}">`,
  dyn: (o, t, h, ms) => { if (!menos) for (let i = 0; i < N; i++) { const w = Math.max(0, Math.sin(ms / 520 - Math.floor(i / 28) * .8)); o[i * K + 4] *= mix(1, .55 + .45 * w, t); o[i * K + 2] *= 1 + .1 * w * t } } });
if (USO) E.push({ id: 'dias', len: 2.6, form: 'dias', punto: 1, sky: 'noche', osc: 1, html: `<div class="ar">${gigante(USO, u(USO, 'DÍA', 'DÍAS'), 0, DIA ? .78 : 1)}${L(`<p class="k" id="calT">monkeándote este año</p><p class="x" id="calX">${D.horas_ano ? `En total, ${fmt(D.horas_ano)} ${u(D.horas_ano, 'hora', 'horas')}` : ''}${DIA ? `${D.horas_ano ? '. ' : ''}Toca un mes` : ''}</p>`, 2)}</div><div class="libre" id="calZ"></div>`,
  dyn: (o, t, h) => { const f = ss(.3, .8, t), tot = DIA ? DIA.length : USO; for (let i = 0; i < N; i++) { const j = i * K; if (F.dias[j + 5]) { const e = cl((h * 1.25 * (tot + 14) - i) / 14); o[j + 4] *= mix(1, mix(.2, 1, e), f); o[j + 5] *= mix(1, e, f) } if (selM >= 0 && DIA) { const m = MESES[selM]; if (i < m.d0 || i >= m.d0 + m.n) o[j + 4] *= .35 } } } });
if (D.semana) { const v = [...DK].map(k => D.semana[k]), a = v.indexOf(Math.max(...v)), b = v.indexOf(Math.min(...v));
  if (v[a] - v[b] >= 15) E.push({ id: 'semana', len: 2, form: 'semana', sky: 'dia', html: `<div class="ar">${L(`<h2 id="semT">Los ${DN[DK[a]]} son tu día. Los ${DN[DK[b]]} ${v[b] < 50 ? 'se te escapan' : 'te cuestan más'}.</h2>`)}${L('<p class="x" id="semX">Toca un día para verlo</p>', 2)}</div><div class="libre" id="semZ"></div>`,
    dyn: o => { for (let c = 0; c < 7; c++) for (let j = 0; j < 10; j++) { const i = c * 10 + j, m = sel < 0 || sel === c; o[i * K + 4] *= m ? 1 : .3; if (sel === c) o[i * K + 2] *= 1.05 } } }) }
if (RACHA > 1) E.push({ id: 'racha', len: 2.4, form: 'racha', sky: 'tarde', osc: 1, html: `<div class="ar">${gigante(RACHA, 'SEMANAS', 0)}${L('<p class="k">seguidas</p><p class="x">Tu racha más larga, con 3 días o más cada semana</p>', 2)}</div>`,
  dyn: (o, t, h) => { const m = h * (RACHA + .15); for (let i = 0; i < RACHA; i++) { const e = cl(m - i), q = 1 - out3(e); o[i * K + 1] -= q * H * .05; o[i * K + 2] *= 1 + q * .3; o[i * K + 3] += q * (rnd(i) - .5) * .7; o[i * K + 4] = ss(.02, .4, e); o[i * K + 5] = 1 } } });
/* las horas recuperadas y para qué dan: el número gigante va en la primera foto que salga */
[['libro', Math.round(REC / 8), n => `Con ese tiempo te lees <span class="mel">${fmt(n)} ${u(n, 'libro', 'libros')}</span>`], ['cena', Math.round(REC / 2), n => `${REC >= 8 ? 'O te da para' : 'Te da para'} <span class="mel">${fmt(n)} ${u(n, 'cena larga', 'cenas largas')}</span> sin mirar el móvil`]].filter(a => a[1] > 0).forEach(([f, n, t], i) =>
  E.push({ id: f, len: i ? 1.4 : 1.9, form: RACHA > 1 ? 'racha' : 'centro', sky: 'tarde', osc: 1, foto: f, clase: 'foto' + (i ? '' : ' cab'), html: `${i ? '' : `<div class="ar">${L('<p class="k pre">Este año has recuperado</p>')}${gigante(REC, u(REC, 'HORA', 'HORAS'), 1)}</div>`}<div class="ab">${L(`<h2>${t(n)}</h2>`, 2)}</div>` }));
/* su mejor mes. Sin calendario, o con muy pocos días, sale enero de 2027 */
if (HAYMES) E.push({ id: 'mejor', len: 2.2, form: 'mes', sky: 'dia', html: `<div class="ar">${L('<p class="k pre">Tu mejor mes ha sido</p>')}${gigante(MES[MEJOR.m].toUpperCase(), `${MEJOR.uso} DE ${MEJOR.v}`, 1)}${L(`<p class="k">${MEJOR.uso === MEJOR.v ? 'días monkeándote. Ni uno fuera' : 'días monkeándote'}</p>${PERF > 1 ? `<p class="x">Y ${PERF - 1} ${u(PERF - 1, 'mes más', 'meses más')} así de ${u(PERF - 1, 'completo', 'completos')}</p>` : '<p class="x">¿Lo superas en enero?</p>'}`, 2)}</div><div class="libre" id="mesZ"></div>`,
  dyn: (o, t, h) => { for (let i = 0; i < MEJOR.n; i++) o[i * K + 5] *= cl(h * 1.3 * (MEJOR.n + 1) - i) } });
/* enero de 2027. A quien se le escapó casi todo el año no se le echa en cara: elige él cuántos días */
const elige = !USO || PERDIDOS > 60, dEne = new Float32Array(31), meta = new Set();
if (!HAYMES) E.push({ id: 'enero', len: 2, form: 'enero', sky: 'dia', html: `<div class="ar">${L(`<h2 id="eneT">${elige ? 'Enero tiene 31 días.<br><span class="mel">¿A por cuántos vas?</span>' : PERDIDOS ? `Este año se te ${u(PERDIDOS, 'escapó', 'escaparon')} <span class="mel">${PERDIDOS} ${u(PERDIDOS, 'día', 'días')}</span>` : 'Este año no se te escapó <span class="mel">ni un día</span>'}</h2>`)}${L(`<p class="x" id="eneX">${elige ? 'Toca los que quieras' : 'Enero tiene 31. A por todos.'}</p>`, 2)}</div><div class="libre" id="eneZ"></div>`,
  dyn: (o, t, h) => { for (let i = 0; i < 31; i++) o[i * K + 5] = elige ? dEne[i] : cl(h * 32 - i) } });
E.push({ id: 'tarjeta', len: 1.6, form: 'fuera', punto: 1, sky: 'dia', sinlogo: 1, clase: 'lleva', html: `<div class="libre"><h2 class="l">Comparte <span class="mel">tu wrapped</span></h2><div class="l pase" style="--k:1" id="pase"></div><div class="l pil" style="--k:2"><button type="button" id="frase"></button><button type="button" id="foto">Cambiar foto</button></div><button class="l boton g" style="--k:3" id="comp" type="button"></button><div class="l enl" style="--k:4"><button class="sec" id="guarda" type="button">Guardar imagen</button><button class="sec" id="genero" type="button"></button></div></div>` });
/* el final. Las fotos caen una encima de otra y la última se abre a pantalla completa: ahí van las gracias y la reseña */
E.push({ id: 'album', len: 3.1, form: 'fuera', punto: 1, sky: 'dia', html: `<div class="ar">${L(`<h2>${USO > 60 ? 'Este año, lo bueno te ha pillado' : 'Que lo bueno te pille'} <span class="mel">sin el móvil en la mano</span></h2>`)}</div>` });
E.push({ id: 'fin', len: 1.3, late: 1, form: 'fuera', punto: 1, sky: 'dia', html: `<div class="ar">${corto ? gigante('GRACIAS', /^tú?$/i.test(NOM) ? 'A TI' : NOM.toUpperCase(), 1) : L(`<h1>${NOM ? 'Gracias, ' + NOM : 'Gracias'}</h1>`, 1)}${L(`<p class="k">${USO ? 'por monkearte este año' : 'por confiar en Monk'}</p>`, 3)}</div><div class="ab">${L('<p class="k">¿Nos cuentas cómo te ha ido?</p><p class="x">Estamos empezando y cada reseña nos ayuda muchísimo.</p>', 5)}${L('<a class="boton c g" id="resena" target="_blank" rel="noopener">Dejar mi reseña</a>', 7)}</div>` });

const txt = $('#txt'); let y = 0;
E.forEach((e, k) => { const s = document.createElement('section'); s.className = 't' + (e.osc ? ' o' : '') + (e.clase ? ' ' + e.clase : ''); s.id = 't-' + e.id; s.innerHTML = e.html; txt.append(s); e.el = s; e.y0 = y; y += e.len; e.nums = $$('[data-n]', s).map(n => ({ n, v: +n.dataset.n })) });
let TOTAL = y; const fotos = {};
E.filter(e => e.foto).forEach(e => { const f = document.createElement('figure'); f.className = e.foto; f.innerHTML = `<img alt="" src="${IMG[e.foto]}">`; $('#fotos').append(f); fotos[e.foto] = { f, i: f.firstChild } });

/* gente viviendo: columnas de fotos que suben por detrás. Encima, dos cristales: uno para el número y otro para los cuadrados.
   El borde del cristal lleva las mismas fotos ampliadas, que es lo que hace que parezca que doblan la luz (funciona igual en iPhone y Android) */
const vidaE = E.find(e => e.vida), vida = $('#vida'), lente = $('#lente'), cris = $$('#cristal i'), num = $('#num'); let cols = [], anchoV = 0, dichoN = '';
function montaVida() { if (!vidaE) return; if (anchoV !== W) { anchoV = W; const n = W < 700 ? 3 : 6; cols = []; [vida, lente.firstElementChild].forEach(cont => { cont.innerHTML = ''; for (let c = 0; c < n; c++) { const d = document.createElement('div'); d.className = 'col'; const mias = IMG.vida.filter((_, i) => i % n === c), tira = n > 3 ? [...mias, ...IMG.vida.filter((_, i) => i % n === (c + 3) % n)] : mias; d.innerHTML = [...tira, ...tira].map(s => `<img alt="" decoding="async" src="${s}">`).join(''); cont.append(d); (cols[c] = cols[c] || []).push(d) } }) }
  const x = X0 - 12, w = CW + 24, [a, b] = F.caja, C = [[54, a - 28 - 54], [a - 16, b - a + 30]]; cris.forEach((g, i) => g.style.cssText = `left:${x}px;width:${w}px;top:${C[i][0]}px;height:${C[i][1]}px`);
  const rr = (x, y, w, h, r) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}z`, g = 7; lente.style.clipPath = `path(evenodd,"${C.map(([y, h]) => rr(x, y, w, h, 30) + rr(x + g, y + g, w - 2 * g, h - 2 * g, 23)).join('')}")` }
function mueveVida(p, ms) { if (!vidaE) return; const sig = E[E.indexOf(vidaE) + 1], u = p - vidaE.y0, sale = cl((p - sig.y0) / .5), hay = u > 0 && sale < 1; [vida, lente, cris[0].parentNode].forEach(x => x.style.visibility = hay ? 'visible' : 'hidden'); if (!hay) return; if (!menos) sucio = Math.max(sucio, 2);
  const e = ss(.55, .95, u) * (1 - cl(sale * 4)); vida.style.opacity = 1 - sale; lente.style.opacity = e * .75; cris.forEach((g, i) => { const q = out3(cl((u - .02 - i * .07) / .4)); g.style.opacity = q * (1 - sale); g.style.transform = `translate3d(0,${((1 - q) * 46 - sale * 60).toFixed(1)}px,0) scale(${(.94 + .06 * q).toFixed(4)})` });
  cols.forEach((par, c) => { const m = par[0].offsetHeight / 2; if (!m) return; const v = [26, 38, 31, 42, 28, 35][c], entra = (1 - out3(cl((u - .06 - c % 3 * .1) / 1))) * LH * 1.05, y = ((menos ? 0 : ms / 1000 * v) + Math.max(0, u) * v * 7 + c * 190) % m, tr = `translate3d(0,${(entra - y - sale * 120).toFixed(1)}px,0)`; par.forEach(d => d.style.transform = tr) }) }
/* la pila de fotos y la playa del final */
const album = $('#album'), albE = E.find(e => e.id === 'album'), finE = E.find(e => e.id === 'fin'), GIRO = [-6, 5, -3, 7, -5, 3, -2.5], DX = [-.05, .06, -.03, .04, -.06, .03, 0], DY = [.02, -.03, .03, -.01, .02, -.02, 0]; let pila = [], playa, AL;
album.innerHTML = IMG.pila.map(x => `<img class="pf" alt="" decoding="async" src="${x}">`).join('') + `<i class="pf som"></i><figure><div><img class="b" alt="" src="${IMG.playaB}"><img class="p" alt="" decoding="async" src="${IMG.playa}"></div></figure>`; pila = $$('.pf', album); playa = $('figure', album);
function montaAlbum() { const y0 = H < 700 ? 150 : 176, m = Math.min(W * .75, (H - y0 - 50) / 1.25 * .9, 400), an = W / LH > .62, iw = an ? Math.min(W, LH * .95) : Math.max(W, LH / 2.141), ih = iw * 2.141, top = -cl(ih * .485 - (66 + gigH(1) + 70), 0, Math.max(0, ih - LH));
  AL = { m, h: m * 1.25, cy: y0 + (H - y0) / 2 - 6, px: W / 2, py: top + ih * .575, s0: m * 1.12 / iw }; pila.forEach((f, i) => f.style.cssText = `width:${m}px;height:${m * 1.25}px;left:${(W - m) / 2 + DX[i] * m}px;top:${AL.cy - m * .625 + DY[i] * m}px`);
  const [b, f] = $$('img', playa); b.style.cssText = `left:0;width:100%;top:${top}px;height:${ih}px`; f.style.cssText = `left:${(W - iw) / 2}px;width:${iw}px;top:${top}px;height:${ih}px`; f.classList.toggle('an', iw < W); playa.firstChild.style.transformOrigin = `${AL.px}px ${AL.py}px`; playa.style.transformOrigin = `${W / 2}px ${AL.cy}px` }
function mueveAlbum(p, ms) { const u = p - albE.y0, n = pila.length; album.style.visibility = u > 0 ? 'visible' : 'hidden'; if (u <= 0) return; const q = io3(cl((p - finE.y0) / .5));
  const cae = i => { const e = out3(cl((u - .04 - i * .38) / .55)); return [(1 - e) * LH * 1.05, mix(GIRO[i] * 3.2, GIRO[i], e)] };
  pila.forEach((f, i) => { const [y, g] = cae(i); f.style.visibility = q > .97 || y > LH ? 'hidden' : 'inherit'; f.style.transform = `translate3d(0,${y.toFixed(1)}px,0) rotate(${g.toFixed(2)}deg)` }); pila[n - 1].style.opacity = 1 - q;
  const [y, g] = cae(n - 1), w = mix(AL.m, W, q), h = mix(AL.h, LH, q), cx = W / 2, cy = mix(AL.cy, LH / 2, q), a = mix(22, 0, q * q); playa.style.setProperty('--q', q.toFixed(3)); playa.style.visibility = y > LH ? 'hidden' : 'inherit'; playa.style.transform = `translate3d(0,${y.toFixed(1)}px,0) rotate(${(g * (1 - q)).toFixed(2)}deg)`;
  playa.style.clipPath = q >= 1 ? 'none' : `inset(${(cy - h / 2).toFixed(1)}px ${(W - cx - w / 2).toFixed(1)}px ${(LH - cy - h / 2).toFixed(1)}px ${(cx - w / 2).toFixed(1)}px round ${a.toFixed(1)}px)`;
  playa.firstChild.style.transform = `translate3d(0,${((AL.cy - AL.py) * (1 - q)).toFixed(1)}px,0) scale(${(mix(AL.s0, 1, q) * (menos ? 1 : 1 + q * .02 * (1 - Math.cos(ms / 4200)))).toFixed(4)})` }
/* un solo número para las dos pantallas: por eso se ve cambiar */
function mueveNum(k, uu) { if (!vidaE) return; const i = E.indexOf(vidaE), n = k < i ? MOVIL : k > i ? RDIAS : Math.round(AHORA(uu)), si = k < i || k === i; num.classList.toggle('on', si); const cl0 = n + '|' + CW + '|' + H; if (!si || dichoN === cl0) return; dichoN = cl0; num.innerHTML = LETRAS.bloque(fmt(n), u(n, 'DÍA', 'DÍAS'), CW - 26, gigH(EI)) }

/* ============ LIENZO: todos los Monks de una sola vez (WebGL) ============ */
const cv = $('#gl'), gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false }); let prog, U = {}, ib, listo = false, dpr = 1;
const buf = new Float32Array(N * K);
if (gl) {
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(o); return o };
  prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, `#version 300 es
  layout(location=0) in vec2 q;layout(location=1) in vec4 a;layout(location=2) in vec3 b;uniform vec3 V;uniform vec2 T;out vec2 u;out vec3 k;
  void main(){float M=1.62;vec2 p=q*a.z*M;float c=cos(a.w),s=sin(a.w);p=mat2(c,s,-s,c)*p+a.xy;p-=vec2(V.x*.5,T.y);
  float z=-p.y*sin(T.x);p.y*=cos(T.x);p*=950./(950.+z);p+=vec2(V.x*.5,T.y);u=q*M;k=b;gl_Position=vec4(p.x/V.x*2.-1.,1.-p.y/V.y*2.,0,1);}`));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, `#version 300 es
  precision highp float;in vec2 u;in vec3 k;uniform sampler2D M;uniform float O,P;out vec4 o;
  float caja(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
  void main(){vec2 t=u+.5;vec2 dn=smoothstep(vec2(.5),vec2(.488),abs(u));vec4 m=texture(M,clamp(t,.004,.996),-.6)*dn.x*dn.y;
  float d=caja(u-vec2(.015,.075),vec2(.45,.45),.16),e=caja(u-vec2(.0,.03),vec2(.455,.46),.16);
  float s=.34*(1.-smoothstep(-.1,.2,d))+.26*(1.-smoothstep(-.02,.055,e));s*=k.y*mix(1.,1.25,O);
  vec3 c=m.rgb;c=mix(c,c*vec3(.93,.98,1.05),O*.6)*mix(1.13,1.0,O);c=mix(c,c*vec3(.43,.51,.6),k.z*m.a);
  float v=mix(mix(.3,.17,O),1.,k.y);m=vec4(c,m.a)*v;
  vec4 som=vec4(vec3(.07,.11,.16)*s,s);vec4 mk=m+som*(1.-m.a);float dq=caja(u,vec2(.5),.15),al=1.-smoothstep(-max(fwidth(u.x),.02),0.,dq);vec4 pt=vec4(mix(vec3(.663,.769,.835),vec3(1.),k.y)*al,al);o=mix(mk,pt,P)*k.x;}`));
  gl.linkProgram(prog); gl.useProgram(prog); ['V', 'T', 'O', 'P', 'M'].forEach(n => U[n] = gl.getUniformLocation(prog, n));
  const qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-.5, -.5, .5, -.5, -.5, .5, .5, .5]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferData(gl.ARRAY_BUFFER, buf.byteLength, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, K * 4, 0); gl.vertexAttribDivisor(1, 1); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 3, gl.FLOAT, false, K * 4, 16); gl.vertexAttribDivisor(2, 1);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
}
/* lo mismo con las fotos de la página */
const otra = i => { if (!(i instanceof HTMLImageElement) || i.src.startsWith('data:') || i.src.startsWith('blob:') || i.onerror) return; const v = +(i.dataset.v || 0) + 1; if (v < 4) { i.dataset.v = v; setTimeout(() => i.src = i.src.split('?')[0] + '?r=' + v, 400 * v) } }; addEventListener('error', e => otra(e.target), true); $$('img').forEach(i => { if (i.complete && !i.naturalWidth) otra(i) });
const imgMonk = new Image(); let vMonk = 0; imgMonk.onerror = () => { if (vMonk++ < 3) setTimeout(() => imgMonk.src = IMG.monk + '?r=' + vMonk, 400 * vMonk) }; imgMonk.onload = () => { if (gl) { gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, imgMonk); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE) } listo = true; sucio = 60 }; imgMonk.src = IMG.monk;

/* ============ CÁMARA Y FOTOGRAMA ============ */
const cur = new Float32Array(N * K), RND = Array.from({ length: N }, (_, i) => [rnd(i + 77), rnd(i + 300) - .5, rnd(i + 500) - .5]);
const cam = e => { const f = F[e.form], i = e.foco || 0, g = e.grande ? Math.min(W * .74, 340, H * .4) * e.grande : 0; return { i, z: g ? g / F.pitch : 1, x: g ? W / 2 : f[i * K], y: g ? H * .5 : f[i * K + 1] + (e.sube || 0) * H } };
let act = -1, vis = scrollY, sucio = 60, last = 0, dedo = { x: 0, y: 0, f: 0, on: 0 }, ondas = [];
const cielos = ['dia', 'tarde', 'noche'].map(s => $('.sky .' + s));

function fotograma(ms) {
  requestAnimationFrame(fotograma); const dt = Math.min(.05, (ms - last) / 1000 || .016); last = ms;
  const obj = scrollY, d = obj - vis; if (Math.abs(d) > .3) { vis += menos ? d : d * (1 - Math.exp(-dt * 13)); sucio = 40 } else vis = obj;
  if (elige) for (let i = 0; i < 31; i++) { const q = meta.has(i) ? 1 : 0; if (Math.abs(dEne[i] - q) > .004) { dEne[i] += (q - dEne[i]) * Math.min(1, dt * 9); sucio = 10 } }
  dedo.f += ((dedo.on ? 1 : 0) - dedo.f) * Math.min(1, dt * 7); if (dedo.f > .01) sucio = Math.max(sucio, 4);
  ondas = ondas.filter(o => ms - o.t < 1500); if (ondas.length) sucio = 4;
  if ((act <= 0 || E[act].late) && !menos) sucio = Math.max(sucio, 2);
  if (!listo || sucio-- <= 0) return;
  pinta(vis / innerHeightEst(), ms);
}
const visto = new Set(); let tVista = performance.now();
function vista(v) { const now = performance.now(); EV('pantalla', { indice: v, pantalla: E[v].id, n_pantallas: E.length, primera_vez: !visto.has(v), segundos_anterior: Math.round((now - tVista) / 100) / 10 }); visto.add(v); tVista = now }
let vh0; const innerHeightEst = () => vh0;
function pinta(p, ms) {
  p = cl(p, 0, TOTAL - .001); let k = E.length - 1; while (k > 0 && p < E[k].y0) k--;
  const e = E[k], a = k ? E[k - 1] : e, u = p - e.y0, TR = Math.min(1, e.len * .55); let t = k ? cl(u / TR) : 1; if (menos) t = t > .5 ? 1 : 0; const h = k ? cl((u - TR * .62) / Math.max(.2, e.len - TR * .62 - .42)) : 1;
  /* textos */
  const v = k === 0 ? 0 : t > .46 ? k : -1;
  if (v !== act) { act = v; if (v >= 0) vista(v); E.forEach((x, i) => x.el.classList.toggle('on', i === v)); const m = E[v < 0 ? k : v]; document.body.classList.toggle('osc', !!m.osc); document.body.classList.toggle('sinlogo', !!m.sinlogo); document.body.classList.toggle('fin', m.id === 'fin') }
  e.nums.forEach(({ n, v }) => { const c = e.cuenta ? e.cuenta(t, h) : out3(cl((t - .35) / .65)), s = fmt(Math.round(v * c)); if (n.textContent !== s) n.textContent = s });
  /* cielo */
  const sk = ['dia', 'tarde', 'noche'], tc = ss(.1, .9, t), ns = sk.indexOf(e.sky), as = sk.indexOf(a.sky);
  cielos.forEach((c, i) => { const o = i === 0 ? 1 : (ns === i ? tc : 0) + (as === i ? 1 - tc : 0); c.style.opacity = as !== ns && i && i === Math.min(as, ns) && ns && as ? 1 : o });
  const osc = mix(as ? as === 1 ? .55 : 1 : 0, ns ? ns === 1 ? .55 : 1 : 0, tc);
  /* cada Monk, de donde estaba a donde va */
  const A = F[a.form], B = F[e.form], ca = cam(a), cb = cam(e), suave = e.suave || a.form === e.form;
  const te = io3(t), z = ca.z * Math.pow(cb.z / ca.z, te);
  for (let i = 0; i < N; i++) { const [r0, r1, r2] = RND[i], j = i * K; let q = suave ? te : io3(cl((t - r0 * .3) / .7)); const s = suave ? 0 : Math.sin(Math.PI * q);
    for (let m = 0; m < K; m++) cur[j + m] = mix(A[j + m], B[j + m], q);
    if (s) { cur[j] += r1 * 90 * s; cur[j + 1] += r2 * 70 * s; cur[j + 2] *= 1 + .35 * s * (r0 + .4); cur[j + 3] += r1 * 1.5 * s } }
  if (e.dyn) e.dyn(cur, t, h, ms, u); mueveNum(k, u);
  if (a.dyn && a !== e && t < 1 && !suave) { /* sale como estaba */ const c2 = cur; }
  /* foco de cámara */
  const fi = e.foco !== undefined ? e.foco : a.foco || 0, zoom = ca.z !== 1 || cb.z !== 1 || e.sube || a.sube;
  let ox = 0, oy = 0, px = 0, py = 0; if (zoom) { px = mix(A[fi * K], B[fi * K], suave ? te : te); py = mix(A[fi * K + 1], B[fi * K + 1], te); const sa = a.foco === fi || ca.z === 1 ? (ca.z === 1 ? [A[fi * K], A[fi * K + 1] + (a.sube || 0) * H] : [ca.x, ca.y]) : [ca.x, ca.y], sb = cb.z === 1 ? [B[fi * K], B[fi * K + 1] + (e.sube || 0) * H] : [cb.x, cb.y]; ox = mix(sa[0], sb[0], te); oy = mix(sa[1], sb[1], te) }
  /* el sol respira en la portada y en la despedida */
  const late = menos ? 0 : (e.late && e.id !== 'portada' ? t : 0) + (a !== e && a.late && a.id !== 'portada' ? 1 - t : 0);
  for (let i = 0; i < N; i++) { const j = i * K; let x = cur[j], y = cur[j + 1], s = cur[j + 2]; if (zoom) { x = (x - px) * z + ox; y = (y - py) * z + oy; s *= z } if (late) s *= 1 + .16 * late * Math.sin(ms / 620 - i * .021);
    if (dedo.f > .01 && s < 60) { const dx = x - dedo.x, dy = y - dedo.y, g = Math.exp(-(dx * dx + dy * dy) / 2600) * dedo.f; s *= 1 + .75 * g; x += dx * .22 * g; y += dy * .22 * g }
    for (const o of ondas) { const w = Math.hypot(x - o.x, y - o.y) - (ms - o.t) * .75, g = Math.exp(-w * w / 1800) * (1 - (ms - o.t) / 1500); s *= 1 + .7 * g; y -= 9 * g }
    buf[j] = x; buf[j + 1] = y; buf[j + 2] = s; buf[j + 3] = cur[j + 3]; buf[j + 4] = cur[j + 4]; buf[j + 5] = cur[j + 5]; buf[j + 6] = cur[j + 6] }
  const tilt = mix(a.tumba || 0, e.tumba || 0, te) + (menos ? 0 : Math.sin(Math.PI * t) * (k ? (suave ? 0 : .42) : 0));
  if (gl) { gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform3f(U.V, W, LH, 0); gl.uniform2f(U.T, tilt, H * .56); gl.uniform1f(U.O, osc); gl.uniform1f(U.P, mix(a.punto || 0, e.punto || 0, ss(.1, .75, t))); gl.bufferSubData(gl.ARRAY_BUFFER, 0, buf); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, N) }
  mueveVida(p, ms); mueveAlbum(p, ms);
  /* fotos: el hueco tiene la forma del Monk */
  E.forEach((x, i) => { if (!x.foto) return; const f = fotos[x.foto], sig = E[i + 1], ini = i && E[i - 1].foto ? 0 : .5; let o = cl((p - x.y0 - ini) / .62), c = sig.foto ? (p > sig.y0 + .66 ? 1 : 0) : 0, g = 1;
    if (o <= 0 || c >= 1 || (!sig.foto && p > sig.y0 + .42)) { f.f.style.visibility = 'hidden'; return } f.f.style.visibility = 'visible';
    o = io3(o); if (!sig.foto) g = 1 - io3(cl((p - sig.y0) / .42)); const q = o * g, B0 = F.boca, m = ini || !sig.foto && g < 1 ? B0.m : 0, bx = m ? B0.x : W / 2, by = m ? B0.y : H * .5, cx = mix(bx, W / 2, q), w = mix(m, W, q), hh = mix(m, LH, q), cy = mix(by, LH / 2, q), r = mix(m * .27, 0, Math.pow(q, 3)) + 90 * q * (1 - q) * 2;
    f.f.style.clipPath = `inset(${(cy - hh / 2).toFixed(1)}px ${(W - cx - w / 2).toFixed(1)}px ${(LH - cy - hh / 2).toFixed(1)}px ${(cx - w / 2).toFixed(1)}px round ${r.toFixed(1)}px)`; f.i.style.transform = `scale(${(1.32 - .22 * o - .1 * cl((p - x.y0) / (x.len + .6))).toFixed(4)})` });
}

/* ============ LO QUE SE TOCA ============ */
const zona = (cont, x, y, w, h, lab, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'hit'; b.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; b.setAttribute('aria-label', lab); b.onclick = ev => { fn(ev); sucio = 40 }; cont.append(b); return b };
const eti = (c, x, y, t) => { const s = document.createElement('span'); s.className = 'eti'; s.style.cssText = `left:${x}px;top:${y}px`; s.textContent = t; c.append(s); return s };
function zonas() {
  $$('.gig').forEach(b => b.innerHTML = LETRAS.bloque(b.dataset.num, b.dataset.u, CW, gigH(+b.dataset.e)));
  [['#mk0', F.solC]].forEach(([q, c]) => { $(q).style.cssText += `;width:${c.m}px;left:${(W - c.m) / 2}px;top:${c.cy - c.m * .5}px` });
  if (vidaE) { const g = $('#t-sabias .gig'), l = g.parentNode; num.style.cssText = `left:${(W - CW) / 2 + 13}px;width:${CW - 26}px;top:${l.parentNode.offsetTop + l.offsetTop}px`; dichoN = '' }
  else $('#t-sabias .gig').style.visibility = 'inherit'; /* sin horas no hay número que baje: se enseña el 68 de siempre */
  const s = $('#semZ'); if (s) { s.innerHTML = ''; const g = F.sem, tit = s._t || (s._t = [$('#semT').innerHTML, $('#semX').textContent]); [...DK].forEach((k, c) => { const x = W / 2 + (c - 3) * g.pw, v = Math.round(D.semana[k] / 10); eti(s, x, g.y1 + 8, k); zona(s, x - g.pw / 2, g.y1 - g.p * 10, g.pw, g.p * 10 + 34, `${DN[k]}: ${v} de cada 10`, () => { sel = sel === c ? -1 : c; $$('.eti', s).forEach((e, i) => e.classList.toggle('si', i === sel)); $('#semT').innerHTML = sel < 0 ? tit[0] : `${v} de cada 10 ${DN[k]}`; $('#semX').textContent = sel < 0 ? tit[1] : 'monkeándote' }) }) }
  const cz = $('#calZ'); if (cz && DIA) { cz.innerHTML = ''; const c = F.cal, T = $('#calT'), X = $('#calX'), t0 = cz._t || (cz._t = [T.textContent, X.textContent]); MESES.forEach(k => { const o = c.M[k.m], e = eti(cz, o.x + 3.5 * c.p, o.y - 19, MES[k.m].slice(0, 3)); e.classList.add('mes');
    zona(cz, o.x - 3, o.y - 20, c.p * 7 + 6, c.p * 6 + 22, `${MES[k.m]}: ${k.uso} de ${k.n} días`, () => { selM = selM === k.m ? -1 : k.m; $$('.eti', cz).forEach((q, i) => q.classList.toggle('si', i === selM)); T.textContent = selM < 0 ? t0[0] : `En ${MES[k.m]}, ${k.uso} ${u(k.uso, 'día', 'días')}`; X.textContent = selM < 0 ? t0[1] : k.uso === k.n ? 'El mes entero' : k.v < k.n ? `De los ${k.v} que llevamos` : `De los ${k.n} que tiene` }) }) }
  const mz = $('#mesZ'); if (mz) { mz.innerHTML = ''; [...DK].forEach((k, c) => eti(mz, W / 2 + (c - 3) * F.mj.p, F.mj.y - F.mj.p / 2 - 24, k)) }
  const z = $('#eneZ'), g = F.ene; if (z) z.innerHTML = ''; if (z) [...DK].forEach((k, c) => eti(z, W / 2 + (c - 3) * g.p, g.y - g.p / 2 - 26, k));
  if (z && elige) for (let i = 0; i < 31; i++) { const q = i + 4, x = W / 2 + (q % 7 - 3) * g.p, y = g.y + Math.floor(q / 7) * g.p; const b = zona(z, x - g.p / 2, y - g.p / 2, g.p, g.p, `${i + 1} de enero`, () => { meta.has(i) ? meta.delete(i) : meta.add(i); b.setAttribute('aria-pressed', meta.has(i)); $('#eneT').innerHTML = meta.size ? `En enero voy a por <span class="mel">${meta.size} ${u(meta.size, 'día', 'días')}</span>` : 'Enero tiene 31 días.<br><span class="mel">¿A por cuántos vas?</span>' }) }
  colocaTarjetas();
}

/* ============ COMPARTE TU WRAPPED: la tarjeta de 1080 × 1920 es la misma que se ve y la que se comparte ============ */
/* cada frase lleva su número. Solo salen las que esa persona puede decir con sus datos */
const NUEVO = !!window.WR_NUEVO, mk = () => fem ? 'monkeada' : 'monkeado';
const FR = [USO && { id: 'dias', t: () => [`Este año he estado ${mk()}`], n: USO, u: u(USO, 'DÍA', 'DÍAS'), pie: NUEVO ? () => '¿y tú?' : 0, g: 1 },
  NUEVO && USO > 1 && { id: 'contesto', t: () => ['Si no te contesté,', `estaba ${mk()}`], n: USO, u: 'DÍAS', g: 1 },
  REC && { id: 'horas', t: () => NUEVO ? ['Mientras hacías scroll,', 'yo he recuperado'] : ['Este año monkeándome', 'he recuperado'], n: REC, u: u(REC, 'HORA', 'HORAS') },
  RDIAS && { id: 'quitado', t: () => ['Este año le he quitado', 'al móvil'], n: RDIAS > 90 ? Math.floor(RDIAS / 30.4) : RDIAS, u: RDIAS > 90 ? 'MESES' : u(RDIAS, 'DÍA', 'DÍAS'), pie: () => `estando ${mk()}`, g: 1 },
  NUEVO && USO && { id: 'reels', t: () => ['Perdón por no ver', 'tus reels'], n: USO, u: u(USO, 'DÍA', 'DÍAS'), pie: () => `estando ${mk()}`, g: 1 },
  NUEVO && REC && { id: 'scroll', t: () => ['Este año he scrolleado'], n: REC, u: u(REC, 'HORA', 'HORAS'), pie: () => 'menos' },
  NUEVO && REC && { id: 'mama', t: () => ['Mamá, te he hecho caso'], n: REC, u: u(REC, 'HORA', 'HORAS'), pie: () => 'menos de móvil' }].filter(Boolean);
/* fotos: color de la letra y si lleva algo por delante de la letra */
const FO = [...(window.WR_FOTO ? [{ id: 'caravana', s: IMG.caraF, tapa: IMG.caraD, tinta: '#263245' }] : []), ...(NUEVO ? [...(window.WR_FOTO ? [['amigos', 0], ['cima', .12]] : [['cima', .12], ['amigos', 0]]), ['roca', .1], ['sendero', .1], ['pareja', .3], ['siesta', .25]].map(([id, v]) => ({ id, s: IMG.tj + id + '.webp', tinta: '#F0F0F0', velo: v + .12 })) : [])];
const DIS = NUEVO ? ['marco', 'paisaje', 'recuerdos'] : ['paisaje'], ND = DIS.length, lado = i => { const r = (i - dis + ND) % ND; return r > ND / 2 ? r - ND : r }; /* en rueda: siempre hay una a cada lado */
let dis = NUEVO ? 1 : 0, fr = 0, fo = 0, fem = !!D.fem; const cache = {}, imgs = {};
const carga = s => imgs[s] || (imgs[s] = new Promise((ok, ko) => { const i = new Image(); let v = 0; i.onload = () => ok(i); i.onerror = () => v++ < 3 && !s.startsWith('data:') ? setTimeout(() => i.src = s + '?r=' + v, 400 * v) : (delete imgs[s], ko()); i.src = s }));
/* si la conexión se corta al bajar una letra, se vuelve a pedir (3 veces). Sin esto saldría la letra de serie del móvil */
const LETRA = [['Creato', 400, 'assets/fonts/creato-display-regular.woff2'], ['Creato', 700, 'assets/fonts/creato-display-bold.woff2'], ['Creato', 900, 'assets/fonts/creato-display-black.otf'], ['Melodrame', 400, 'assets/fonts/melodrame.woff2']];
const espera = ms => new Promise(ok => setTimeout(ok, ms)), letra = async ([f, p, src]) => { const hay = () => [...document.fonts].some(x => x.family.replace(/"/g, '') === f && x.weight == p && x.status === 'loaded'); try { await document.fonts.load(`${p} 40px ${f}`, 'Í8') } catch (_) { } for (let v = 0; v < 3 && !hay(); v++) { await espera(400 * (v + 1)); try { const x = new FontFace(f, await (await fetch(src, { cache: 'reload' })).arrayBuffer(), { weight: String(p) }); await x.load(); document.fonts.add(x) } catch (_) { } } };
let pidiendo; const listas = () => pidiendo || (pidiendo = Promise.all(LETRA.map(letra)));
const clave = d => [d, FR[fr].id, FO[fo].id, fem && FR[fr].g].join();
const cubre = (g, i, x, y, w, h, r = 0, giro = 0) => { const k = Math.max(w / i.width, h / i.height); g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(giro); g.beginPath(); (g.roundRect || g.rect).call(g, -w / 2, -h / 2, w, h, r); g.clip(); g.drawImage(i, -i.width * k / 2, -i.height * k / 2, i.width * k, i.height * k); g.restore() };
async function tarjeta(d) { const c0 = clave(d), q = FR[fr], fs = q.t(), ph = FO[fo]; if (cache[c0]) return cache[c0]; await listas();
  const c = document.createElement('canvas'), w = c.width = 1080, h = c.height = 1920, g = c.getContext('2d'), dos = fs.length > 1, num = typeof q.n === 'number' ? fmt(q.n) : q.n;
  const otras = d === 'recuerdos' ? IMG.vida : [], [lg, gr, fot, de, ...vs] = await Promise.all([carga(IMG.logoT), carga(IMG.grano), carga(ph.s), ph.tapa && d === 'paisaje' && carga(ph.tapa), ...otras.map(carga)]);
  const frase = (y, tam = 70) => { g.textAlign = 'center'; g.font = `700 ${tam}px Creato`; g.letterSpacing = `${-tam / 100}px`; fs.forEach((t, i) => g.fillText(t, 540, y + i * tam * 1.14)) }, noche = () => { const r = g.createRadialGradient(540, 1100, 0, 540, 1100, 1250); [[0, '#40587a'], [.48, '#2a3a51'], [.84, '#1a2431'], [1, '#141c26']].forEach(a => r.addColorStop(...a)); g.fillStyle = r; g.fillRect(0, 0, w, h) };
  const grano = () => { g.globalAlpha = .16; g.globalCompositeOperation = 'overlay'; g.fillStyle = g.createPattern(gr, 'repeat'); g.fillRect(0, 0, w, h); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over' };
  const logo = y => { const lw = 58 * lg.width / lg.height; g.drawImage(lg, 540 - lw / 2, y, lw, 58) };
  /* pie: una línea debajo del número. El bloque sube un poco para que quepa */
  const sube = q.pie ? { paisaje: 78, letras: 74, marco: 56, recuerdos: 40 }[d] : 0, Y = y => y - sube, pie = y => { if (!q.pie) return; g.textAlign = 'center'; g.font = '700 70px Creato'; g.letterSpacing = '-0.7px'; g.fillText(q.pie(), 540, y) };
  if (d === 'paisaje') { cubre(g, fot, 0, 0, w, h); if (ph.velo) { const r = g.createLinearGradient(0, 0, 0, h); [[0, ph.velo + .22], [.5, ph.velo], [.62, 0], [.8, 0], [1, .5]].forEach(([p, a]) => r.addColorStop(p, `rgba(15,22,31,${a})`)); g.fillStyle = r; g.fillRect(0, 0, w, h) }
    g.fillStyle = ph.tinta; LETRAS.lienzo(g, num, 60, Y(dos ? 412 : 360), 1020, q.pie ? 590 : 700, 20); LETRAS.lienzo(g, q.u, 60, q.pie ? 606 : 716, 1020, q.pie ? 786 : 946, 14); frase(Y(dos ? 285 : 317)); if (de) g.drawImage(de, 0, 700, 1080, 1080 * de.height / de.width); pie(868); logo(1735) }
  if (d === 'letras') { /* la foto vive dentro de las letras */ noche(); grano(); const k = document.createElement('canvas'); k.width = w; k.height = h; const z = k.getContext('2d'); z.fillStyle = '#000'; LETRAS.lienzo(z, num, 50, Y(470), 1030, Y(1120), 22); LETRAS.lienzo(z, q.u, 50, Y(1146), 1030, Y(1610), 18); z.globalCompositeOperation = 'source-in'; cubre(z, fot, 0, 330, w, 1400); z.fillStyle = 'rgba(240,240,240,.2)'; z.globalCompositeOperation = 'source-atop'; z.fillRect(0, 0, w, h); g.drawImage(k, 0, 0); g.fillStyle = '#F0F0F0'; frase(Y(dos ? 320 : 380)); pie(1628); logo(1735) }
  if (d === 'marco') { noche(); grano(); g.save(); g.shadowColor = 'rgba(6,10,16,.55)'; g.shadowBlur = 70; g.shadowOffsetY = 34; g.fillStyle = '#1a2431'; g.beginPath(); (g.roundRect || g.rect).call(g, 140, Y(470), 800, 800, 176); g.fill(); g.restore(); cubre(g, fot, 140, Y(470), 800, 800, 176); g.fillStyle = '#F0F0F0'; frase(Y(dos ? 305 : 350)); LETRAS.lienzo(g, num, 60, Y(1130), 1020, Y(1430), 20); LETRAS.lienzo(g, q.u, 60, Y(1446), 1020, Y(1650), 14); pie(1682); logo(1758) }
  if (d === 'recuerdos') { noche(); const cw = 330, hueco = 26; [0, 1, 2].forEach(col => { let y = -[120, 330, 40][col], j = col + fo; while (y < h) { const im = j === col + fo + 3 && col === 1 ? fot : vs[(j * 5 + col) % vs.length], ah = cw * Math.min(1.45, im.height / im.width); cubre(g, im, 19 + col * (cw + hueco), y, cw, ah, 34); y += ah + hueco; j += 3 } });
    const r = g.createLinearGradient(0, 0, 0, h); [[0, .12], [.2, .4], [.31, .8], [.67, .8], [.78, .3], [.88, .3], [1, .65]].forEach(([p, a]) => r.addColorStop(p, `rgba(24,34,47,${a})`)); g.fillStyle = r; g.fillRect(0, 0, w, h); g.fillStyle = '#F0F0F0'; frase(Y(dos ? 620 : 660)); LETRAS.lienzo(g, num, 60, Y(dos ? 750 : 710), 1020, Y(1050), 20); LETRAS.lienzo(g, q.u, 60, Y(1066), 1020, Y(1290), 14); pie(1338); logo(1735) }
  const b = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .93)); return cache[c0] = { b, url: URL.createObjectURL(b) } }
let vez = 0;
async function pintaTarjetas() { const v = ++vez, r = await Promise.all(DIS.map(d => tarjeta(d))); if (v !== vez) return; $$('#pase button').forEach((b, i) => { b.firstChild.src = r[i].url; b.className = i === dis ? 'on' : 'lado'; b.style.setProperty('--d', lado(i)); b.setAttribute('aria-label', i === dis ? 'Tu tarjeta: ' + FR[fr].t().join(' ') + ' ' + FR[fr].n + ' ' + FR[fr].u + (FR[fr].pie ? ' ' + FR[fr].pie() : '') : 'Ver el otro diseño') });
  $('#frase').textContent = 'Cambiar frase'; $('#frase').hidden = FR.length < 2; $('#foto').hidden = FO.length < 2; const ge = $('#genero'); ge.hidden = !FR[fr].g; ge.textContent = fem ? 'Poner monkeado' : 'Poner monkeada'; ge.setAttribute('aria-label', 'Cambiar a ' + ge.textContent) }
function colocaTarjetas() { const p = $('#pase'); if (!p) return; const alto = Math.max(230, Math.min(H - 336, 560, W * (ND > 1 ? .56 : .74) * 16 / 9)), w = alto * 9 / 16; p.style.height = alto + 'px'; p.style.setProperty('--w', w + 'px'); p.style.setProperty('--x', Math.min(w * .98, W / 2 - 8 - w * .42) + 'px') }
if (!FR.length) { $('#t-tarjeta').remove(); const i = E.findIndex(x => x.id === 'tarjeta'), q = E[i].len; E.splice(i, 1); E.slice(i).forEach(x => x.y0 -= q); TOTAL -= q } else {
  $('#pase').innerHTML = DIS.map(() => '<button type="button"><img alt=""></button>').join('');
  const pon1 = i => { i = (i + ND) % ND; if (i === dis) return; dis = i; EV('tarjeta_diseno', { diseno: DIS[i] }); pintaTarjetas() };
  $$('#pase button').forEach((b, i) => b.onclick = () => { if (!movido) pon1(i) }); let x0 = null, movido = false; const ps = $('#pase'); ps.addEventListener('pointerdown', e => { x0 = e.clientX; movido = false }); ps.addEventListener('pointerup', e => { if (x0 !== null && Math.abs(e.clientX - x0) > 36) movido = true, pon1(dis + (e.clientX < x0 ? 1 : -1)); x0 = null });
  $('#frase').onclick = () => { fr = (fr + 1) % FR.length; EV('tarjeta_frase', { frase: FR[fr].id }); pintaTarjetas() }; $('#foto').onclick = () => { fo = (fo + 1) % FO.length; EV('tarjeta_foto', { foto: FO[fo].id }); pintaTarjetas() }; $('#genero').onclick = () => { fem = !fem; pintaTarjetas() };
  /* una web no puede abrir una historia de Instagram con la foto ya puesta: abre el menú del móvil, y ahí se elige Instagram, WhatsApp o lo que sea.
     Va solo la imagen, sin texto, porque con texto Instagram puede no salir en la lista. En ordenador se guarda */
  const fich = r => new File([r.b], 'mi-monk-wrapped.jpg', { type: 'image/jpeg' }), menu = (() => { try { return !!navigator.canShare && navigator.canShare({ files: [new File(['x'], 'x.jpg', { type: 'image/jpeg' })] }) } catch (_) { return false } })();
  const guarda = r => { const a = document.createElement('a'); a.href = r.url; a.download = 'mi-monk-wrapped.jpg'; a.click(); EV('compartido', { metodo: 'guardar_imagen', diseno: DIS[dis], frase: FR[fr].id }) };
  const comparte = async (metodo, texto) => { const r = cache[clave(DIS[dis])] || await tarjeta(DIS[dis]); EV('compartir_pulsado', { metodo, diseno: DIS[dis], frase: FR[fr].id, tiene_codigo: !!D.compartir }); if (!menu) return guarda(r);
    try { await navigator.share({ files: [fich(r)], ...(texto ? { text: texto } : {}) }); EV('compartido', { metodo, diseno: DIS[dis], frase: FR[fr].id }) } catch (_) { EV('compartir_cancelado', {}) } };
  $('#comp').innerHTML = menu ? '<span>Compartir<small>Instagram, WhatsApp o donde quieras</small></span>' : 'Guardar imagen'; $('#comp').onclick = () => comparte('menu_del_movil');
  $('#guarda').hidden = !menu; $('#guarda').onclick = async () => { guarda(await tarjeta(DIS[dis])); $('#guarda').textContent = 'Guardada' };
  pintaTarjetas() }
/* la app aún no tiene un enlace que la abra: esta página enseña «Abrir» a quien ya la tiene */
$('#resena').href = window.WR_RESENA; $('#resena').onclick = () => EV('dejar_resena', {});
/* el dedo mueve los Monks */
const mueve = (x, y) => { dedo.x = x; dedo.y = y; dedo.on = 1; clearTimeout(mueve.t); mueve.t = setTimeout(() => dedo.on = 0, 260); sucio = Math.max(sucio, 20) };
addEventListener('touchmove', e => mueve(e.touches[0].clientX, e.touches[0].clientY), { passive: true }); addEventListener('pointermove', e => { if (e.pointerType === 'mouse') mueve(e.clientX, e.clientY) }, { passive: true });

/* ============ ARRANQUE ============ */
let ancho = 0;
function ajusta() { if (innerWidth === ancho && Math.abs(innerHeight - (ajusta.h || 0)) < 130) return; const p = vh0 ? scrollY / vh0 : 0; ancho = innerWidth; ajusta.h = innerHeight; medir(); montaVida(); montaAlbum(); vh0 = H * (W < 700 ? .92 : 1); $('#alto').style.height = TOTAL * vh0 + innerHeight - vh0 * .02 + 'px'; dpr = Math.min(3, devicePixelRatio || 1); if (W * LH * dpr * dpr > 5.2e6) dpr = Math.sqrt(5.2e6 / (W * LH)); cv.width = W * dpr; cv.height = LH * dpr; if (p) scrollTo(0, p * vh0); vis = scrollY; zonas(); sucio = 60 }
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
$('.grano').style.backgroundImage = `url(${IMG.grano})`;
if (!gl) { const i = new Image(); i.src = IMG.monk; i.alt = ''; i.style.cssText = 'position:fixed;z-index:1;left:13%;width:74%;top:44%;opacity:.35'; document.body.append(i) }
listas().then(() => { ajusta(); addEventListener('resize', ajusta); requestAnimationFrame(fotograma) });
/* para las capturas: IR('semana', .8) deja la escena a ese punto */
window.PUNTO = (id, q) => { const e = E.find(x => x.id === id); return (e.y0 + e.len * q) * vh0 };
window.IR = (id, q = .8) => { const e = E.find(x => x.id === id); scrollTo(0, (e.y0 + e.len * q) * vh0); vis = scrollY; sucio = 90 }; window.ESCENAS = E.map(e => e.id);
})();
