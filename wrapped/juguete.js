(()=>{'use strict';
/* =====================================================================
   SUÉLTALO · un solo Monk que viaja y dos gestos: mantener (tiempo) y girar (hora).
   Cada escena sale solo si la persona tiene ese dato. Los datos llegan cifrados (wrapped/data) y cada paso avisa a la analítica por window.WR_EV.
   ===================================================================== */
const Q=new URLSearchParams(location.search),D=window.WR_DATOS;
const EV=(t,p)=>{try{window.WR_EV&&window.WR_EV(t,p||{})}catch(e){}};
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const $=(s,p=document)=>p.querySelector(s),$$=(s,p=document)=>[...p.querySelectorAll(s)];
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mez=(a,b,t)=>a+(b-a)*t,suave=t=>t*t*(3-2*t),frena=t=>1-Math.pow(1-t,3);
const fmt=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const DK=['L','M','X','J','V','S','D'],DN={L:'lunes',M:'martes',X:'miércoles',J:'jueves',V:'viernes',S:'sábado',D:'domingo'},DP={...DN,S:'sábados',D:'domingos'};
const lista=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' y '+a[a.length-1];
const cap=s=>s[0].toUpperCase()+s.slice(1);
class Muelle{
  constructor(v,k=170,c=20){this.v=this.a=v;this.u=0;this.k=k;this.c=c}
  paso(dt){if(RM){this.v=this.a;return this.v}
    const n=Math.max(1,Math.ceil(dt/.008)),h=dt/n;
    for(let i=0;i<n;i++){this.u+=(-this.k*(this.v-this.a)-this.c*this.u)*h;this.v+=this.u*h}
    return this.v}
}

/* ---------- datos ---------- */
const alta=new Date(D.fecha_alta+'T12:00:00'),hoy=new Date(Math.min(Date.now(),+new Date(2026,11,31,12)));
const dias=Math.max(1,Math.round((hoy-alta)/864e5));
const desde=`${alta.getDate()} de ${MES[alta.getMonth()]}${alta.getFullYear()!==2026?' de '+alta.getFullYear():''}`;
const R=window.RESPUESTAS=new Proxy({},{set(o,k,v){o[k]=v;EV('respuesta',{pregunta:k,valor:v});return true}});   /* cada toque va a Mixpanel y al perfil de Klaviyo */
const min2=h=>{const[a,b]=h.split(':').map(Number);return a*60+b};
const hm=m=>{m=((Math.round(m)%1440)+1440)%1440;return String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const BAJA='<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M9 2.5v12M4 9.8l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const baja=t=>`<span class="pista baja no">${t} ${BAJA}</span>`;

/* ---------- medidas ---------- */
let W,H,C,PH,DPR=1;
const cv=$('#lienzo'),g=cv.getContext('2d');
function medir(){W=document.documentElement.clientWidth;H=$('#escenas').clientHeight;C=Math.min(W,480);PH=$('#pasos i')?.offsetHeight||H;
  DPR=Math.min(2,devicePixelRatio||1);cv.width=W*DPR;cv.height=H*DPR}

/* ---------- la espiral: un punto por día, una vuelta por mes ---------- */
const PUN=(()=>{const a=[],m0=alta.getFullYear()*12+alta.getMonth();
  for(let j=0;j<=dias;j++){const d=new Date(alta);d.setDate(d.getDate()+j);
    const dim=new Date(d.getFullYear(),d.getMonth()+1,0).getDate(),f=(d.getDate()-1)/dim;
    a.push({d,j,t:d.getFullYear()*12+d.getMonth()-m0+f,a:f*Math.PI*2-Math.PI/2})}
  const t0=a[0].t,t1=Math.max(t0+1,a[a.length-1].t);a.forEach(p=>p.k=(p.t-t0)/(t1-t0));return a})();
function espiral(c,cx,cy,r0,r1,q,o={}){
  const n=q*(PUN.length+14),e=o.e||1;
  for(let i=0;i<PUN.length&&i<n;i++){
    const p=PUN[i],r=mez(r0,r1,p.k),nuevo=cl((n-i)/14),x=cx+Math.cos(p.a)*r,y=cy+Math.sin(p.a)*r,es26=p.d.getFullYear()===2026;
    let s=(es26?2.15:1.6)*e*(1+(1-nuevo)*2.2);if(o.cerca===i)s=6*e;
    c.globalAlpha=(es26?.96:.5)*(o.o??1);c.fillStyle=es26?'#F0F0F0':'#A9C4D5';c.beginPath();c.arc(x,y,s,0,7);c.fill()}
  c.globalAlpha=1}

/* ---------- escenas ---------- */
const E=[];let act=-1,ahora=0;
const nueva=o=>Object.assign({q:0,hecho:false,vista:0,tono:()=>0,pose:()=>({x:W/2,y:H*.4,w:150,r:0,o:1}),entra(){},sale(){},tick(){},pinta(){}},o);
/* la encuesta va en /encuesta-diciembre/: el Wrapped solo explica los datos, sin preguntas */
const SIN_PREGUNTAS=['origen','casa','mazo'];
const add=o=>{if(!SIN_PREGUNTAS.includes(o.id))E.push(nueva(o))};

/* 1 · portada: las apps no paran quietas; mantienes el Monk y se caen */
const APPS=['instagram','tiktok','youtube','whatsapp','x','facebook','snapchat','reddit'];
const POS=[[-.35,-.16],[.03,-.262],[.36,-.19],[-.365,0],[.36,.02],[-.33,.175],[.34,.185],[.03,.235]];
add({id:'portada',mant:1.15,solo:true,tono(){return this.hecho?1:0},
  html:`<div class="arr"><img class="logo" src="assets/img/logo-w.webp" alt="Monk" width="72" height="26"></div>
  ${APPS.map(a=>`<div class="appw" aria-hidden="true"><div class="app"><img src="assets/img/app-${a}.webp" alt=""></div></div>`).join('')}
  <div class="aba"><p class="eye">Tu 2026 con Monk</p><h1 style="margin-top:10px">${esc(D.nombre)}, este es <span class="mel">tu año</span></h1>
  <div class="cuando"><span class="pista" id="p0">Mantén el dedo en tu Monk</span></div></div>`,
  pose(){return{x:W/2,y:H*.36,w:Math.min(W*.4,H*.235),r:0,o:1}},
  listo(){this.t0=ahora;$('#p0').classList.add('no');
    setTimeout(()=>{const p=$('#p0');p.className='pista baja no';p.innerHTML='Ahora baja '+BAJA;requestAnimationFrame(()=>p.classList.remove('no'))},700)},
  tick(){const p=this.pose(),k=C/390,t=ahora;this.ap=this.ap||$$('.appw',this.el);
    this.ap.forEach((e,i)=>{const[dx,dy]=POS[i],s=Math.min(1,H/760),ner=this.hecho?0:1-this.q*.9;
      let x=p.x+dx*C-31,y=p.y+dy*H-31,r=i%2?6:-7;
      const z=Math.max(0,Math.sin(t*1.7+i*2.4)-.72)*3.4;   /* cada una vibra cuando le toca */
      x+=Math.sin(t*.7+i*1.9)*5*ner+Math.sin(t*46+i)*2.6*z*ner;y+=Math.cos(t*.6+i*1.3)*6*ner;r+=Math.sin(t*44+i)*7*z*ner;
      if(this.q&&!this.hecho){x+=(p.x-31-x)*this.q*.1;y+=(p.y-31-y)*this.q*.1}
      if(this.hecho){const f=Math.max(0,t-this.t0-i*.045);y+=-190*f+1500*f*f;x+=dx*170*f;r+=dx*420*f;if(y>H+200){e.style.visibility='hidden';return}}
      e.style.visibility='inherit';e.style.transform=`translate(${x}px,${y}px) rotate(${r}deg) scale(${s*k})`})}});

/* 2 · la espiral de tus días. Sin horas es la escena estrella: se enrolla mientras mantienes */
add({id:'espiral',tono:()=>1,mant:D.horas_ano?0:2.3,
  html:`<div class="arr"><p class="eye">Desde el ${desde}</p><div style="display:flex;align-items:flex-end;gap:12px;margin-top:10px"><span class="g" id="ne">0</span><span class="k" style="padding-bottom:6px">días<br>con Monk</span></div></div>
  <div class="t toca" id="tocaesp" style="display:none;max-width:none;left:0;right:0;top:30%;bottom:16%"></div><div class="lupa" id="lupa"></div>
  <div class="aba"><p class="x" id="te">Cada punto es un día. Cada vuelta, un mes.</p><div style="margin-top:8px;min-height:24px">${baja('Sigue bajando')}</div></div>`,
  geo(){const r1=Math.min(C/2-20,H*.284);return{cx:W/2,cy:H*.558,r0:r1*.36,r1}},
  pose(){const o=this.geo();return{x:o.cx,y:o.cy,w:o.r0*1.36,r:0,o:1}},
  entra(){if(!this.mant)this.va=true;else if(!this.hecho)$('#te').textContent='Mantén el dedo en tu Monk.';if(this.hecho)$('#tocaesp').style.display='block';},
  listo(){this.hecho=true;$('#tocaesp').style.display='block';$('.baja',this.el).classList.remove('no');$('#te').textContent='Cada punto es un día. Cada vuelta, un mes. Pasa el dedo por encima.'},
  tick(dt){if(this.va&&!this.hecho){this.q=RM?1:cl(this.q+dt/2.1);if(this.q>=1)this.listo()}
    $('#ne').textContent=fmt(dias*frena(this.q))},
  pinta(c,o,dy){const z=this.geo();c.save();c.translate(0,dy);espiral(c,z.cx,z.cy,z.r0,z.r1,frena(this.q),{o,cerca:this.cerca});c.restore()},
  monta(){const t=$('#tocaesp'),l=$('#lupa');let off;
    const mv=e=>{if(this.q<.98)return;const z=this.geo();let m=1e9,k=-1;
      PUN.forEach((p,i)=>{const r=mez(z.r0,z.r1,p.k),d=(z.cx+Math.cos(p.a)*r-e.clientX)**2+(z.cy+Math.sin(p.a)*r-e.clientY)**2;if(d<m){m=d;k=i}});
      if(m>46*46){this.cerca=null;l.style.opacity=0;return}
      this.cerca=k;const p=PUN[k],r=mez(z.r0,z.r1,p.k),x=z.cx+Math.cos(p.a)*r,y=z.cy+Math.sin(p.a)*r;
      l.innerHTML=`${p.d.getDate()} de ${MES[p.d.getMonth()]}${p.d.getFullYear()!==2026?' de '+p.d.getFullYear():''}<b>${p.j?'tu día '+fmt(p.j)+' con Monk':'el día que empezaste'}</b>`;
      const w=l.offsetWidth;l.style.transform=`translate(${cl(x-w/2,12,W-w-12)}px,${y-74}px)`;l.style.opacity=1;
      clearTimeout(off);off=setTimeout(()=>{l.style.opacity=0;this.cerca=null},2600)};
    t.addEventListener('pointermove',mv);t.addEventListener('pointerdown',e=>{const z=this.geo();if(Math.hypot(e.clientX-z.cx,e.clientY-z.cy)<z.r0*.8)golpe();else mv(e)})}});

/* el Monk sella la respuesta: salta al botón, lo aprieta y vuelve a su sitio */
function sella(e,casa){const M={};let S=null;
  e.pose=()=>{const h=casa();if(!M.x)for(const k of ['x','y','w','o'])M[k]=new Muelle(h[k],k==='o'?200:460,k==='o'?28:31);return{x:M.x.v,y:M.y.v,w:M.w.v,r:S?0:h.r,o:cl(M.o.v)}};
  e.tick=dt=>{e.pose();const z={...casa(),...S};for(const k in M){M[k].a=z[k];M[k].paso(dt)}};
  e.sello=(b,fn)=>{const r=b.getBoundingClientRect();S={x:r.left+r.width/2,y:r.top+r.height/2-4,w:70,o:1};setTimeout(()=>{fn();golpe();setTimeout(()=>S=null,150)},RM?0:190)}}

/* pegatinas: una pregunta, un toque */
function pegatina(id,prop,preg,ops,der){add({id,opcional:true,
  html:`<div class="t" style="top:56%;transform:translateY(-44%)"><div class="peg ${der?'der':''}"><h2>${preg}</h2><div class="ops">${ops.map(o=>`<button type="button" aria-pressed="false">${o}</button>`).join('')}</div></div><p class="nota" aria-live="polite">${baja('O sigue bajando')}</p></div>`,
  pose(){const t=this.el.firstElementChild,w=Math.min(118,H*.16);return{x:W/2,y:t.offsetTop-t.offsetHeight*.44-w*.2,w,r:der?7:-8,o:1}},
  entra(){$('.pista',this.el)?.classList.remove('no')},
  monta(){const bs=$$('.ops button',this.el);bs.forEach(b=>b.onclick=()=>this.sello(b,()=>{bs.forEach(x=>x.setAttribute('aria-pressed',x===b));R[prop]=b.textContent;
    $('.nota',this.el).innerHTML='<span class="pista baja">Gracias. Sigue bajando '+BAJA+'</span>'}))}});
  const e=E[E.length-1];sella(e,e.pose.bind(e))}

/* 3 · las horas: mantienes y caen, un Monk por cada día entero */
const MON={b:[],n:0,r:16,quieto:0,img:Object.assign(new Image(),{src:'assets/img/monk-cae.webp'}),
  suelta(p){this.n++;if(this.b.length>=150)return;
    const i=this.n,vx=Math.sin(i*2.4)*3.4*Math.max(1,W/520),x=p.x+Math.sin(i*5.1)*14,y=p.y+p.w*.3;
    this.b.push({x,y,px:x-vx,py:y-1.5,a:i*1.3,r:this.r*(.93+.14*((i*37%10)/10))});this.quieto=0},
  paso(dt){if(this.quieto>50||!this.b.length)return;
    const pas=RM?60:Math.min(3,Math.max(1,Math.round(dt*84))),izq=4,der=W-4,suelo=H-6,B=this.b;
    for(let s=0;s<pas;s++){let mx=0;const d=this.dedo&&ahora-this.dedo.t<.12?this.dedo:null;
      for(const o of B){const vx=(o.x-o.px)*.992,vy=(o.y-o.py)*.992;o.px=o.x;o.py=o.y;o.x+=vx;o.y+=vy+.34;
        if(d){const dx=o.x-d.x,dy=o.y-d.y,q=Math.hypot(dx,dy)||1;if(q<54){o.x+=dx/q*(54-q)*.35;o.y+=dy/q*(54-q)*.35-.6}}}
      for(let it=0;it<4;it++)for(let i=0;i<B.length;i++){const a=B[i];
        for(let j=i+1;j<B.length;j++){const b=B[j],dx=b.x-a.x,dy=b.y-a.y,m=a.r+b.r;
          if(dx>m||dx<-m||dy>m||dy<-m)continue;
          const q=Math.hypot(dx,dy)||.01;if(q<m){const k=(m-q)/q*.5;a.x-=dx*k;a.y-=dy*k;b.x+=dx*k;b.y+=dy*k}}
        if(a.x<izq+a.r)a.x=izq+a.r;if(a.x>der-a.r)a.x=der-a.r;
        if(a.y>suelo-a.r){a.y=suelo-a.r;a.px+=(a.x-a.px)*.25}}
      for(const o of B){const vx=o.x-o.px,vy=o.y-o.py,v=Math.hypot(vx,vy);
        if(v>14){o.px=o.x-vx*14/v;o.py=o.y-vy*14/v}o.a+=vx/o.r*.55;mx=Math.max(mx,v)}
      this.quieto=mx<.32?this.quieto+1:0}},
  pinta(c,o,dy){if(!this.img.complete)return;c.globalAlpha=o;
    for(const b of this.b){c.save();c.translate(b.x,b.y+dy);c.rotate(b.a);const s=b.r*2.16;c.drawImage(this.img,-s/2,-s*.49,s,s*.967);c.restore()}
    c.globalAlpha=1}};
if(D.horas_ano){const nd=Math.floor(D.horas_ano/24);
add({id:'horas',tono:()=>1,mant:2.6,
  html:`<div class="arr cen"><p class="eye">Este año</p><div class="g" style="margin-top:12px"><span id="nh">0</span><small>h</small></div><p class="k" style="margin-top:12px">con el móvil en Monk</p></div>
  <div class="cen" style="top:58%"><span class="pista" id="ph">Mantén el dedo</span></div>
  <div class="cen oc" id="th" style="top:56%"><p class="k">Son ${fmt(nd)} días enteros.</p><p class="x">Cada Monk que ha caído es uno. Empújalos.</p></div>
  <div class="t toca" id="tocah" style="left:0;right:0;max-width:none;top:68%;bottom:0;display:none"></div>`,
  pose(){return{x:W/2,y:H*.425,w:Math.min(124,H*.165),r:0,o:1}},
  listo(){$('#ph').classList.add('no');$('#th').classList.add('on');$('#tocah').style.display='block'},
  tick(dt){$('#nh').textContent=fmt(D.horas_ano*frena(this.q));const debe=Math.floor(nd*this.q);while(MON.n<debe)MON.suelta(this.pose());MON.paso(dt)},
  pinta(c,o,dy){MON.pinta(c,o,dy)},
  monta(){const n=Math.min(nd,150);MON.r=cl(Math.sqrt(W*H*.21/(Math.max(24,n)*Math.PI)),9,W>700?34:26);
    const t=$('#tocah'),mv=e=>{MON.dedo={x:e.clientX,y:e.clientY,t:ahora};MON.quieto=0};t.addEventListener('pointermove',mv);t.addEventListener('pointerdown',mv)}})}

const RICO=!!D.horas_ano;   /* con pocos datos no se pregunta nada antes de la tarjeta */
if(RICO)pegatina('origen','como_nos_conocio','¿Cómo llegaste a Monk?',['Vi un anuncio','Por un creador','Me lo recomendaron','Me lo regalaron','De otra forma']);

/* 4 · tu semana: siete pétalos de diez puntos */
if(D.semana){const v=DK.map(k=>Math.round(D.semana[k]/10)),mx=Math.max(...v),mn=Math.min(...v),top=DK[v.indexOf(mx)],low=DK[v.indexOf(mn)],con=mx-mn>=2;
add({id:'semana',
  html:`<div class="arr"><p class="eye">Tu semana</p><h2 style="margin-top:10px">${con?`Los ${DP[top]} no fallas. Los ${DP[low]} se te escapa.`:'Tu semana con Monk, casi igual cada día.'}</h2></div><svg id="flor"></svg>
  <div class="aba"><p class="k dice" id="dice">Toca un día.</p><p class="f">De cada 10 semanas del año, en cuántas usaste Monk ese día.</p></div>`,
  geo(){const r=Math.min(C/2-46,H*.262);return{cx:W/2,cy:H*.545,r0:r*.36,r1:r}},
  pose(){const o=this.geo();return{x:o.cx,y:o.cy,w:o.r0*1.3,r:0,o:1}},
  entra(){this.dibuja();$$('.pet',this.el).forEach((e,i)=>$$('.c',e).forEach((c,j)=>{c.style.transitionDelay=RM?'0s':`${.1+i*.07+j*.035}s`;
    requestAnimationFrame(()=>requestAnimationFrame(()=>{if(j<v[i])c.classList.add('s')}))}))},
  dibuja(){const o=this.geo(),s=(o.r1-o.r0)/10,rp=Math.min(6.4,s*.46);
    $('#flor').innerHTML=DK.map((k,i)=>{const a=i*360/7;return`<g class="pet ${con&&k===low?'mal':''}" data-i="${i}" tabindex="0" role="button" aria-label="${cap(DN[k])}: ${v[i]} de cada 10 semanas" transform="translate(${o.cx} ${o.cy}) rotate(${a})">
      <rect class="halo" x="-23" y="${-o.r1-30}" width="46" height="${o.r1-o.r0+37}" rx="20"/><rect class="area" x="-24" y="${-o.r1-34}" width="48" height="${o.r1-o.r0+34}"/>
      ${Array.from({length:10},(_,j)=>{const an=9+22*Math.sin((j+1.2)/11.5*Math.PI*.78);return`<rect class="c" x="${-an/2}" y="${-(o.r0+s*(j+1))}" width="${an}" height="${s-2.6}" rx="${(s-2.6)*.42}"/>`}).join('')}<text transform="translate(0 ${-o.r1-15}) rotate(${-a})">${k}</text></g>`}).join('');
    const ps=$$('.pet',this.el);ps.forEach((e,i)=>{const f=()=>{ps.forEach(x=>x.classList.toggle('sel',x===e));$('#dice').textContent=`${cap(DP[DK[i]])}: ${v[i]} de cada 10.`;golpe()};
      e.onclick=f;e.onkeydown=x=>{if(x.key==='Enter'||x.key===' '){x.preventDefault();x.stopPropagation();f()}}})}})}

/* 5 · tu hora: el Monk es la aguja. Si no hay horario, la hora la elige la persona */
const HORA=(()=>{const obj=D.horario_hora?min2(D.horario_hora):null,TRA=330,INI=obj!==null?obj-TRA:19*60,dd=D.horario_dias||'',si=DK.filter(k=>dd.includes(k)),no=DK.filter(k=>!dd.includes(k));
const txt=si.length===7?'Todos los días, sin que tengas que acordarte.':`Los ${lista(si.map(k=>DP[k]))}. ${no.length?`Los ${lista(no.map(k=>DP[k]))} depende de ti.`:''}`;
return nueva({id:'hora',meta:INI,v:INI,fv:0,foto:'mesita',tono(){const m=((this.v%1440)+1440)%1440;return m>=1230||m<420?1:0},
  html:`<div class="arr"><p class="eye">${obj!==null?'Tu hora':'Lo decides tú'}</p><h2 style="margin-top:10px" id="hh">${obj!==null?'¿A qué hora arranca solo tu Monk?':'¿A qué hora lo sueltas en 2027?'}</h2></div>
  <svg class="dial" id="dial"></svg><div class="hm" id="hm">${hm(INI)}</div><div class="t agarre" id="ag" role="slider" tabindex="0" aria-label="Hora" aria-valuemin="0" aria-valuemax="1439"></div>
  <div class="aba"><p class="x" id="txh" style="min-height:44px">Lleva el Monk hasta ${obj!==null?'la marca':'tu hora'}.</p><div style="margin-top:6px;min-height:24px">${baja('Sigue bajando')}</div></div>`,
  geo(){return{cx:W/2,cy:H*.535,r:Math.min(C/2-46,H*.235)}},
  A:m=>m/1440*Math.PI*2-Math.PI/2,
  pose(){const o=this.geo(),a=this.A(this.v);return{x:o.cx+Math.cos(a)*o.r,y:o.cy+Math.sin(a)*o.r,w:66,r:0,o:1}},
  entra(){this.dibuja();this.te=ahora},
  dibuja(){const o=this.geo();let s=`<circle cx="${o.cx}" cy="${o.cy}" r="${o.r}" fill="none" stroke="currentColor" stroke-opacity=".2" stroke-width="2"/>`;
    for(let i=0;i<48;i++){const a=this.A(i*30),h=i%2===0,r1=o.r-(h?20:16),r2=o.r-(i%12===0?32:h?26:20);
      s+=`<line x1="${o.cx+Math.cos(a)*r1}" y1="${o.cy+Math.sin(a)*r1}" x2="${o.cx+Math.cos(a)*r2}" y2="${o.cy+Math.sin(a)*r2}" stroke="currentColor" stroke-opacity="${i%12===0?.9:.4}" stroke-width="2" stroke-linecap="round"/>`}
    [[0,'0'],[360,'6'],[720,'12'],[1080,'18']].forEach(([m,t])=>{const a=this.A(m);s+=`<text x="${o.cx+Math.cos(a)*(o.r-46)}" y="${o.cy+Math.sin(a)*(o.r-46)}" fill="currentColor" fill-opacity=".8" font-size="14" font-weight="700" text-anchor="middle" dominant-baseline="central">${t}</text>`});
    s+='<path id="arco" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>';
    if(obj!==null){const a=this.A(obj);s+=`<circle id="marca" cx="${o.cx+Math.cos(a)*o.r}" cy="${o.cy+Math.sin(a)*o.r}" r="11" fill="none" stroke="currentColor" stroke-width="3" opacity="${this.hecho?0:1}"/>`}
    $('#dial').innerHTML=s;$('#hm').style.top=o.cy+'px'},
  fija(m){this.meta=m;
    if(obj!==null&&m>=obj-8){this.meta=obj;if(!this.hecho){this.hecho=true;golpe();$('#hh').textContent=`Tu Monk arranca solo a las ${D.horario_hora}`;$('#txh').textContent=txt;$('#marca')?.setAttribute('opacity',0);$('.baja',this.el).classList.remove('no')}}
    if(obj===null&&this.suelta){this.hecho=true;R.hora_2027=hm(Math.round(m/15)*15);$('#txh').textContent=`Lo dejamos en las ${R.hora_2027}. Ponlo de horario en la app y arranca solo.`;$('.baja',this.el).classList.remove('no')}},
  tick(dt){
    if(obj!==null&&!this.hecho&&!this.toc&&E[act]===this&&ahora-this.te>4.2)this.fija(Math.min(obj,this.meta+dt*150));
    this.m=this.m||new Muelle(INI,240,26);this.m.a=this.meta;this.v=this.m.paso(dt);
    const t=obj===null?Math.round(this.v/15)*15:this.hecho&&Math.abs(this.v-obj)<3?obj:Math.round(this.v/5)*5;$('#hm').textContent=hm(t);
    const p=this.pose(),ag=$('#ag');ag.style.transform=`translate(${p.x}px,${p.y}px)`;ag.setAttribute('aria-valuetext',hm(t));ag.setAttribute('aria-valuenow',Math.round(t)%1440);
    const o=this.geo(),a0=this.A(INI),a1=this.A(this.v),pt=a=>`${o.cx+Math.cos(a)*o.r} ${o.cy+Math.sin(a)*o.r}`;
    $('#arco')?.setAttribute('d',this.v>INI+1?`M${pt(a0)} A${o.r} ${o.r} 0 ${a1-a0>Math.PI?1:0} 1 ${pt(a1)}`:'');
    this.fv+=((this.hecho&&this.tono()>.9?1:0)-this.fv)*Math.min(1,dt*3)},
  monta(){const ag=$('#ag'),max=obj!==null?obj:INI+720;let on=false;
    const mv=e=>{if(!on)return;const o=this.geo();let m=(Math.atan2(e.clientY-o.cy,e.clientX-o.cx)+Math.PI/2)/(Math.PI*2)*1440;
      while(m<this.meta-720)m+=1440;while(m>this.meta+720)m-=1440;this.fija(cl(m,INI,max))};
    ag.addEventListener('pointerdown',e=>{on=true;this.toc=true;this.suelta=false;try{ag.setPointerCapture(e.pointerId)}catch(x){}HUN.a=.93;e.preventDefault()});
    ag.addEventListener('pointermove',mv);
    const fin=()=>{if(!on)return;on=false;HUN.a=1;this.suelta=true;this.te=ahora;if(obj===null){if(this.meta>INI+4)this.fija(Math.round(this.meta/15)*15)}else this.toc=false};
    ag.addEventListener('pointerup',fin);ag.addEventListener('pointercancel',fin);
    ag.addEventListener('keydown',e=>{const d={ArrowRight:15,ArrowUp:15,ArrowLeft:-15,ArrowDown:-15}[e.key];if(d){e.preventDefault();e.stopPropagation();this.toc=true;this.suelta=true;this.fija(cl(this.meta+d,INI,max))}})}})})();
if(D.horario_hora)E.push(HORA);

/* 6 · la racha: una torre, un Monk por semana. Se puede empujar */
if(D.racha_semanas){const n=D.racha_semanas;
add({id:'racha',
  html:`<div class="t torre" id="torre" role="img" aria-label="${n} Monks apilados, uno por semana"><i class="piso"></i>${Array.from({length:n},()=>'<img src="assets/img/monk-torre.webp" alt="">').join('')}</div>
  <div class="arr"><p class="eye">Tu racha más larga</p><div class="g" id="nr" style="margin-top:12px;font-size:clamp(130px,42vw,190px)">0</div><h2 style="margin-top:8px">${n===1?'semana':'semanas<br>seguidas'}</h2></div>
  <div class="aba"><div style="width:48%"><p class="x">Con 3 días o más cada semana. Al menos ${n*3} días soltando el móvil.</p><div style="margin-top:10px;min-height:24px"><span class="pista no" id="pr">Empújala</span></div></div></div>`,
  geo(){const cols=Math.ceil(n/12),m=Math.min(n,12),w=Math.min(C*.47/cols,H*.78/(.559+(m-1)*.27));return{w,cols,x:W/2+C/2-22-C*.235,y:H-Math.max(30,H*.06)}},
  pose(){const o=this.geo();return{x:o.x,y:o.y-o.w*.3-(Math.min(n,12)-1)*o.w*.27,w:o.w*.8,r:0,o:0}},
  entra(){if(!this.t0){this.t0=ahora;this.L=new Muelle(0,90,5.2)}},
  tick(dt){if(!this.t0)return;const o=this.geo(),im=this.im||(this.im=$$('img',this.el)),le=this.L.paso(dt),T=.36;let c=0;
    im.forEach((e,i)=>{const col=i/12|0,f=i%12,q1=Math.sin(i*12.9)*.042,q2=Math.sin(i*7.7)*1.7,t=RM?9:ahora-this.t0-.15-i*.13,x=o.x+(col-(o.cols-1)/2)*o.w,y0=o.y-o.w*.559-f*o.w*.27,arriba=-o.w*1.2-60;let y;
      if(t<0)y=arriba;else if(t<T)y=mez(arriba,y0,(t/T)**2);else{const b=t-T;y=y0-Math.abs(Math.sin(b*15))*Math.exp(-b*11)*16;c++}
      const k=f/11;e.style.width=o.w+'px';e.style.transform=`translate(${x-o.w/2+q1*o.w+le*k*k*o.w*.9+le*k*o.w*.25}px,${y+Math.abs(le)*k*k*14}px) rotate(${q2+le*k*13}deg)`;e.style.filter=`brightness(${1+Math.sin(i*5.3)*.03}) drop-shadow(0 3px 3px rgba(27,38,55,.3))`;
      if(t>=T&&!e.ya){e.ya=true;if(!RM)this.L.u+=i%2?.5:-.5}});
    $('.piso',this.el).style.cssText=`left:${o.x-o.w*o.cols*.68}px;width:${o.w*o.cols*1.36}px;top:${o.y-34}px;opacity:${c?1:0}`;
    $('#nr').textContent=c;if(c===n)$('#pr').classList.remove('no')},
  monta(){const t=$('#torre');let x0=null;
    t.addEventListener('pointerdown',e=>{x0=e.clientX;if(this.L)this.L.u+=(e.clientX<this.geo().x?1:-1)*1.3});
    t.addEventListener('pointermove',e=>{if(x0===null||!this.L)return;this.L.v=cl((e.clientX-x0)/170,-.75,.75);this.L.u=0});
    ['pointerup','pointercancel','pointerleave'].forEach(n=>t.addEventListener(n,()=>x0=null))}})}
if(RICO)pegatina('casa','quien_lo_usa','¿Quién lo usa en casa?',['Solo yo','Mi pareja y yo','Toda la familia'],1);
if(!D.horario_hora)E.push(HORA);

/* 7 · lo recuperado, con la equivalencia que elija */
if(D.horas_recuperadas){const h=D.horas_recuperadas,EQ=[['Libros',Math.max(1,Math.round(h/8)),'libros de principio a fin'],['Cenas',Math.round(h/2),'cenas largas sin mirar el móvil'],['Paseos',Math.round(h),'paseos de una hora']];
add({id:'recuperadas',tono:()=>1,foto:'hamaca',
  html:`<div class="aba"><p class="eye">Y tú recuperaste</p><h2 style="margin-top:10px">${fmt(h)} horas <span class="mel">de tu vida</span></h2><p class="x" style="margin-top:8px">Horas con el móvil en Monk, sin contar las de dormir. Eso da para…</p>
  <div class="eq" aria-live="polite"><b id="eqn">${EQ[0][1]}</b><span id="eqt">${EQ[0][2]}</span></div><div class="cambio t" role="group" aria-label="Cambia las horas por otra cosa">${EQ.map((e,i)=>`<button type="button" aria-pressed="${!i}">${e[0]}</button>`).join('')}</div></div>`,
  pose(){const f=cubre('hamaca');return{x:f.x(.43),y:f.y(.556),w:f.s*105,r:3,o:0}},
  monta(){this.m=new Muelle(EQ[0][1],120,22);const bs=$$('.cambio button',this.el);
    bs.forEach((b,i)=>b.onclick=()=>{bs.forEach(x=>x.setAttribute('aria-pressed',x===b));this.m.a=EQ[i][1];$('#eqt').textContent=EQ[i][2];R.lo_cambia_por=EQ[i][0];golpe()})},
  tick(dt){$('#eqn').textContent=fmt(this.m.paso(dt))}})}

/* 8 · la tarjeta */
const DATOS=[D.horas_recuperadas&&['Recuperadas',fmt(D.horas_recuperadas)+' h','recuperadas sin pantalla'],
  D.racha_semanas&&['Racha',String(D.racha_semanas),D.racha_semanas===1?'semana con Monk':'semanas seguidas con Monk'],
  D.horas_ano&&['Horas',fmt(D.horas_ano)+' h','con el móvil en Monk'],['Días',fmt(dias),'días con Monk']].filter(Boolean);
const FON=['espiral','mar','plantas'],FNOM=['Tu espiral de días','El mar','Las plantas'],T={d:0,f:0,n:true};
add({id:'tarjeta',
  html:`<div class="t marco" id="marco"><canvas id="cv" width="540" height="960" role="img" aria-label="Tu tarjeta para compartir"></canvas></div>
  <div class="arr cen" style="top:calc(env(safe-area-inset-top) + 20px)"><h2 style="font-size:26px">${D.horas_recuperadas>=24?'Has recuperado <span class="mel">tu vida</span>':'Llévate <span class="mel">tu año</span>'}</h2></div>
  <div class="aba t" id="mandos"><p class="f cen" id="desl" style="margin-bottom:8px">Desliza la tarjeta para cambiar el fondo</p>
  <div class="fila" role="group" aria-label="Qué dato enseñas">${DATOS.map((d,i)=>`<button type="button" data-d="${i}" aria-pressed="${!i}">${d[0]}</button>`).join('')}</div>
  <button class="boton" id="comp" type="button">Compartir</button><div class="par"><button class="sub" id="guar" type="button">Guardar imagen</button><button class="sub" id="nom" type="button">Quitar mi nombre</button></div></div>`,
  geo(){const m=$('#mandos').offsetHeight+Math.max(H*.044,24),y=62,h=Math.min(H-m-y-14,C*1.5),w=h*9/16;return{w,h,y,x:(W-w)/2}},
  pose(){const o=this.geo();return{x:W/2,y:o.y+o.h*.42,w:o.w*.23,r:0,o:0}},
  entra(){cargaTar().then(dibTar)},
  tick(dt){const o=this.geo(),m=$('#marco');this.X=this.X||new Muelle(0,190,19);const x=this.X.paso(dt);
    m.style.width=o.w+'px';m.style.height=o.h+'px';m.style.transform=`translate(${o.x+x}px,${o.y}px) rotate(${x*.05-1.2}deg)`},
  monta(){const m=$('#marco');let x0=null;
    m.addEventListener('pointerdown',e=>{x0=e.clientX});
    m.addEventListener('pointermove',e=>{if(x0===null||!this.X)return;const d=e.clientX-x0;if(Math.abs(d)>6){this.X.v=this.X.a=d*.8;this.X.u=0}});
    const cancela=()=>{x0=null;if(this.X)this.X.a=0};
    const fin=e=>{if(x0===null)return;const d=e.clientX-x0;cancela();
      if(Math.abs(d)>42||Math.abs(d)<6){const k=d>42?-1:1;T.f=(T.f+k+FON.length)%FON.length;dibTar();if(this.X)this.X.v=k*70;$('#desl').textContent='Fondo: '+FNOM[T.f]}};
    m.addEventListener('pointerup',fin);m.addEventListener('pointercancel',cancela);m.addEventListener('pointerleave',cancela);
    const ds=$$('[data-d]',this.el);ds.forEach(b=>b.onclick=()=>{ds.forEach(x=>x.setAttribute('aria-pressed',x===b));T.d=+b.dataset.d;R.dato_tarjeta=DATOS[T.d][0];dibTar();if(this.X)this.X.v=9});
    $('#nom').onclick=e=>{T.n=!T.n;e.currentTarget.textContent=T.n?'Quitar mi nombre':'Poner mi nombre';dibTar()};
    $('#comp').onclick=()=>comparte(true);$('#guar').onclick=()=>comparte(false)}});
let IT=null;
const cargaTar=()=>IT||(IT=new Promise((ok,ko)=>{const s=document.createElement('script');s.src='assets/tarjeta-img.js';s.onerror=ko;
  s.onload=async()=>{const o={};await Promise.all(Object.entries(TARJETA_IMG).map(async([k,u])=>{const i=new Image();i.src=u;await i.decode();o[k]=i}));
    await Promise.all(['800 40px Creato','700 40px Creato','400 40px Creato'].map(f=>document.fonts.load(f)));T.im=o;ok()};document.head.appendChild(s)}));
function tarjeta(c,k){const I=T.im,w=1080,h=1920,f=FON[T.f],esp=v=>{try{c.letterSpacing=v+'px'}catch(e){}};c.save();c.scale(k,k);
  if(f==='espiral'){const r=c.createRadialGradient(540,760,60,540,900,1250);r.addColorStop(0,'#33455d');r.addColorStop(.5,'#1f2b3b');r.addColorStop(1,'#141c26');c.fillStyle=r;c.fillRect(0,0,w,h);
    espiral(c,540,800,178,452,1,{e:2.7});const m=I['monk-real-frente'],s=246;c.drawImage(m,540-s/2,800-s/2,s,s*m.height/m.width)}
  else{const m=I[f],s=Math.max(w/m.width,h/m.height),sube=f==='plantas'?h*.115:0;c.fillStyle='#0f1620';c.fillRect(0,0,w,h);c.drawImage(m,(w-m.width*s)/2,(h-m.height*s)/2-sube,m.width*s,m.height*s);
    const r=c.createLinearGradient(0,0,0,h);(f==='plantas'?[[0,.45],[.25,0],[.55,.08],[.8,.86],[.88,1],[1,1]]:[[0,.5],[.3,0],[.52,.05],[.86,.8],[1,.88]]).forEach(([a,o])=>r.addColorStop(a,`rgba(15,22,32,${o})`));c.fillStyle=r;c.fillRect(0,0,w,h)}
  const L=I['logo-w'];c.drawImage(L,84,150,210,210*L.height/L.width);
  c.fillStyle='#fff';c.textBaseline='alphabetic';c.font='700 36px Creato';c.textAlign='right';esp(4);c.fillText((T.n?D.nombre.toUpperCase()+' · ':'')+'2026',996,208);
  const[id,n,t]=DATOS[T.d];c.textAlign='left';let z=340;esp(-12);do{c.font=`800 ${z}px Creato`;z-=10}while(c.measureText(n).width>910&&z>120);c.fillText(n,72,1560);
  esp(-1);c.font='700 60px Creato';c.fillText(t,84,1652);
  const seg=id==='Días'?DATOS.find(d=>d[0]!=='Días'):DATOS.find(d=>d[0]==='Días');
  if(seg){c.font='400 40px Creato';c.globalAlpha=.85;c.fillText(`${seg[1]} ${seg[2]}`,84,1722);c.globalAlpha=1}
  c.font='700 36px Creato';c.textAlign='right';c.fillText('monktag.com',996,1722);
  esp(0);c.restore()}
function dibTar(){if(!T.im)return;tarjeta($('#cv').getContext('2d'),.5)}
async function comparte(menu){await cargaTar();const c=document.createElement('canvas');c.width=1080;c.height=1920;tarjeta(c.getContext('2d'),1);
  const b=await new Promise(r=>c.toBlob(r,'image/png')),f=new File([b],'mi-2026-con-monk.png',{type:'image/png'});
  EV('compartir_pulsado',{metodo:menu?'menu_del_movil':'guardar_imagen',dato:DATOS[T.d]?.[0]||'',con_nombre:!!T.n});
  if(menu&&navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],text:D.compartir?.texto||'Mi 2026 con Monk',url:D.compartir?.url||'https://monktag.com'});EV('compartido',{metodo:'menu_del_movil'})}catch(e){EV('compartir_cancelado',{metodo:'menu_del_movil',motivo:e&&e.name||''})}return}
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  EV('imagen_descargada',{dato:DATOS[T.d]?.[0]||''});
  $('#desl').textContent='Imagen guardada. Súbela a tu historia o mándala por WhatsApp.'}

