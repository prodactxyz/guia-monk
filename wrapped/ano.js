(() => {
'use strict';
/* ============ DATOS ============
   lucia = usuaria de prueba (los del Wrapped de Xavier) · mauro = los suyos reales, casi todo vacío.
   En la versión final salen del mismo fichero cifrado con la clave en el #k= del enlace. */
const D = window.WR_DATOS, IMG = window.IMG, EV = (t, p) => { try { window.WR_EV && window.WR_EV(t, p || {}) } catch (_) {} };
const HOY = new Date(Math.min(Date.now(), +new Date(2026, 11, 31, 12)));
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v) };
const io3 = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, out3 = t => 1 - Math.pow(1 - t, 3);
const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const DK = 'LMXJVSD', DN = { L: 'lunes', M: 'martes', X: 'miércoles', J: 'jueves', V: 'viernes', S: 'sábados', D: 'domingos' };
const DS = { L: 'lunes', M: 'martes', X: 'miércoles', J: 'jueves', V: 'viernes', S: 'sábado', D: 'domingo' };
const MES = 'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(' ');
const lista = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1];
const menos = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x) };

/* lo que se calcula de los datos */
const alta = new Date(D.fecha_alta + 'T12:00:00'), dd = (a, b) => Math.round((b - a) / 864e5);
const DIAS = Math.max(1, dd(alta, HOY)), ANO = Math.min(DIAS, dd(new Date(2025, 11, 31, 12), HOY));
const HD = D.horas_ano ? Math.floor(D.horas_ano / 24) : 0, REC = D.horas_recuperadas || 0, DIA_CLARO = REC ? Math.round(REC / 24) : 0, RACHA = D.racha_semanas || 0;
const desde = `${alta.getDate()} de ${MES[alta.getMonth()]} de ${alta.getFullYear()}`;
const N = Math.max(DIAS, ANO, 140);
let horario = new Set(D.horario_dias || ''), sel = -1, noche = false;

/* ============ MEDIDAS Y FORMACIONES ============
   Cada formación dice dónde va cada Monk: x, y (centro, px), s (tamaño), r (giro), a (opacidad), l (encendido), c (tono de noche) */
const K = 7; let W, H, LH, CW, X0, F = {}, card;
const nueva = () => { const f = new Float32Array(N * K); for (let i = 0; i < N; i++) { f[i * K] = W * (.5 + (rnd(i) - .5) * 1.7); f[i * K + 1] = H * (rnd(i + 900) > .5 ? 1.12 + rnd(i) * .2 : -.12 - rnd(i) * .2); f[i * K + 2] = 14; f[i * K + 3] = (rnd(i + 5) - .5) * 2; f[i * K + 5] = 1 } return f };
const pon = (f, i, x, y, s, a = 1, l = 1, r = 0, c = 0) => { if (i < N) f.set([x, y, s, r, a, l, c], i * K) };
function rejilla(n, x, y, w, h, hueco = .84) { let c = 1, p = 0; for (let k = 1; k <= n; k++) { const q = Math.min(w / k, h / Math.ceil(n / k)); if (q > p) { p = q; c = k } }
  const fi = Math.ceil(n / c), ox = x + (w - c * p) / 2 + p / 2, oy = y + (h - fi * p) / 2 + p / 2; return { p, c, fi, en: i => [ox + (i % c) * p, oy + Math.floor(i / c) * p], s: p * hueco } }
