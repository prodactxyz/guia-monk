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
const USO = Math.min(D.dias_uso_ano || 0, 365), REC = D.horas_recuperadas || 0, RACHA = D.racha_semanas || 0, PERDIDOS = Math.max(0, ANO - USO);
const u = (n, uno, varios) => n === 1 ? uno : varios;
const N = 365; let sel = -1;

/* ============ MEDIDAS Y FORMACIONES ============
   Cada formación dice dónde va cada Monk: x, y (centro, px), s (tamaño), r (giro), a (opacidad), l (encendido), c (tono de noche) */
const K = 7; let W, H, LH, CW, X0, F = {}, card;
const nueva = () => { const f = new Float32Array(N * K); for (let i = 0; i < N; i++) { f[i * K] = W * (.5 + (rnd(i) - .5) * 1.7); f[i * K + 1] = H * (rnd(i + 900) > .5 ? 1.12 + rnd(i) * .2 : -.12 - rnd(i) * .2); f[i * K + 2] = 14; f[i * K + 3] = (rnd(i + 5) - .5) * 2; f[i * K + 5] = 1 } return f };
const pon = (f, i, x, y, s, a = 1, l = 1, r = 0, c = 0) => { if (i < N) f.set([x, y, s, r, a, l, c], i * K) };
function rejilla(n, x, y, w, h, hueco = .84) { let c = 1, p = 0; for (let k = 1; k <= n; k++) { const q = Math.min(w / k, h / Math.ceil(n / k)); if (q > p) { p = q; c = k } }
  const fi = Math.ceil(n / c), ox = x + (w - c * p) / 2 + p / 2, oy = y + (h - fi * p) / 2 + p / 2; return { p, c, fi, en: i => [ox + (i % c) * p, oy + Math.floor(i / c) * p], s: p * hueco } }