/* 9 · las tres últimas preguntas, en un mazo que se tira */
add({id:'mazo',opcional:true,
  html:`<div class="mazo t" style="top:16%;bottom:12%">
  <div class="peg" data-p="seguimiento_ia"><h2>Un seguimiento que te ayuda mes a mes</h2><p>Lo estamos preparando, con IA. ¿Lo probarías?</p><div class="ops"><button type="button">Sí, y lo pagaría</button><button type="button">Lo probaría gratis</button><button type="button">No me hace falta</button></div></div>
  <div class="peg" data-p="que_le_falta"><h2>¿Qué le falta a Monk?</h2><div class="ops"><button type="button">Monk para el ordenador</button><button type="button">Ver mi progreso</button><button type="button">Usar más de un Monk</button><button type="button">Cuenta familiar</button><button type="button">Nada</button></div></div>
  <div class="peg" data-p="nps" style="padding-top:28px"><h2>¿Cuánto recomendarías Monk?</h2><div class="nps" id="nps" role="slider" tabindex="0" aria-label="Del 0 al 10" aria-valuemin="0" aria-valuemax="10" aria-valuenow="5"><output id="npo"></output><img src="assets/img/monk-real-frente.webp" alt=""></div><div class="ext"><span>0, nada</span><span>10, seguro que sí</span></div></div></div>
  <div class="aba cen"><button class="sub t" id="salta" type="button" style="margin:0 auto">Esta no</button><span id="fin" class="pista baja no" style="position:absolute;left:0;right:0;bottom:22vh;justify-content:center">Gracias. Queda poco ${BAJA}</span></div>`,
  pose(){if(this.fin)return{x:W/2,y:H*.42,w:150,r:0,o:1};const p=$('.peg.top',this.el),m=$('.mazo',this.el);if(!p||p.dataset.p==='nps')return{x:W/2,y:H*.5,w:60,r:0,o:0};
    const w=Math.min(118,H*.16);return{x:W/2,y:m.offsetTop+(m.offsetHeight-p.offsetHeight)/2-w*.2,w,r:-7,o:1}},
  orden(){const p=$$('.peg:not(.fuera)',this.el).reverse();
    p.forEach((e,i)=>{e.style.setProperty('--i',i);e.classList.toggle('top',!i);e.style.zIndex=9-i;e.inert=!!i});
    if(!p.length){this.fin=true;$('#salta').style.visibility='hidden';$('#fin').classList.remove('no')}},
  tira(){const p=$('.peg.top',this.el);if(!p)return;p.classList.add('fuera');p.classList.remove('top');p.inert=true;golpe();this.orden()},
  monta(){this.orden();
    $$('.ops button',this.el).forEach(b=>b.onclick=()=>this.sello(b,()=>{b.setAttribute('aria-pressed','true');R[b.closest('.peg').dataset.p]=b.textContent;setTimeout(()=>this.tira(),420)}));
    $('#salta').onclick=()=>this.tira();
    const n=$('#nps'),im=$('img',n),o=$('#npo');let on=false,v=5;
    const pon=k=>{v=cl(k,0,10);const w=46+v*2.4;im.style.left=o.style.left=v*10+'%';im.style.width=w+'px';im.style.marginLeft=-w/2+'px';im.style.top=38-w/2+'px';o.textContent=Math.round(v);n.setAttribute('aria-valuenow',Math.round(v))};
    const mv=e=>{if(!on)return;n.classList.remove('suelto');const b=n.getBoundingClientRect();pon((e.clientX-b.left)/b.width*10)};
    const fin=()=>{on=false;pon(Math.round(v));R.nps=Math.round(v);setTimeout(()=>{if(!on&&n.closest('.top'))this.tira()},650)};
    n.addEventListener('pointerdown',e=>{on=true;try{n.setPointerCapture(e.pointerId)}catch(x){}mv(e)});n.addEventListener('pointermove',mv);
    n.addEventListener('pointerup',()=>on&&fin());n.addEventListener('pointercancel',()=>on=false);
    n.addEventListener('keydown',e=>{n.classList.remove('suelto');if(e.key==='ArrowRight')pon(Math.round(v)+1);else if(e.key==='ArrowLeft')pon(Math.round(v)-1);else if(e.key==='Enter')fin()});
    pon(5);o.textContent='';n.classList.add('suelto')}});
{const e=E[E.length-1];sella(e,e.pose.bind(e))}