const DIG = { 0: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'], 1: ['00100', '01100', '00100', '00100', '00100', '00100', '01110'], 2: ['01110', '10001', '00001', '00110', '01000', '10000', '11111'], 3: ['11110', '00001', '00001', '01110', '00001', '00001', '11110'], 4: ['00010', '00110', '01010', '10010', '11111', '00010', '00010'], 5: ['11111', '10000', '11110', '00001', '00001', '10001', '01110'], 6: ['01110', '10000', '10000', '11110', '10001', '10001', '01110'], 7: ['11111', '00001', '00010', '00100', '00100', '01000', '01000'], 8: ['01110', '10001', '10001', '01110', '10001', '10001', '01110'], 9: ['01110', '10001', '10001', '01111', '00001', '00001', '01110'] };
function cifras(f, a, b, y, h) { const p = Math.min(CW / 11, h / 15.4), x0 = W / 2 - 5 * p, y0 = y + (h - 15.4 * p) / 2 + p / 2; let i = 0;
  [a, b].forEach((par, fila) => [...par].forEach((ch, k) => DIG[ch].forEach((ln, j) => [...ln].forEach((v, m) => { if (v === '1') pon(f, i++, x0 + (k * 6 + m) * p, y0 + (fila * 8.4 + j) * p, p * .96) })))); return i }

const dia = i => { const d = new Date(alta); d.setDate(d.getDate() + i); return d };
function calendario(x, y, w, h) { const m0 = alta.getFullYear() * 12 + alta.getMonth(), u = dia(DIAS - 1), nm = u.getFullYear() * 12 + u.getMonth() - m0 + 1, sep = u.getFullYear() > alta.getFullYear() ? .7 : 0, p = Math.min(w / (nm + sep), h / 31), px = Math.min(w / (nm + sep), p * 1.5), ox = x + (w - (nm + sep) * px) / 2 + px / 2, col = d => { const m = d.getFullYear() * 12 + d.getMonth() - m0; return ox + (m + (d.getFullYear() > alta.getFullYear() ? sep * (d.getFullYear() - alta.getFullYear()) : 0)) * px };
  return { p, s: p * .88, y, h: 31 * p, en: i => { const d = dia(i); return [col(d), y + (d.getDate() - .5) * p] }, marcas: Array.from({ length: nm }, (_, m) => new Date(alta.getFullYear(), alta.getMonth() + m, 1, 12)).filter((d, m) => !m || (d.getMonth() % 3 === 0 && m > 1)).map(d => [col(d), MES[d.getMonth()].slice(0, 3)]) } }

function medir() {
  const s = $('.t') || document.body; W = innerWidth; H = s.classList && s.classList.contains('t') ? s.offsetHeight : innerHeight; LH = $('#gl').offsetHeight || innerHeight; CW = Math.min(W - 44, 440); X0 = (W - CW) / 2;
  let g, f; F = {};
  /* un Monk por día contigo */
  g = calendario(X0, H * .4, CW, H * .555); f = F.dias = nueva(); for (let i = 0; i < DIAS; i++) pon(f, i, ...g.en(i), g.s); F.cal = g;
  const abre = foco => { const o = nueva(), x = F.dias[foco * K], y = F.dias[foco * K + 1]; for (let i = 0; i < N; i++) if (i < DIAS) pon(o, i, x + (F.dias[i * K] - x) * 2.3, y + (F.dias[i * K + 1] - y) * 2.3, g.s, i === foco ? 1 : 0); return o };
  F.uno = abre(0); F.ultimo = abre(DIAS - 1); F.pitch = g.s;
  /* los mismos días, con julio y agosto encendidos (solo quien tiene pocos datos) */
  f = F.veranos = F.dias.slice(); for (let i = 0; i < DIAS; i++) f[i * K + 5] = [6, 7].includes(dia(i).getMonth()) ? 1 : .25;
  /* este año: los días que lo pusiste */
  if (D.dias_uso_ano) { g = rejilla(D.dias_uso_ano, X0, H * .37, CW, H * .57); f = F.ano = nueva(); for (let i = 0; i < D.dias_uso_ano; i++) pon(f, i, ...g.en(i), g.s) }
  /* 24 horas cada uno: 95 juntos, sin fechas; luego, los de dormir y los de día */
  if (HD) { g = rejilla(HD, X0, H * .4, CW, H * .5, .9); f = F.horas = nueva(); for (let i = 0; i < HD; i++) pon(f, i, ...g.en(i), g.s);
    if (DIA_CLARO) { const nn = HD - DIA_CLARO, a = rejilla(nn, X0, H * .6, CW, H * .33, .88), b = rejilla(DIA_CLARO, X0, H * .33, CW, H * .22, .92); f = F.partido = nueva(); for (let i = 0; i < nn; i++) pon(f, i, ...a.en(i), a.s, 1, 1, 0, 1); for (let i = 0; i < DIA_CLARO; i++) pon(f, nn + i, ...b.en(i), b.s) } }
  /* tu semana: de cada 10 lunes, cuántos */
  if (D.semana) { f = F.semana = nueva(); const p = Math.min(CW / 7, H * .5 / 10), pw = Math.min(CW / 7, p * 1.18), y1 = H * .885; F.sem = { p, pw, x: W / 2 - 3 * pw, y1 }; [...DK].forEach((k, c) => { const v = Math.round(D.semana[k] / 10); for (let j = 0; j < 10; j++) pon(f, c * 10 + j, W / 2 + (c - 3) * pw, y1 - (j + .5) * p, p * .93, 1, j < v ? 1 : 0) }) }
  /* tu hora, escrita con Monks */
  if (D.horario_hora) { f = F.hora = nueva(); const [a, b] = D.horario_hora.split(':'); F.nHora = cifras(f, a, b, H * .33, H * .47) }
  /* tu racha: una torre, un Monk por semana */
  if (RACHA) { f = F.racha = nueva(); const t = Math.ceil(RACHA / 12), por = Math.ceil(RACHA / t), alto = H * .52, s = Math.min(CW * (t > 1 ? .92 / t : .56), alto / (1 + .185 * (por - 1))); F.torre = { por, s }; for (let i = 0; i < RACHA; i++) { const c = Math.floor(i / por), j = i % por; pon(f, i, W / 2 + (c - (t - 1) / 2) * s * 1.06 + (rnd(i + 3) - .5) * s * .05, H * .945 - s / 2 - j * s * .185, s, 1, 1, (rnd(i + 40) - .5) * .07) } }
  /* uno solo, en medio: de aquí se abren las fotos */
  f = F.centro = nueva(); pon(f, 0, W / 2, H * .5, 120); { const q = RACHA ? F.racha.slice((RACHA - 1) * K) : f; F.boca = { x: q[0], y: q[1] - q[2] * .03, m: q[2] * .9 } }
  /* enero de 2027 empieza en viernes */
  { f = F.enero = nueva(); const p = Math.min(CW / 7, H * .46 / 5), y = H * .47; F.ene = { p, y, x: W / 2 - 3 * p }; for (let i = 0; i < 31; i++) { const q = i + 4; pon(f, i, W / 2 + (q % 7 - 3) * p, y + Math.floor(q / 7) * p, p * .86) } }
  /* la tarjeta */
  { const h = Math.min(H * .665, CW * 1.5), w = h * 9 / 16; card = { w, h, x: (W - w) / 2, y: H * .5 - h / 2 - H * .055 }; f = F.tarjeta = nueva(); const n = HD || DIAS, z = [card.x + w * .085, card.y + h * (HD ? .53 : .465), w * .83, h * (HD ? .42 : .48)]; g = HD ? rejilla(n, ...z) : calendario(...z); card.g = { n, w: .83, h: .475 }; for (let i = 0; i < n; i++) pon(f, i, ...g.en(i), g.s) }
  /* del 0 al 10 */
  { f = F.nps = nueva(); const p = CW / 10; F.nota = { p, y: H * .56 }; for (let i = 0; i < 10; i++) pon(f, i, X0 + (i + .5) * p, H * .56, p * .94) }
  f = F.fin = nueva(); cifras(f, '20', '27', H * .27, H * .5);
}

/* ============ GUION: una escena detrás de otra, sin cortes ============ */
const L = (h, k = 0) => `<div class="l" style="--k:${k}">${h}</div>`;
const ops = (id, a) => `<div class="ops" data-r="${id}" role="group">${a.map(x => `<button type="button" aria-pressed="false">${x}</button>`).join('')}</div>`;
const E = [];
E.push({ id: 'portada', len: 1, form: 'uno', foco: 0, grande: 1, sky: 'dia', html: `<div class="ar">${L(`<h1>${D.nombre}, este es tu año</h1>`)}${L(`<p class="x">Todo empezó con este Monk, el ${desde}.</p>`, 2)}</div><div class="ab">${L('<span class="cue">Baja despacio<i></i></span>', 5)}</div>` });
E.push({ id: 'dias', len: 2.3, form: 'dias', foco: 0, suave: 1, sky: 'dia', html: `<div class="ar">${L(`<p class="n" data-n="${DIAS}">0</p>`)}${L('<p class="k">días con Monk</p><p class="x">Cada Monk es un día. Cada columna, un mes.</p>', 1)}</div><div class="libre" id="diaZ"></div>`,
  dyn: (o, t) => { const m = Math.pow(io3(cl(t * 1.08)), 1.6) * (DIAS + 30); for (let i = 1; i < DIAS; i++) o[i * K + 4] *= cl((m - i) / 14) }, cuenta: (t, h) => t >= 1 ? 1 : Math.min(1, Math.pow(io3(cl(t * 1.08)), 1.6)) });
if (F0('ano')) E.push({ id: 'ano', len: 1.7, form: 'ano', sky: 'dia', html: `<div class="ar">${L(`<p class="n" data-n="${D.dias_uso_ano}">0</p>`)}${L(`<p class="k">días lo has puesto este año</p><p class="x">De los ${ANO} que llevamos de 2026.</p>`, 1)}</div>` });
if (HD) {
  E.push({ id: 'horas', len: 2.6, form: 'horas', sky: 'tarde', osc: 1, html: `<div class="ar">${L(`<p class="n"><span data-n="${D.horas_ano}">0</span><small>h</small></p>`)}${L(`<p class="k">con el móvil bloqueado</p><p class="x">Ahora cada Monk son 24 horas. Van <b data-n="${HD}">0</b>.</p>`, 1)}</div>`,
    dyn: (o, t, h) => { for (let i = 0; i < HD; i++) { const e = cl(h * HD * 1.02 - i), f = ss(.05, .55, t); o[i * K + 4] *= mix(1, e, f); o[i * K + 2] *= mix(1, mix(1.9, 1, out3(e)), f) } }, cuenta: (t, h) => h });
  E.push({ id: 'partido', len: 1.9, form: DIA_CLARO ? 'partido' : 'horas', sky: 'noche', osc: 1, html: `<div class="ar">${L(`<h2>${DIA_CLARO ? `${DIA_CLARO} de ellos, con el móvil <span class="mel">a mano</span>` : `Son ${HD} días enteros <span class="mel">sin móvil</span>`}</h2>`)}${DIA_CLARO ? L(`<p class="x">Estaba ahí, bloqueado. Los otros ${HD - DIA_CLARO} cayeron en horas de dormir.</p>`, 2) : ''}</div>` });
}
if (D.semana) { const v = [...DK].map(k => D.semana[k]), a = v.indexOf(Math.max(...v)), b = v.indexOf(Math.min(...v)), llano = v[a] - v[b] < 15; sel = -1;
  E.push({ id: 'semana', len: 2, form: 'semana', sky: 'dia', html: `<div class="ar">${L(`<h2 id="semT">${llano ? 'Tu semana, casi igual cada día' : `El ${DS[DK[a]]} es tu día. El ${DS[DK[b]]} ${v[b] < 50 ? 'se te escapa' : 'te cuesta más'}.`}</h2>`)}${L('<p class="x" id="semX">Toca un día para verlo.</p>', 2)}</div><div class="libre" id="semZ"></div>`,
    dyn: (o, t, h) => { for (let c = 0; c < 7; c++) for (let j = 0; j < 10; j++) { const i = c * 10 + j, m = sel < 0 || sel === c; o[i * K + 4] *= m ? 1 : .3; if (sel === c) o[i * K + 2] *= 1.05 } } }) }
if (D.horario_hora) { const si = [...DK].filter(k => D.horario_dias.includes(k)), no = [...DK].filter(k => !D.horario_dias.includes(k));
  E.push({ id: 'hora', len: 2, form: 'hora', sky: 'noche', osc: 1, html: `<div class="ar">${L('<h2>Tu móvil se bloquea solo a las</h2>')}</div><div class="ab">${L(`<p class="x">${no.length ? `Los ${lista(si.map(k => DN[k]))}. Los ${lista(no.map(k => DN[k]))}, depende de ti.` : 'Todos los días, sin que tengas que acordarte.'}</p>`, 2)}</div>` }) }
if (RACHA) E.push({ id: 'racha', len: 2.4, form: 'racha', sky: D.horario_hora ? 'tarde' : 'tarde', osc: 1, html: `<div class="ar">${L(`<p class="n" data-n="${RACHA}">0</p>`)}${L(`<p class="k">${RACHA === 1 ? 'semana' : 'semanas seguidas'}</p><p class="x">Tu racha más larga, con 3 días o más cada semana.</p>`, 1)}</div>`,
  dyn: (o, t, h) => { const m = h * (RACHA + .15); for (let i = 0; i < RACHA; i++) { const e = cl(m - i); const q = 1 - out3(e); o[i * K + 1] -= q * H * .05; o[i * K + 2] *= 1 + q * .3; o[i * K + 3] += q * (rnd(i) - .5) * .7; o[i * K + 4] = ss(.02, .4, e); o[i * K + 5] = 1 } }, cuenta: (t, h) => Math.floor(h * (RACHA + .15)) / RACHA });
if (!D.dias_uso_ano) { const ver = [2025, 2026].filter(y => alta < new Date(y, 6, 1) && HOY > new Date(y, 7, 31)).length, nav = [2024, 2025].filter(y => alta < new Date(y, 11, 25)).length;
  if (ver) E.splice(2, 0, { id: 'veranos', len: 1.9, form: 'veranos', suave: 1, sky: 'dia', html: `<div class="ar">${L(`<h2>${['', 'Un verano', 'Dos veranos'][ver]} <span class="mel">con Monk</span></h2>`)}${L(`<p class="x">${ver > 1 ? 'Y con esta, dos Navidades.' : nav ? 'Y la segunda Navidad, a punto.' : 'Y tu primera Navidad, a punto.'}</p>`, 2)}</div><div class="libre" id="verZ"></div>` }) }
if (REC) [['libro', Math.round(REC / 8), 'libros de principio a fin', 'A 8 horas por libro.'], ['cena', Math.round(REC / 2), 'cenas largas sin mirar el móvil', 'A 2 horas por cena.']].forEach(([f, n, t, x], i) =>
  E.push({ id: f, len: i ? 1.35 : 1.8, form: RACHA ? 'racha' : 'centro', sky: 'tarde', osc: 1, foto: f, clase: 'foto', html: `<div class="ab">${i ? '' : L(`<p class="k" style="margin:0 0 18px">Tus ${REC} horas de día dan para</p>`)}${L(`<p class="n">${fmt(n)}</p>`, 1)}${L(`<p class="k">${t}</p><p class="x">${x}</p>`, 2)}</div>` }));
E.push({ id: 'enero', len: 1.9, form: 'enero', sky: 'dia', html: `<div class="ar">${L(`<h2 id="eneT"></h2>`)}${L('<p class="x" id="eneX"></p>', 2)}</div><div class="libre" id="eneZ"></div>`,
  dyn: o => { for (let i = 0; i < 31; i++) o[i * K + 5] = mix(o[i * K + 5], luz[(i + 4) % 7], 1) } });
E.push({ id: 'tarjeta', len: 2, form: 'tarjeta', sky: 'dia', sinlogo: 1, html: `<div id="tarj" class="l"></div><div class="ab">${L('<button class="boton" id="comp" type="button">Compartir mi año</button><br><button class="sec" id="giro" type="button">Verla de noche</button>', 2)}${D.compartir ? L('<p class="x" style="margin-top:6px;font-size:15px">Con tu enlace, tus amigos tienen un 10 % en su Monk.</p>', 3) : ''}</div>` });
E.push({ id: 'fin', len: 1, form: 'fin', sky: 'dia', html: `<div class="ar">${L('<h2 class="mel" style="font-size:44px">Nos vemos en</h2>')}</div>` });
function F0() { return !!D.dias_uso_ano }

const txt = $('#txt'); let y = 0;
E.forEach((e, k) => { const s = document.createElement('section'); s.className = 't' + (e.osc ? ' o' : '') + (e.clase ? ' ' + e.clase : ''); s.id = 't-' + e.id; s.innerHTML = e.html; txt.append(s); e.el = s; e.y0 = y; y += e.len; e.nums = $$('[data-n]', s).map(n => ({ n, v: +n.dataset.n })) });
const TOTAL = y, fotos = {};
E.filter(e => e.foto).forEach(e => { const f = document.createElement('figure'); f.innerHTML = `<img alt="" src="${IMG[e.foto]}">`; $('#fotos').append(f); fotos[e.foto] = { f, i: f.firstChild } });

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
  precision highp float;in vec2 u;in vec3 k;uniform sampler2D M;uniform float O;out vec4 o;
  float caja(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
  void main(){vec2 t=u+.5;vec2 dn=smoothstep(vec2(.5),vec2(.488),abs(u));vec4 m=texture(M,clamp(t,.004,.996),-.6)*dn.x*dn.y;
  float d=caja(u-vec2(.015,.075),vec2(.45,.45),.16),e=caja(u-vec2(.0,.03),vec2(.455,.46),.16);
  float s=.34*(1.-smoothstep(-.1,.2,d))+.26*(1.-smoothstep(-.02,.055,e));s*=k.y*mix(1.,1.25,O);
  vec3 c=m.rgb;c=mix(c,c*vec3(.93,.98,1.05),O*.6)*mix(1.13,1.0,O);c=mix(c,c*vec3(.43,.51,.6),k.z*m.a);
  float v=mix(mix(.3,.17,O),1.,k.y);m=vec4(c,m.a)*v;
  vec4 som=vec4(vec3(.07,.11,.16)*s,s);o=(m+som*(1.-m.a))*k.x;}`));
  gl.linkProgram(prog); gl.useProgram(prog); ['V', 'T', 'O', 'M'].forEach(n => U[n] = gl.getUniformLocation(prog, n));
  const qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-.5, -.5, .5, -.5, -.5, .5, .5, .5]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferData(gl.ARRAY_BUFFER, buf.byteLength, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, K * 4, 0); gl.vertexAttribDivisor(1, 1); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 3, gl.FLOAT, false, K * 4, 16); gl.vertexAttribDivisor(2, 1);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
}
const imgMonk = new Image(); imgMonk.onload = () => { if (gl) { gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, imgMonk); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE) } listo = true; sucio = 60 }; imgMonk.src = IMG.monk;

/* ============ CÁMARA Y FOTOGRAMA ============ */
const cur = new Float32Array(N * K), RND = Array.from({ length: N }, (_, i) => [rnd(i + 77), rnd(i + 300) - .5, rnd(i + 500) - .5]);
const cam = e => { const f = F[e.form], i = e.foco || 0, g = e.grande ? Math.min(W * .74, 340, H * .4) * e.grande : 0; return { i, z: g ? g / F.pitch : 1, x: g ? W / 2 : f[i * K], y: g ? (e.id === 'portada' ? H * .585 : H * .5) : f[i * K + 1] + (e.sube || 0) * H } };
let act = -1, vis = scrollY, sucio = 60, last = 0, nota = 0, notaT = 0, luz = new Float32Array(7), dedo = { x: 0, y: 0, f: 0, on: 0 }, ondas = [];
const cielos = ['dia', 'tarde', 'noche'].map(s => $('.sky .' + s));

function fotograma(ms) {
  requestAnimationFrame(fotograma); const dt = Math.min(.05, (ms - last) / 1000 || .016); last = ms;
  const obj = scrollY, d = obj - vis; if (Math.abs(d) > .3) { vis += menos ? d : d * (1 - Math.exp(-dt * 13)); sucio = 40 } else vis = obj;
  for (let c = 0; c < 7; c++) { const q = horario.has(DK[c]) ? 1 : 0; if (Math.abs(luz[c] - q) > .004) { luz[c] += (q - luz[c]) * Math.min(1, dt * 9); sucio = 10 } }
  if (Math.abs(nota - notaT) > .01) { nota += (notaT - nota) * Math.min(1, dt * 16); sucio = 10 } else nota = notaT;
  dedo.f += ((dedo.on ? 1 : 0) - dedo.f) * Math.min(1, dt * 7); if (dedo.f > .01) sucio = Math.max(sucio, 4);
  ondas = ondas.filter(o => ms - o.t < 1500); if (ondas.length) sucio = 4;
  if (act <= 0 && !menos) sucio = Math.max(sucio, 2);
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
  if (v !== act) { act = v; if (v >= 0) vista(v); E.forEach((x, i) => x.el.classList.toggle('on', i === v)); const m = E[v < 0 ? k : v]; document.body.classList.toggle('osc', !!m.osc); document.body.classList.toggle('sinlogo', !!m.sinlogo) }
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
  if (e.dyn) e.dyn(cur, t, h);
  if (a.dyn && a !== e && t < 1 && !suave) { /* sale como estaba */ const c2 = cur; }
  /* foco de cámara */
  const fi = e.foco !== undefined ? e.foco : a.foco || 0, zoom = ca.z !== 1 || cb.z !== 1 || e.sube || a.sube;
  let ox = 0, oy = 0, px = 0, py = 0; if (zoom) { px = mix(A[fi * K], B[fi * K], suave ? te : te); py = mix(A[fi * K + 1], B[fi * K + 1], te); const sa = a.foco === fi || ca.z === 1 ? (ca.z === 1 ? [A[fi * K], A[fi * K + 1] + (a.sube || 0) * H] : [ca.x, ca.y]) : [ca.x, ca.y], sb = cb.z === 1 ? [B[fi * K], B[fi * K + 1] + (e.sube || 0) * H] : [cb.x, cb.y]; ox = mix(sa[0], sb[0], te); oy = mix(sa[1], sb[1], te) }
  const flota = k === 0 || (k === 1 && t < .1) ? Math.sin(ms / 1500) * 5 * (menos ? 0 : 1) * (1 - cl(t * (k ? 10 : 0))) : 0;
  for (let i = 0; i < N; i++) { const j = i * K; let x = cur[j], y = cur[j + 1], s = cur[j + 2]; if (zoom) { x = (x - px) * z + ox; y = (y - py) * z + oy; s *= z } y += flota;
    if (dedo.f > .01 && s < 60) { const dx = x - dedo.x, dy = y - dedo.y, g = Math.exp(-(dx * dx + dy * dy) / 2600) * dedo.f; s *= 1 + .75 * g; x += dx * .22 * g; y += dy * .22 * g }
    for (const o of ondas) { const w = Math.hypot(x - o.x, y - o.y) - (ms - o.t) * .75, g = Math.exp(-w * w / 1800) * (1 - (ms - o.t) / 1500); s *= 1 + .7 * g; y -= 9 * g }
    buf[j] = x; buf[j + 1] = y; buf[j + 2] = s; buf[j + 3] = cur[j + 3]; buf[j + 4] = cur[j + 4]; buf[j + 5] = cur[j + 5]; buf[j + 6] = cur[j + 6] }
  const tilt = mix(a.tumba || 0, e.tumba || 0, te) + (menos ? 0 : Math.sin(Math.PI * t) * (k ? (suave && e.id !== 'dias' ? 0 : .42) : 0));
  if (gl) { gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform3f(U.V, W, LH, 0); gl.uniform2f(U.T, tilt, H * .56); gl.uniform1f(U.O, e.id === 'tarjeta' ? (noche ? 1 : 0) : osc); gl.bufferSubData(gl.ARRAY_BUFFER, 0, buf); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, N) }
  /* fotos: el hueco tiene la forma del Monk */
  E.forEach((x, i) => { if (!x.foto) return; const f = fotos[x.foto], sig = E[i + 1], ini = i && E[i - 1].foto ? 0 : .5; let o = cl((p - x.y0 - ini) / .62), c = sig.foto ? (p > sig.y0 + .66 ? 1 : 0) : 0, g = 1;
    if (o <= 0 || c >= 1 || (!sig.foto && p > sig.y0 + .42)) { f.f.style.visibility = 'hidden'; return } f.f.style.visibility = 'visible';
    o = io3(o); if (!sig.foto) g = 1 - io3(cl((p - sig.y0) / .42)); const q = o * g, B0 = F.boca, m = ini || !sig.foto && g < 1 ? B0.m : 0, bx = m ? B0.x : W / 2, by = m ? B0.y : H * .5, cx = mix(bx, W / 2, q), w = mix(m, W, q), hh = mix(m, LH, q), cy = mix(by, LH / 2, q), r = mix(m * .27, 0, Math.pow(q, 3)) + 90 * q * (1 - q) * 2;
    f.f.style.clipPath = `inset(${(cy - hh / 2).toFixed(1)}px ${(W - cx - w / 2).toFixed(1)}px ${(LH - cy - hh / 2).toFixed(1)}px ${(cx - w / 2).toFixed(1)}px round ${r.toFixed(1)}px)`; f.i.style.transform = `scale(${(1.32 - .22 * o - .1 * cl((p - x.y0) / (x.len + .6))).toFixed(4)})` });
  /* tarjeta */
  const it = E.findIndex(x => x.id === 'tarjeta'), mt = p < E[it].y0 ? 0 : k === it ? te : k === it + 1 ? 1 - te : 0, mc = $('#marco');
  mc.style.opacity = cl(mt * 1.6 - .4); mc.style.transform = `translate(${card.x}px,${card.y + (1 - mt) * 60}px) scale(${mix(.94, 1, mt)})`;
}

/* ============ LO QUE SE TOCA ============ */
const zona = (cont, x, y, w, h, lab, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'hit'; b.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; b.setAttribute('aria-label', lab); b.onclick = ev => { fn(ev); sucio = 40 }; cont.append(b); return b };
const eti = (c, x, y, t) => { const s = document.createElement('span'); s.className = 'eti'; s.style.cssText = `left:${x}px;top:${y}px`; s.textContent = t; c.append(s); return s };
function enero() { const falta = [...DK].filter(k => !horario.has(k)), T = $('#eneT'), X = $('#eneX');
  T.innerHTML = !horario.size ? 'Tu enero está <span class="mel">por estrenar</span>' : falta.length ? `En enero, a por los ${lista(falta.map(k => DN[k]))}` : 'Enero entero, <span class="mel">y tú a lo tuyo</span>';
  X.textContent = !horario.size ? 'Toca los días en los que quieres que Monk arranque solo.' : falta.length ? 'Tócalos y mira cómo queda.' : 'Para dejarlo así, ponlo en el horario de la app.' }
function zonas() {
  const s = $('#semZ'); if (s) { s.innerHTML = ''; const g = F.sem, tit = s._t || (s._t = [$('#semT').innerHTML, $('#semX').textContent]); [...DK].forEach((k, c) => { const x = W / 2 + (c - 3) * g.pw, l = eti(s, x, g.y1 + 8, k), v = Math.round(D.semana[k] / 10); zona(s, x - g.pw / 2, g.y1 - g.p * 10, g.pw, g.p * 10 + 34, `${DN[k]}: ${v} de cada 10`, () => { sel = sel === c ? -1 : c; $$('.eti', s).forEach((e, i) => e.classList.toggle('si', i === sel)); $('#semT').innerHTML = sel < 0 ? tit[0] : `${v} de cada 10 ${DN[k]}`; $('#semX').textContent = sel < 0 ? tit[1] : v >= 8 ? 'Este día es tuyo.' : v >= 5 ? 'La mitad larga.' : 'Aquí es donde más se nota un horario.' }) }) }
  ['#diaZ', '#verZ'].forEach(q => { const m = $(q); if (m) { m.innerHTML = ''; F.cal.marcas.forEach(([x, t]) => eti(m, x, F.cal.y - 24, t)) } });
  const z = $('#eneZ'); z.innerHTML = ''; const g = F.ene; [...DK].forEach((k, c) => { const x = W / 2 + (c - 3) * g.p; eti(z, x, g.y - g.p / 2 - 26, k); zona(z, x - g.p / 2, g.y - g.p / 2 - 30, g.p, g.p * 5 + 30, `${DN[k]} de enero`, ev => { horario.has(k) ? horario.delete(k) : horario.add(k); ondas.push({ x, y: g.y + g.p * 2, t: performance.now() }); enero() }) }); enero();
  const mc = $('#marco'); mc.style.width = card.w + 'px'; mc.style.height = card.h + 'px'; mc.style.borderRadius = card.w * .085 + 'px'; pintaTarjeta();
}
const TX = () => HD ? [fmt(HD), 'días enteros con', 'el móvil bloqueado', RACHA ? `${RACHA} semanas seguidas` : ''] : [fmt(DIAS), 'días con Monk', '', RACHA ? `Racha: ${RACHA} semanas` : ''];
function pintaTarjeta() { const { x, y, w, h } = card, t = TX(), o = $('#tarj'), c = noche ? '#fff' : '#1c2734';
  o.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;right:auto;color:${c};--k:1`;
  o.innerHTML = `<img alt="Monk" src="${noche ? IMG.logow : IMG.logo}" style="left:8.5%;top:5.4%;width:27%"><span class="cr" style="right:8.5%;top:5.6%;font-size:${Math.max(14, w * .058)}px">${D.nombre} · 2026</span><div style="position:absolute;left:8%;top:17%"><p class="cn" style="font-size:${w * (t[0].length > 2 ? .4 : .46)}px">${t[0]}</p><p class="ck" style="font-size:${w * .083}px;margin-top:${w * .05}px">${t[1]}${t[2] ? '<br>' + t[2] : ''}</p></div>` }
/* el dedo mueve los Monks */
const mueve = (x, y) => { dedo.x = x; dedo.y = y; dedo.on = 1; clearTimeout(mueve.t); mueve.t = setTimeout(() => dedo.on = 0, 260); sucio = Math.max(sucio, 20) };
addEventListener('touchmove', e => mueve(e.touches[0].clientX, e.touches[0].clientY), { passive: true }); addEventListener('pointermove', e => { if (e.pointerType === 'mouse') mueve(e.clientX, e.clientY) }, { passive: true });
/* tarjeta: de noche, y la imagen de 1080 × 1920 para historias y WhatsApp */
$('#giro').onclick = e => { noche = !noche; EV('tarjeta_giro', { noche }); $('#marco').classList.toggle('n', noche); e.target.textContent = noche ? 'Verla de día' : 'Verla de noche'; pintaTarjeta(); png = null; sucio = 60 };
let png = null; const carga = s => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = s });
async function imagen() { await Promise.all(['700 40px Creato', '400 40px Creato'].map(f => document.fonts.load(f))); const c = document.createElement('canvas'), w = c.width = 1080, h = c.height = 1920, g = c.getContext('2d'), t = TX(); let q;
  if (noche) { q = g.createRadialGradient(w / 2, h * .42, 0, w / 2, h * .42, h * .62); [[0, '#2d3c52'], [.58, '#1d2938'], [1, '#161f2a']].forEach(a => q.addColorStop(...a)) } else { q = g.createLinearGradient(0, 0, 0, h); [[0, '#A9C4D5'], [.45, '#CBD9E4'], [1, '#F0F0F0']].forEach(a => q.addColorStop(...a)) } g.fillStyle = q; g.fillRect(0, 0, w, h);
  const [lg, gr] = await Promise.all([carga(noche ? IMG.logow : IMG.logo), carga(IMG.grano)]); g.globalAlpha = .16; g.globalCompositeOperation = 'overlay'; g.fillStyle = g.createPattern(gr, 'repeat'); g.fillRect(0, 0, w, h); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  const x = w * .085; g.drawImage(lg, x, h * .054, w * .27, w * .27 * lg.height / lg.width); g.fillStyle = noche ? '#fff' : '#1c2734'; g.textAlign = 'right'; g.font = '700 50px Creato'; g.fillText(`${D.nombre} · 2026`, w - x, h * .054 + 66); g.textAlign = 'left';
  g.font = `700 ${w * .4}px Creato`; g.letterSpacing = `${-w * .018}px`; g.fillText(t[0], x - 12, h * .355 - 84); g.letterSpacing = '-2px'; g.font = '700 88px Creato'; g.fillText(t[1], x, h * .355 + 34); t[2] && g.fillText(t[2], x, h * .355 + 128); g.letterSpacing = '0px';
  const n = card.g.n, y0 = h * .462, gg = HD ? rejilla(n, x, y0, w * .83, h * .45) : calendario(x, h * .42, w * .83, h * .5), s = document.createElement('canvas'), S = s.width = s.height = Math.ceil(gg.p * 1.6), sg = s.getContext('2d'); sg.shadowColor = 'rgba(20,30,44,.55)'; sg.shadowBlur = gg.p * .16; sg.shadowOffsetY = gg.p * .07; sg.drawImage(imgMonk, (S - gg.s) / 2, (S - gg.s) / 2, gg.s, gg.s);
  for (let i = 0; i < n; i++) { const [a, b] = gg.en(i); g.drawImage(s, a - S / 2, b - S / 2) } g.globalAlpha = .8; g.font = '700 40px Creato'; g.fillText(t[3], x, h * .958); g.textAlign = 'right'; g.fillText('monktag.com', w - x, h * .958);
  return new Promise(ok => c.toBlob(ok, 'image/png')) }