function medir() {
  const s = $('.t') || document.body; W = innerWidth; H = s.classList && s.classList.contains('t') ? s.offsetHeight : innerHeight; LH = $('#gl').offsetHeight || innerHeight; CW = Math.min(W - 44, 440); X0 = (W - CW) / 2;
  let g, f; F = {};
  /* el año en puntos: 365. En la portada, todos; luego, los días que te monkeaste */
  const sol = (d, cy, r0, R) => { const o = nueva(); LETRAS.sol(d, W / 2, cy, r0, R).forEach((p, i) => pon(o, i, p.x, p.y, p.s, p.a, p.q)); return o };
  { const R = Math.min(W * .45, H * .225), cy = H * .605; F.sol = sol(365, cy, R * .37, R); F.solC = { cy, m: R * .55 }; const Q = Math.min(W * .45, H * .205); F.dias = sol(USO, H * .725, Q * .11, Q);
    f = F.apagado = sol(0, H * .555, R * .42, R); for (let i = 0; i < N; i++) f[i * K + 4] = .42; F.finC = { cy: H * .555, m: R * .59 } }
  F.fuera = nueva();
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
const gigante = (n, uni, k) => L(`<div class="gig" data-num="${fmt(n)}" data-u="${uni}"></div>`, k);
E.push({ id: 'portada', len: 1, form: 'sol', punto: 1, sky: 'noche', osc: 1, html: `<div class="ar">${L(`<h1>${D.nombre}, este es tu año <span class="mel">monkeado</span></h1>`)}</div><img class="mk l" style="--k:3" id="mk0" alt="" src="${IMG.frente}"><div class="ab">${L('<span class="cue">Baja despacio<i></i></span>', 8)}</div>`,
  dyn: (o, t, h, ms) => { if (!pinta.t0) pinta.t0 = ms; const q = (ms - pinta.t0 - 250) / 1500; if (!menos && q < 1.2) for (let i = 0; i < N; i++) o[i * K + 4] *= cl(q * 1.1 * N - i, 0, 24) / 24 } });
if (USO) E.push({ id: 'dias', len: 2.3, form: 'dias', punto: 1, suave: 1, sky: 'noche', osc: 1, html: `<div class="ar">${gigante(USO, u(USO, 'DÍA', 'DÍAS'), 0)}${L(`<p class="k">monkeándote este año</p>${D.horas_ano ? `<p class="x">En total, ${fmt(D.horas_ano)} ${u(D.horas_ano, 'hora', 'horas')}</p>` : ''}`, 2)}</div>`,
  dyn: (o, t, h) => { const f = ss(.05, .5, t); for (let i = 0; i < USO; i++) { const e = cl((h * (USO + 5) - i) / 5); o[i * K + 4] *= mix(1, mix(.3, 1, e), f); o[i * K + 5] *= mix(1, e, f) } } });
if (D.semana) { const v = [...DK].map(k => D.semana[k]), a = v.indexOf(Math.max(...v)), b = v.indexOf(Math.min(...v));
  if (v[a] - v[b] >= 15) E.push({ id: 'semana', len: 2, form: 'semana', sky: 'dia', html: `<div class="ar">${L(`<h2 id="semT">Los ${DN[DK[a]]} son tu día. Los ${DN[DK[b]]} ${v[b] < 50 ? 'se te escapan' : 'te cuestan más'}.</h2>`)}${L('<p class="x" id="semX">Toca un día para verlo</p>', 2)}</div><div class="libre" id="semZ"></div>`,
    dyn: o => { for (let c = 0; c < 7; c++) for (let j = 0; j < 10; j++) { const i = c * 10 + j, m = sel < 0 || sel === c; o[i * K + 4] *= m ? 1 : .3; if (sel === c) o[i * K + 2] *= 1.05 } } }) }
if (RACHA > 1) E.push({ id: 'racha', len: 2.4, form: 'racha', sky: 'tarde', osc: 1, html: `<div class="ar">${gigante(RACHA, 'SEMANAS', 0)}${L('<p class="k">seguidas</p><p class="x">Tu racha más larga, con 3 días o más cada semana</p>', 2)}</div>`,
  dyn: (o, t, h) => { const m = h * (RACHA + .15); for (let i = 0; i < RACHA; i++) { const e = cl(m - i), q = 1 - out3(e); o[i * K + 1] -= q * H * .05; o[i * K + 2] *= 1 + q * .3; o[i * K + 3] += q * (rnd(i) - .5) * .7; o[i * K + 4] = ss(.02, .4, e); o[i * K + 5] = 1 } } });
/* las horas recuperadas y para qué dan: el número gigante va en la primera foto que salga */
[['libro', Math.round(REC / 8), n => `Con ese tiempo te lees <span class="mel">${fmt(n)} ${u(n, 'libro', 'libros')}</span>`, 'A unas 8 horas por libro'], ['cena', Math.round(REC / 2), n => `${REC >= 8 ? 'O te da para' : 'Te da para'} <span class="mel">${fmt(n)} ${u(n, 'cena larga', 'cenas largas')}</span> sin mirar el móvil`, 'A unas 2 horas por cena']].filter(a => a[1] > 0).forEach(([f, n, t, x], i) =>
  E.push({ id: f, len: i ? 1.4 : 1.9, form: RACHA > 1 ? 'racha' : 'centro', sky: 'tarde', osc: 1, foto: f, clase: 'foto' + (i ? '' : ' cab'), html: `${i ? '' : `<div class="ar">${L('<p class="k" style="margin:0 0 12px">Este año has recuperado</p>')}${gigante(REC, u(REC, 'HORA', 'HORAS'), 1)}</div>`}<div class="ab">${L(`<h2>${t(n)}</h2>`, 2)}${L(`<p class="x">${x}</p>`, 3)}</div>` }));
/* enero de 2027. A quien se le escapó casi todo el año no se le echa en cara: elige él cuántos días */
const elige = !USO || PERDIDOS > 60, dEne = new Float32Array(31), meta = new Set();
E.push({ id: 'enero', len: 2, form: 'enero', sky: 'dia', html: `<div class="ar">${L(`<h2 id="eneT">${elige ? 'Enero tiene 31 días.<br><span class="mel">¿A por cuántos vas?</span>' : PERDIDOS ? `Este año se te ${u(PERDIDOS, 'escapó', 'escaparon')} <span class="mel">${PERDIDOS} ${u(PERDIDOS, 'día', 'días')}</span>` : 'Este año no se te escapó <span class="mel">ni un día</span>'}</h2>`)}${L(`<p class="x" id="eneX">${elige ? 'Toca los que quieras' : 'Enero tiene 31. A por todos.'}</p>`, 2)}</div><div class="libre" id="eneZ"></div>`,
  dyn: (o, t, h) => { for (let i = 0; i < 31; i++) o[i * K + 5] = elige ? dEne[i] : cl(h * 32 - i) } });
E.push({ id: 'tarjeta', len: 1.6, form: 'fuera', punto: 1, sky: 'dia', sinlogo: 1, clase: 'lleva', html: `<div class="libre"><h2 class="l">Llévate <span class="mel">tu año</span></h2><div class="l pase" style="--k:1" id="pase"></div><div class="l pil" style="--k:2" id="pil" role="group" aria-label="Qué quieres enseñar"></div><button class="l boton g" style="--k:3" id="comp" type="button">Compartir</button><div class="l enl" style="--k:4"><button class="sec" id="guarda" type="button">Guardar imagen</button><button class="sec" id="genero" type="button"></button></div></div>` });
E.push({ id: 'fin', len: 1, form: 'apagado', punto: 1, sky: 'noche', osc: 1, html: `<div class="ar">${L('<h2>Sigue <span class="mel">recuperando tiempo</span></h2>')}${L('<p class="x">En 2027 tienes otros 365 días</p>', 1)}</div><img class="mk l" style="--k:2" id="mk1" alt="" src="${IMG.frente}"><div class="ab">${L('<a class="boton c g" id="abre">Monkearme ahora</a>', 3)}</div>` });

const txt = $('#txt'); let y = 0;
E.forEach((e, k) => { const s = document.createElement('section'); s.className = 't' + (e.osc ? ' o' : '') + (e.clase ? ' ' + e.clase : ''); s.id = 't-' + e.id; s.innerHTML = e.html; txt.append(s); e.el = s; e.y0 = y; y += e.len; e.nums = $$('[data-n]', s).map(n => ({ n, v: +n.dataset.n })) });
let TOTAL = y; const fotos = {};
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
  precision highp float;in vec2 u;in vec3 k;uniform sampler2D M;uniform float O,P;out vec4 o;
  float caja(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
  void main(){vec2 t=u+.5;vec2 dn=smoothstep(vec2(.5),vec2(.488),abs(u));vec4 m=texture(M,clamp(t,.004,.996),-.6)*dn.x*dn.y;
  float d=caja(u-vec2(.015,.075),vec2(.45,.45),.16),e=caja(u-vec2(.0,.03),vec2(.455,.46),.16);
  float s=.34*(1.-smoothstep(-.1,.2,d))+.26*(1.-smoothstep(-.02,.055,e));s*=k.y*mix(1.,1.25,O);
  vec3 c=m.rgb;c=mix(c,c*vec3(.93,.98,1.05),O*.6)*mix(1.13,1.0,O);c=mix(c,c*vec3(.43,.51,.6),k.z*m.a);
  float v=mix(mix(.3,.17,O),1.,k.y);m=vec4(c,m.a)*v;
  vec4 som=vec4(vec3(.07,.11,.16)*s,s);vec4 mk=m+som*(1.-m.a);float al=1.-smoothstep(.5-max(fwidth(u.x),.02),.5,length(u));vec4 pt=vec4(mix(vec3(.663,.769,.835),vec3(1.),k.y)*al,al);o=mix(mk,pt,P)*k.x;}`));
  gl.linkProgram(prog); gl.useProgram(prog); ['V', 'T', 'O', 'P', 'M'].forEach(n => U[n] = gl.getUniformLocation(prog, n));
  const qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-.5, -.5, .5, -.5, -.5, .5, .5, .5]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferData(gl.ARRAY_BUFFER, buf.byteLength, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, K * 4, 0); gl.vertexAttribDivisor(1, 1); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 3, gl.FLOAT, false, K * 4, 16); gl.vertexAttribDivisor(2, 1);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
}
const imgMonk = new Image(); imgMonk.onload = () => { if (gl) { gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, imgMonk); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE) } listo = true; sucio = 60 }; imgMonk.src = IMG.monk;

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
  if ((act <= 0 || act === E.length - 1) && !menos) sucio = Math.max(sucio, 2);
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
  if (e.dyn) e.dyn(cur, t, h, ms);
  if (a.dyn && a !== e && t < 1 && !suave) { /* sale como estaba */ const c2 = cur; }
  /* foco de cámara */
  const fi = e.foco !== undefined ? e.foco : a.foco || 0, zoom = ca.z !== 1 || cb.z !== 1 || e.sube || a.sube;
  let ox = 0, oy = 0, px = 0, py = 0; if (zoom) { px = mix(A[fi * K], B[fi * K], suave ? te : te); py = mix(A[fi * K + 1], B[fi * K + 1], te); const sa = a.foco === fi || ca.z === 1 ? (ca.z === 1 ? [A[fi * K], A[fi * K + 1] + (a.sube || 0) * H] : [ca.x, ca.y]) : [ca.x, ca.y], sb = cb.z === 1 ? [B[fi * K], B[fi * K + 1] + (e.sube || 0) * H] : [cb.x, cb.y]; ox = mix(sa[0], sb[0], te); oy = mix(sa[1], sb[1], te) }
  /* el sol respira en la portada y en la despedida */
  const late = menos ? 0 : k === 0 ? 1 : k === 1 ? 1 - t : k === E.length - 1 ? t : 0;
  for (let i = 0; i < N; i++) { const j = i * K; let x = cur[j], y = cur[j + 1], s = cur[j + 2]; if (zoom) { x = (x - px) * z + ox; y = (y - py) * z + oy; s *= z } if (late) s *= 1 + .16 * late * Math.sin(ms / 620 - i * .021);
    if (dedo.f > .01 && s < 60) { const dx = x - dedo.x, dy = y - dedo.y, g = Math.exp(-(dx * dx + dy * dy) / 2600) * dedo.f; s *= 1 + .75 * g; x += dx * .22 * g; y += dy * .22 * g }
    for (const o of ondas) { const w = Math.hypot(x - o.x, y - o.y) - (ms - o.t) * .75, g = Math.exp(-w * w / 1800) * (1 - (ms - o.t) / 1500); s *= 1 + .7 * g; y -= 9 * g }
    buf[j] = x; buf[j + 1] = y; buf[j + 2] = s; buf[j + 3] = cur[j + 3]; buf[j + 4] = cur[j + 4]; buf[j + 5] = cur[j + 5]; buf[j + 6] = cur[j + 6] }
  const tilt = mix(a.tumba || 0, e.tumba || 0, te) + (menos ? 0 : Math.sin(Math.PI * t) * (k ? (suave ? 0 : .42) : 0));
  if (gl) { gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform3f(U.V, W, LH, 0); gl.uniform2f(U.T, tilt, H * .56); gl.uniform1f(U.O, osc); gl.uniform1f(U.P, mix(a.punto || 0, e.punto || 0, ss(.1, .75, t))); gl.bufferSubData(gl.ARRAY_BUFFER, 0, buf); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, N) }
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
  $$('.gig').forEach(b => b.innerHTML = LETRAS.bloque(b.dataset.num, b.dataset.u, CW, Math.min(H * .25, CW * .62)));
  [['#mk0', F.solC], ['#mk1', F.finC]].forEach(([q, c]) => { $(q).style.cssText += `;width:${c.m}px;left:${(W - c.m) / 2}px;top:${c.cy - c.m * .5}px` });
  const s = $('#semZ'); if (s) { s.innerHTML = ''; const g = F.sem, tit = s._t || (s._t = [$('#semT').innerHTML, $('#semX').textContent]); [...DK].forEach((k, c) => { const x = W / 2 + (c - 3) * g.pw, v = Math.round(D.semana[k] / 10); eti(s, x, g.y1 + 8, k); zona(s, x - g.pw / 2, g.y1 - g.p * 10, g.pw, g.p * 10 + 34, `${DN[k]}: ${v} de cada 10`, () => { sel = sel === c ? -1 : c; $$('.eti', s).forEach((e, i) => e.classList.toggle('si', i === sel)); $('#semT').innerHTML = sel < 0 ? tit[0] : `${v} de cada 10 ${DN[k]}`; $('#semX').textContent = sel < 0 ? tit[1] : 'monkeándote' }) }) }
  const z = $('#eneZ'), g = F.ene; z.innerHTML = ''; [...DK].forEach((k, c) => eti(z, W / 2 + (c - 3) * g.p, g.y - g.p / 2 - 26, k));
  if (elige) for (let i = 0; i < 31; i++) { const q = i + 4, x = W / 2 + (q % 7 - 3) * g.p, y = g.y + Math.floor(q / 7) * g.p; const b = zona(z, x - g.p / 2, y - g.p / 2, g.p, g.p, `${i + 1} de enero`, () => { meta.has(i) ? meta.delete(i) : meta.add(i); b.setAttribute('aria-pressed', meta.has(i)); $('#eneT').innerHTML = meta.size ? `En enero voy a por <span class="mel">${meta.size} ${u(meta.size, 'día', 'días')}</span>` : 'Enero tiene 31 días.<br><span class="mel">¿A por cuántos vas?</span>' }) }
  colocaTarjetas();
}

/* ============ LLÉVATE TU AÑO: la tarjeta de 1080 × 1920 es la misma que se ve y la que se comparte ============ */
const DIS = window.WR_FOTO ? ['foto', 'sol'] : ['sol'], DATO = [USO && 'dias', REC && 'horas'].filter(Boolean); if (!DATO.length) DATO.push('nada');
let dis = 0, dato = DATO[0], fem = false; const cache = {}, imgs = {};
const carga = s => imgs[s] || (imgs[s] = new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = s }));
const listas = () => Promise.all([...['900 40px Creato', '700 40px Creato'].map(f => document.fonts.load(f, 'Í8')), document.fonts.ready]);
async function tarjeta(d, q) { const cl0 = [d, q, fem].join(); if (cache[cl0]) return cache[cl0]; await listas();
  const c = document.createElement('canvas'), w = c.width = 1080, h = c.height = 1920, g = c.getContext('2d'), foto = d === 'foto', tinta = foto ? '#263245' : '#F0F0F0', horas = q === 'horas', [n, uni] = horas ? [REC, u(REC, 'HORA', 'HORAS')] : [USO, u(USO, 'DÍA', 'DÍAS')], fr = horas ? ['Este año monkeándome', 'he recuperado'] : [`Este año he estado ${fem ? 'monkeada' : 'monkeado'}`];
  const [lg, gr, mk, fo, de] = await Promise.all([carga(IMG.logoT), carga(IMG.grano), carga(IMG.frente), foto && carga(IMG.caraF), foto && carga(IMG.caraD)]);
  if (foto) g.drawImage(fo, 0, 0, w, h); else { g.save(); g.scale(1, 1920 * .46 / (1080 * .75)); const e = 1920 * .46 / (1080 * .75), r = g.createRadialGradient(540, 1344 / e, 0, 540, 1344 / e, 810); [[0, '#40587a'], [.48, '#2a3a51'], [.84, '#1a2431'], [1, '#141c26']].forEach(a => r.addColorStop(...a)); g.fillStyle = r; g.fillRect(0, 0, w, h); g.restore() }
  g.fillStyle = tinta; if (n) { const y = horas ? 412 : 360; LETRAS.lienzo(g, fmt(n), 60, y, 1020, 700, 20); LETRAS.lienzo(g, uni, 60, 716, 1020, 946, 14) }
  g.textAlign = 'center'; g.font = '700 70px Creato'; g.letterSpacing = '-0.7px'; fr.forEach((t, i) => g.fillText(t, 540, (horas ? 285 : 317) + i * 80)); g.letterSpacing = '0px';
  if (foto) g.drawImage(de, 0, 700, 1080, 1080 * de.height / de.width);
  else { LETRAS.sol(USO, 540, 1335, 138, 336).forEach(p => { g.globalAlpha = p.a; g.fillStyle = !p.on ? '#CBD9E4' : p.q < .33 ? '#A9C4D5' : p.q < .66 ? '#CBD9E4' : '#fff'; g.beginPath(); g.arc(p.x, p.y, p.s / 2, 0, 7); g.fill() }); g.globalAlpha = 1;
    g.save(); g.shadowColor = 'rgba(6,10,16,.6)'; g.shadowBlur = 44; g.shadowOffsetY = 18; g.drawImage(mk, 452, 1248, 176, 176 * mk.height / mk.width); g.restore(); g.globalAlpha = .16; g.globalCompositeOperation = 'overlay'; g.fillStyle = g.createPattern(gr, 'repeat'); g.fillRect(0, 0, w, h); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over' }
  const lw = 58 * lg.width / lg.height; g.drawImage(lg, 540 - lw / 2, 1735, lw, 58);
  const b = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .93)); return cache[cl0] = { b, url: URL.createObjectURL(b) } }
let vez = 0;
async function pintaTarjetas() { const v = ++vez, r = await Promise.all(DIS.map(d => tarjeta(d, dato))); if (v !== vez) return; $$('#pase button').forEach((b, i) => { b.firstChild.src = r[i].url; b.className = i === dis ? 'on' : 'lado'; b.style.setProperty('--d', i < dis ? -1 : 1); b.setAttribute('aria-label', i === dis ? 'Tu tarjeta' : 'Ver el otro diseño') });
  $$('#pil button').forEach(b => { const si = b.dataset.d === dato; b.classList.toggle('on', si); b.setAttribute('aria-pressed', si) }); const ge = $('#genero'); ge.hidden = dato !== 'dias'; ge.textContent = fem ? 'Poner «monkeado»' : 'Poner «monkeada»' }
function colocaTarjetas() { const p = $('#pase'); if (!p) return; const alto = Math.max(230, Math.min(H - 336, 560, W * .74 * 16 / 9)); p.style.height = alto + 'px'; p.style.setProperty('--w', alto * 9 / 16 + 'px') }
if (DATO[0] === 'nada') { $('#t-tarjeta').remove(); const i = E.findIndex(x => x.id === 'tarjeta'), q = E[i].len; E.splice(i, 1); E.slice(i).forEach(x => x.y0 -= q); TOTAL -= q } else {
  $('#pase').innerHTML = DIS.map(() => '<button type="button"><img alt=""></button>').join(''); $('#pil').innerHTML = DATO.length > 1 ? DATO.map(d => `<button type="button" data-d="${d}">${d === 'dias' ? `${USO} ${u(USO, 'día', 'días')}` : `${fmt(REC)} ${u(REC, 'hora', 'horas')}`}</button>`).join('') : '';
  const pon1 = i => { if (i < 0 || i >= DIS.length || i === dis) return; dis = i; EV('tarjeta_diseno', { diseno: DIS[i] }); pintaTarjetas() };
  $$('#pase button').forEach((b, i) => b.onclick = () => { if (!movido) pon1(i) }); let x0 = null, movido = false; const ps = $('#pase'); ps.addEventListener('pointerdown', e => { x0 = e.clientX; movido = false }); ps.addEventListener('pointerup', e => { if (x0 !== null && Math.abs(e.clientX - x0) > 36) movido = true, pon1(dis + (e.clientX < x0 ? 1 : -1)); x0 = null });
  $$('#pil button').forEach(b => b.onclick = () => { dato = b.dataset.d; EV('tarjeta_dato', { dato }); pintaTarjetas() }); $('#genero').onclick = () => { fem = !fem; pintaTarjetas() };
  const guarda = r => { const a = document.createElement('a'); a.href = r.url; a.download = 'mi-monk-wrapped.jpg'; a.click(); EV('compartido', { metodo: 'guardar_imagen', diseno: DIS[dis], dato }); $('#guarda').textContent = 'Guardada' };
  $('#guarda').onclick = async () => guarda(await tarjeta(DIS[dis], dato));
  $('#comp').onclick = async () => { const r = cache[[DIS[dis], dato, fem].join()] || await tarjeta(DIS[dis], dato), f = new File([r.b], 'mi-monk-wrapped.jpg', { type: 'image/jpeg' }), menu = !!(navigator.canShare && navigator.canShare({ files: [f] })); EV('compartir_pulsado', { metodo: menu ? 'menu_del_movil' : 'guardar_imagen', diseno: DIS[dis], dato, tiene_codigo: !!D.compartir });
    if (!menu) return guarda(r); try { await navigator.share({ files: [f], ...(D.compartir ? { text: D.compartir.texto + ' ' + D.compartir.url } : {}) }); EV('compartido', { metodo: 'menu_del_movil', diseno: DIS[dis], dato }) } catch (_) { EV('compartir_cancelado', {}) } };
  pintaTarjetas() }
/* la app aún no tiene un enlace que la abra: esta página enseña «Abrir» a quien ya la tiene */
$('#abre').href = window.WR_APP; $('#abre').onclick = () => EV('monkearme_ahora', {});
/* el dedo mueve los Monks */
const mueve = (x, y) => { dedo.x = x; dedo.y = y; dedo.on = 1; clearTimeout(mueve.t); mueve.t = setTimeout(() => dedo.on = 0, 260); sucio = Math.max(sucio, 20) };
addEventListener('touchmove', e => mueve(e.touches[0].clientX, e.touches[0].clientY), { passive: true }); addEventListener('pointermove', e => { if (e.pointerType === 'mouse') mueve(e.clientX, e.clientY) }, { passive: true });

/* ============ ARRANQUE ============ */
let ancho = 0;
function ajusta() { if (innerWidth === ancho && Math.abs(innerHeight - (ajusta.h || 0)) < 130) return; const p = vh0 ? scrollY / vh0 : 0; ancho = innerWidth; ajusta.h = innerHeight; medir(); vh0 = H * (W < 700 ? .92 : 1); $('#alto').style.height = TOTAL * vh0 + innerHeight - vh0 * .02 + 'px'; dpr = Math.min(3, devicePixelRatio || 1); if (W * LH * dpr * dpr > 5.2e6) dpr = Math.sqrt(5.2e6 / (W * LH)); cv.width = W * dpr; cv.height = LH * dpr; if (p) scrollTo(0, p * vh0); vis = scrollY; zonas(); sucio = 60 }
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
$('.grano').style.backgroundImage = `url(${IMG.grano})`;
if (!gl) { const i = new Image(); i.src = IMG.monk; i.alt = ''; i.style.cssText = 'position:fixed;z-index:1;left:13%;width:74%;top:44%;opacity:.35'; document.body.append(i) }
listas().then(() => { ajusta(); addEventListener('resize', ajusta); requestAnimationFrame(fotograma) });
/* para las capturas: IR('semana', .8) deja la escena a ese punto */
window.PUNTO = (id, q) => { const e = E.find(x => x.id === id); return (e.y0 + e.len * q) * vh0 };
window.IR = (id, q = .8) => { const e = E.find(x => x.id === id); scrollTo(0, (e.y0 + e.len * q) * vh0); vis = scrollY; sucio = 90 }; window.ESCENAS = E.map(e => e.id);
})();