/* 10 · enero: el horario se completa con el dedo */
{const dd=D.horario_dias||'',no=DK.filter(k=>!dd.includes(k)),con=!!D.horario_hora;
add({id:'plan',
  html:`<div class="arr"><p class="eye">Tu plan para enero</p><h2 style="margin-top:10px" id="pt"></h2></div>
  <div class="t" style="top:29%"><div class="dias" role="group" aria-label="Días con horario">${DK.map(k=>`<button type="button" data-k="${k}" aria-label="${cap(DN[k])}" aria-pressed="${con&&dd.includes(k)}" class="${con&&!dd.includes(k)?'falta':''}">${k}</button>`).join('')}</div><p class="x" id="pd" style="margin-top:14px;min-height:44px"></p></div>
  <div class="aba"><div class="dos">${D.pct_manual>=50?'<p><b>Deja de ponerlo a mano</b>Si el horario lo cubre todo, no tienes que acordarte.</p>':''}<p><b>Saca el Monk de la habitación</b>Que esté en la entrada. Si hay que ir a por él, no vas.</p></div></div>`,
  pose(){return{x:W/2,y:H*.575,w:Math.min(128,H*.17),r:-7,o:1}},
  texto(){const on=$$('.dias [aria-pressed=true]',this.el).length;this.lleno=on/7;const h=D.horario_hora||R.hora_2027||'';
    $('#pt').textContent=con?(no.length?`Extiende tu horario al ${lista(no.map(k=>DN[k]))}`:'Mantén tu horario'):h?`Que arranque solo a las ${h}`:'Pon un horario en la app';
    $('#pd').textContent=on===7?`La semana entera${h?', a las '+h:''}. Cámbialo en la app y ya está.`:con?`Misma franja, a las ${h}. Tócalos y mira cómo queda.`:'Toca los días en que quieres soltarlo.'},
  entra(){this.texto()},
  monta(){$$('.dias button',this.el).forEach(b=>b.onclick=()=>{b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');b.classList.remove('falta');
    R.dias_2027=$$('.dias [aria-pressed=true]',this.el).map(x=>x.dataset.k).join('');golpe();this.texto()})}})}