$('#comp').onclick = async () => { const b = png || (png = await imagen()), f = new File([b], 'mi-2026-con-monk.png', { type: 'image/png' }), menu = !!(navigator.canShare && navigator.canShare({ files: [f] }));
  EV('compartir_pulsado', { metodo: menu ? 'menu_del_movil' : 'guardar_imagen', noche, tiene_codigo: !!D.compartir });
  if (menu) { try { await navigator.share({ files: [f], text: D.compartir ? D.compartir.texto + ' ' + D.compartir.url : 'Mi 2026 con Monk' }); EV('compartido', { metodo: 'menu_del_movil' }) } catch (_) { EV('compartir_cancelado', {}) } return }
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); EV('compartido', { metodo: 'guardar_imagen' }); $('#comp').textContent = 'Imagen guardada' };

/* ============ ARRANQUE ============ */
let ancho = 0;
function ajusta() { if (innerWidth === ancho && Math.abs(innerHeight - (ajusta.h || 0)) < 130) return; const p = vh0 ? scrollY / vh0 : 0; ancho = innerWidth; ajusta.h = innerHeight; medir(); vh0 = H * (W < 700 ? .92 : 1); $('#alto').style.height = TOTAL * vh0 + innerHeight - vh0 * .02 + 'px'; dpr = Math.min(3, devicePixelRatio || 1); if (W * LH * dpr * dpr > 5.2e6) dpr = Math.sqrt(5.2e6 / (W * LH)); cv.width = W * dpr; cv.height = LH * dpr; if (p) scrollTo(0, p * vh0); vis = scrollY; zonas(); sucio = 60 }
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
$('.grano').style.backgroundImage = `url(${IMG.grano})`;
if (!gl) { const i = new Image(); i.src = IMG.monk; i.alt = ''; i.style.cssText = 'position:fixed;z-index:1;left:13%;width:74%;top:44%;opacity:.35'; document.body.append(i) }
document.fonts.ready.then(() => { ajusta(); addEventListener('resize', ajusta); requestAnimationFrame(fotograma) });
/* para las capturas: IR('semana', .8) deja la escena a ese punto */
window.PUNTO = (id, q) => { const e = E.find(x => x.id === id); return (e.y0 + e.len * q) * vh0 };
window.IR = (id, q = .8) => { const e = E.find(x => x.id === id); scrollTo(0, (e.y0 + e.len * q) * vh0); vis = scrollY; sucio = 90 }; window.ESCENAS = E.map(e => e.id);
})();