/* 11 · suéltalo */
add({id:'adios',tono:()=>1,
  html:`<div class="cen" style="top:60%"><h2 class="h1">Ya está. <span class="mel">Suéltalo.</span></h2><p class="x" id="tt" style="margin-top:16px"></p></div>`,
  pose(){return{x:W/2,y:H*.36,w:Math.min(W*.42,H*.26),r:0,o:1}},
  entra(){const s=Math.round(performance.now()/1000),m=s/60|0;
    $('#tt').textContent=`Has estado aquí ${m?m+' min '+(s%60)+' s':s+' segundos'}. Ahora acerca el móvil a tu Monk de verdad.`;
    this.a=setTimeout(()=>$('#apagon').classList.add('on'),6500)},
  sale(){clearTimeout(this.a);$('#apagon').classList.remove('on')}});

/* ---------- montaje ---------- */
if(Q.has('limpio'))document.documentElement.classList.add('limpio');
$('#escenas').innerHTML=E.map(e=>`<section class="esc" id="${e.id}">${e.html}</section>`).join('');
$('#pasos').innerHTML=E.map(()=>'<i></i>').join('');$('#riel').innerHTML=E.map(()=>'<i></i>').join('');
const VELO={hamaca:'linear-gradient(180deg,rgba(15,23,34,.42),rgba(15,23,34,0) 24%,rgba(15,23,34,.12) 40%,rgba(15,23,34,.9) 72%,rgba(15,23,34,.96))',mesita:'linear-gradient(180deg,rgba(15,20,28,.5),rgba(15,20,28,.2) 22%,rgba(14,19,27,.97) 42%,rgba(14,19,27,1))'};
$('#fotos').innerHTML=E.filter(e=>e.foto).map(e=>`<img id="f-${e.foto}" src="assets/img/${e.foto}.webp" alt=""><i id="v-${e.foto}" style="background:${VELO[e.foto]}"></i>`).join('');
function cubre(n){const i=$('#f-'+n),iw=i?.naturalWidth||900,ih=i?.naturalHeight||1199,h=Math.max(H,innerHeight),s=Math.max(W/iw,h/ih);return{s,x:u=>(W-iw*s)/2+u*iw*s,y:v=>(h-ih*s)/2+v*ih*s}}

/* ---------- el dedo sobre el Monk ---------- */
const mk=$('#monk'),mw=$('#monkw'),ondas=$('#ondas'),anillo=$('.q',ondas),som=$('#sombra'),HUN=new Muelle(1,420,21);
const vibra=()=>{try{navigator.vibrate&&navigator.vibrate(9)}catch(e){}};
function golpe(){HUN.u-=2.6;vibra()}
let apoyado=false,y0=0;
const levanta=()=>{if(!apoyado)return;apoyado=false;HUN.a=1;ondas.classList.remove('toca');const c=E[act];if(c&&c.mant&&!c.hecho&&c.q>.12)c.sigue=true};
mk.addEventListener('contextmenu',e=>e.preventDefault());
mk.addEventListener('pointerdown',e=>{apoyado=true;y0=e.clientY;HUN.a=.9;ondas.classList.add('toca');vibra()});
addEventListener('pointermove',e=>{if(apoyado&&e.pointerType!=='mouse'&&Math.abs(e.clientY-y0)>14)levanta()},{passive:true});
['pointerup','pointercancel','blur'].forEach(n=>addEventListener(n,levanta));
mk.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();e.stopPropagation();const c=E[act];HUN.a=.9;setTimeout(()=>HUN.a=1,160);if(c&&c.mant)c.sigue=true}});
function completa(c){c.q=1;c.hecho=true;c.listo&&c.listo();EV('gesto_completado',{pantalla:c.id})}

E.forEach(e=>e.el=document.getElementById(e.id));medir();E.forEach(e=>e.monta&&e.monta());
let anc=W;addEventListener('resize',()=>{const h=H;medir();if(W!==anc||Math.abs(h-H)>90){anc=W;MON.quieto=0;E.forEach(e=>{if(e.dibuja&&e.vista)e.id==='semana'?e.entra():e.dibuja()});if(act>=0)scrollTo(0,act*PH)}});

/* ---------- bucle ---------- */
const LLE=new Muelle(0,110,17),NOC=new Muelle(0,95,19.5),mund=$('#noche'),tema=$('meta[name=theme-color]'),riel=$('#riel'),puntos=$$('#riel i');
let ta=performance.now(),eraNoche=null;
function cambia(k){const a=E[act];if(a){a.el.classList.remove('viva','on');a.sale()}
  for(let i=0;i<k;i++)if(E[i].mant&&!E[i].hecho)completa(E[i]);
  const sa=act>=0?Math.round(ahora-E[act].ent):0;act=k;const c=E[k];c.vista++;EV('pantalla',{indice:k,pantalla:c.id,primera_vez:c.vista===1,segundos_anterior:sa,n_pantallas:E.length});c.ent=ahora;c.el.classList.add('viva','on');c.entra();puntos.forEach((e,i)=>e.classList.toggle('v',i===k));
  mk.setAttribute('aria-label',c.mant&&!c.hecho?'Tu Monk. Mantén pulsado.':'Tu Monk')}
function cuadro(tn){
  const dt=Math.min(.05,Math.max(0,(tn-ta)/1000));ta=tn;ahora+=dt;
  const s=cl(scrollY/PH,0,E.length-1),k=Math.round(s);if(k!==act)cambia(k);
  const c=E[act];
  /* mantener: si sueltas a medias se completa solo; si no tocas, también (menos en la portada) */
  if(c.mant&&!c.hecho){const espera=!c.solo&&ahora-c.ent>4.5;
    if(apoyado||c.sigue||espera)c.q=RM?1:cl(c.q+dt/c.mant*(c.sigue&&!apoyado?1.6:1));else c.q=Math.max(0,c.q-dt*1.5);
    if(c.q>=1){completa(c);HUN.a=1;golpe()}}
  const pl=c.lleno!==undefined;LLE.a=pl?c.lleno:0;const lq=pl?LLE.paso(dt):c.q;if(!pl)LLE.v=0;
  ondas.classList.toggle('on',(pl||!!c.mant&&!c.hecho)&&Math.abs(s-act)<.2);ondas.classList.toggle('fijo',pl);anillo.style.strokeDashoffset=1-lq;anillo.style.opacity=lq>.01?1:0;
  /* escenas */
  g.setTransform(DPR,0,0,DPR,0,0);g.clearRect(0,0,W,H);
  E.forEach((e,i)=>{const d=i-s,ad=Math.abs(d);
    if(ad>.56){if(e.vis){e.vis=false;e.el.style.visibility='hidden'}}
    else{e.vis=true;const o=RM?+(ad<.5):cl(1-(ad-.06)/.4),dy=RM?0:d*H*.42;
      e.el.style.visibility=o>0?'visible':'hidden';e.el.style.opacity=o;e.el.style.transform=`translateY(${dy}px)`;e.el.classList.toggle('n',e.tono()>.5);
      e.tick(dt);if(o>0)e.pinta(g,o,dy)}
    if(e.foto){const o=cl(1-(ad-.05)/.42)*(e.fv??1),im=$('#f-'+e.foto);im.style.opacity=o;$('#v-'+e.foto).style.opacity=o;if(o)im.style.transform=`scale(${(e.foto==='hamaca'?1.2:1.35)+(RM?0:ad*.12)})`}});
  /* el viaje del Monk */
  const i0=Math.floor(s),i1=Math.min(E.length-1,i0+1),f=suave(s-i0),A=E[i0].pose(),B=E[i1].pose(),P={};for(const q in A)P[q]=mez(A[q],B[q],f);
  const salto=RM?0:Math.sin(Math.PI*f);P.o=Math.max(P.o,salto);const h=HUN.paso(dt),px=P.x,py=P.y+(RM||c.id==='hora'?0:Math.sin(ahora*1.15)*2.2*(P.w/150)),w=P.w*(1+salto*.05);
  mw.style.transform=`translate(${px-w/2}px,${py-w/2}px) scale(${w/200})`;mk.style.transform=`rotate(${P.r+salto*9}deg) scale(${h})`;
  mw.style.zIndex=c.opcional||c.id==='hora'?5:3;mw.style.opacity=P.o;mw.style.visibility=P.o<.02?'hidden':'visible';mw.style.color=c.tono()>.5?'#fff':'#2d3c52';
  som.style.transform=`translateY(${(1-h)*-90}px) scale(${1-(1-h)*1.4})`;som.style.opacity=.55+(1-h)*3;mk.style.pointerEvents=P.o<.5||c.id==='hora'?'none':'auto';
  /* la noche sale del Monk */
  NOC.a=c.tono();const nn=cl(NOC.paso(dt),0,1.05),max=Math.hypot(Math.max(px,W-px),Math.max(py,innerHeight-py))+80;
  mund.style.clipPath=`circle(${(nn<=.004?0:nn*max).toFixed(1)}px at ${px.toFixed(1)}px ${py.toFixed(1)}px)`;
  const nt=nn>.5;if(nt!==eraNoche){eraNoche=nt;riel.classList.toggle('n',nt);tema.content=nt?'#1f2b3b':'#A9C4D5'}
  requestAnimationFrame(cuadro)}
if('scrollRestoration' in history)history.scrollRestoration='manual';
const ir=id=>scrollTo({top:E.findIndex(e=>e.id===id)*PH,behavior:'instant'});
window.__J={E,R,T,ir,ids:E.map(e=>e.id),act:()=>E[act]};
EV('abierto',{n_pantallas:E.length,pantallas:E.map(e=>e.id).join(','),con_horas:!!D.horas_ano});
addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('[role=slider],button,input,[role=button]'))return;
  const d={ArrowDown:1,PageDown:1,' ':1,ArrowUp:-1,PageUp:-1}[e.key];if(d){e.preventDefault();scrollTo({top:cl(act+d,0,E.length-1)*PH,behavior:RM?'instant':'smooth'})}});
if(Q.get('e'))requestAnimationFrame(()=>ir(Q.get('e')));else scrollTo(0,0);
document.fonts.ready.then(medir);requestAnimationFrame(cuadro);
})();
