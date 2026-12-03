/* Bounix promo engine: a paused GSAP timeline that the renderer seeks frame by frame. */
gsap.ticker.lagSmoothing(0);
const TL = gsap.timeline({paused:true, defaults:{ease:'expo.out'}});
const CUES = [];               // sound cues: {t,type}
const FRAME_FNS = [];          // per-frame procedural updates
window.TL = TL; window.CUES = CUES;
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const stage = () => $('#stage');
function cue(t, type){ CUES.push({t:+t.toFixed(3), type}); }
function onFrame(fn){ FRAME_FNS.push(fn); }
function add(html, parent){ const d=document.createElement('div'); d.innerHTML=html.trim(); const n=d.firstElementChild; (parent||stage()).appendChild(n); return n; }

/* deterministic pseudo random */
function rnd(i){ const x=Math.sin(i*12.9898+78.233)*43758.5453; return x-Math.floor(x); }

/* ---------- base layers shared by every video ---------- */
function baseLayers(opts={}){
  const st = stage();
  st.insertAdjacentHTML('afterbegin', `
    <div class="glow" id="glowA" style="left:-300px;top:-500px"></div>
    <div class="glow" id="glowB" style="left:200px;top:900px;opacity:.6"></div>
    <div class="bg-lines"><i></i><i></i><i></i><i></i></div>`);
  st.insertAdjacentHTML('beforeend', `
    <div class="vignette"></div><div class="grain" id="grain"></div>
    <div class="flash" id="flash"></div>
    <div class="wipe" id="wipe"><i></i><i></i></div>`);
  onFrame(t=>{
    const g=$('#grain'); const f=Math.floor(t*24);
    g.style.transform=`translate(${(rnd(f)*160-80)|0}px,${(rnd(f+7)*160-80)|0}px)`;
    $('#glowA').style.transform=`translate(${Math.sin(t*.35)*160}px,${Math.cos(t*.27)*120}px)`;
    $('#glowB').style.transform=`translate(${Math.cos(t*.3)*-180}px,${Math.sin(t*.22)*140}px)`;
  });
  if(opts.chrome!==false){
    add(`<div class="top"><div class="brand"><img src="logo_t.png">Bounix Films</div><div class="pill ${opts.pillClass||''}" id="pill">${opts.pill||''}</div></div>`);
    add(`<div class="foot"><span>${opts.footL||'Bounix Films · Estudio creativo'}</span><span>${opts.footR||'bounixfilms.com'}</span></div>`);
    TL.from('.top',{opacity:0,y:-30,duration:1},0.1).from('.foot',{opacity:0,y:30,duration:1},0.2);
  }
}

/* ---------- motion helpers (site vocabulary: expo.out line reveals) ---------- */
function L(text){ return `<span class="line"><span>${text}</span></span>`; }
function revealLines(scope, t, stagger=.09, dur=1.1){ TL.from($$(`${scope} .line>span`),{yPercent:115,duration:dur,stagger},t); }
function hideLines(scope, t, dur=.55){ TL.to($$(`${scope} .line>span`),{yPercent:-115,duration:dur,ease:'expo.in',stagger:.04},t); }
function fadeUp(sel, t, d=1, y=50){ TL.from(sel,{opacity:0,y,duration:d},t); }
function fadeOut(sel, t, d=.5){ TL.to(sel,{opacity:0,duration:d,ease:'power2.in'},t); }
function show(sel,t){ TL.set(sel,{autoAlpha:1},t); }
function hide(sel,t){ TL.set(sel,{autoAlpha:0},t); }
function flash(t, peak=.85){ TL.fromTo('#flash',{opacity:peak},{opacity:0,duration:.35,ease:'power2.out',immediateRender:false},t); cue(t,'hit'); }
/* the site's page transition: red layer then dark layer slide up, then away */
function wipe(t, mid){
  const [a,b]=$$('#wipe i');
  TL.fromTo(a,{yPercent:100},{yPercent:0,duration:.45,ease:'expo.inOut',immediateRender:false},t)
    .fromTo(b,{yPercent:100},{yPercent:0,duration:.45,ease:'expo.inOut',immediateRender:false},t+.1)
    .to(a,{yPercent:-100,duration:.5,ease:'expo.inOut'},t+.6)
    .to(b,{yPercent:-100,duration:.5,ease:'expo.inOut'},t+.65);
  if(mid) mid(t+.55);
  cue(t,'whoosh');
}
function typeInto(node, text, t, dur){
  const o={n:0};
  TL.to(o,{n:text.length,duration:dur,ease:'none',onUpdate:()=>{node.textContent=text.slice(0,Math.round(o.n));}},t);
  TL.set(o,{n:0},0); node.textContent='';
  for(let i=0;i<Math.min(text.length,40);i+=3) cue(t+dur*i/text.length,'tick');
}
function countTo(node, to, t, dur, fmt=v=>Math.round(v)){
  const o={v:0}; node.textContent=fmt(0);
  TL.to(o,{v:to,duration:dur,ease:'expo.out',onUpdate:()=>node.textContent=fmt(o.v)},t);
}
/* mouse cursor with click ripple */
function cursorSVG(){ return `<svg class="cursor" viewBox="0 0 24 24"><path d="M4 2l16 9-7 2-3 7z" fill="#fff" stroke="#000" stroke-width="1.2" stroke-linejoin="round"/></svg>`; }
function clickAt(cursor, ripple, x, y, t, travel=.7){
  TL.to(cursor,{left:x,top:y,duration:travel,ease:'power3.inOut'},t);
  TL.fromTo(cursor,{scale:1},{scale:.82,duration:.08,yoyo:true,repeat:1,ease:'none',transformOrigin:'0 0',immediateRender:false},t+travel);
  TL.set(ripple,{left:x+6,top:y+6},t+travel);
  TL.fromTo(ripple,{scale:.3,opacity:1},{scale:3.2,opacity:0,duration:.6,ease:'power2.out',immediateRender:false},t+travel);
  cue(t+travel,'click');
}

/* ---------- the stylised "client footage" ---------- */
function personSVG(id){
  return `<svg viewBox="0 0 400 420">
  <defs>
   <linearGradient id="sk${id}" x1="0" x2="1"><stop offset="0" stop-color="#5a5560"/><stop offset=".55" stop-color="#2a2830"/><stop offset="1" stop-color="#17161b"/></linearGradient>
   <linearGradient id="sh${id}" x1="0" x2="1"><stop offset="0" stop-color="#3c3a44"/><stop offset=".6" stop-color="#1d1c22"/><stop offset="1" stop-color="#121116"/></linearGradient>
  </defs>
  <g class="body"><path d="M18 420 C22 330 80 292 150 282 L250 282 C320 292 378 330 382 420 Z" fill="url(#sh${id})"/>
   <path d="M168 250 L232 250 L238 296 C220 312 180 312 162 296 Z" fill="url(#sk${id})"/></g>
  <g class="head"><ellipse cx="200" cy="168" rx="78" ry="96" fill="url(#sk${id})"/>
   <path d="M120 150 C118 80 170 58 206 60 C258 62 288 100 280 156 C272 120 240 104 200 106 C160 108 134 124 120 150Z" fill="#141317"/></g>
  </svg>`;
}
let CLIPN=0;
function makeClip(parent, {x,y,w,h,r=44,label='IMG_4821.MOV',style='raw',rec=true}={}){
  const id=++CLIPN;
  const c=add(`<div class="clip" data-st="${style}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:${r}px">
    <div class="room"></div>
    ${[0,1,2,3,4,5].map(i=>`<div class="bokeh" style="left:${(rnd(i+id)*90)|0}%;top:${(rnd(i*3+id)*55)|0}%;width:${60+rnd(i*5)*120|0}px;height:${60+rnd(i*5)*120|0}px;background:${['#ffb070','#7aa0ff','#ff5a6a','#ffd59a','#9fe0ff','#ff8a5a'][i]}"></div>`).join('')}
    <div class="who">${personSVG(id)}<div class="ghost r">${personSVG(id+'r')}</div><div class="ghost c">${personSVG(id+'c')}</div></div>
    <div class="grade"></div>
    <div class="bars t"></div><div class="bars b"></div>
    <div class="cap"></div>
    <div class="lbl">${label}</div>${rec?'<div class="rec">REC</div>':''}
  </div>`, parent);
  onFrame(t=>{ // gentle talking motion
    const who=c.querySelector('.who'); const k=c.dataset.st;
    const zoom = k==='pop' ? 1+.05*Math.max(0,Math.sin(t*3.6)) : (k==='luxe'?1.02+(t%10)*.006:1);
    const shake = k==='street' ? (rnd(Math.floor(t*24))-.5)*10 : 0;
    who.style.transform=`translateX(calc(-50% + ${Math.sin(t*1.3)*6+shake}px)) rotate(${Math.sin(t*1.1)*1.2}deg) scale(${zoom})`;
    const head=who.querySelector('.head'); head.style.transform=`translateY(${Math.sin(t*5.2)*2.5}px) rotate(${Math.sin(t*2.1)*2}deg)`; head.style.transformOrigin='200px 250px';
  });
  return c;
}
function setStyle(clip, style, t){ TL.set(clip,{attr:{'data-st':style}},t); }
/* caption: words appear one by one, current word highlighted */
function captions(clip, words, t0, wps=3, cls=''){
  const cap=clip.querySelector('.cap');
  const box=document.createElement('div'); box.className='capline '+cls; cap.appendChild(box);
  const spans=words.map(w=>{const s=document.createElement('span'); s.className='w'; s.textContent=w; box.appendChild(s); box.appendChild(document.createTextNode(' ')); return s;});
  spans.forEach((s,i)=>{
    const t=t0+i/wps;
    TL.fromTo(s,{opacity:0,scale:.6,y:20},{opacity:1,scale:1,y:0,duration:.35,ease:'back.out(2.5)',immediateRender:true},t);
    TL.set(s,{className:'w on'},t); TL.set(s,{className:'w'},t+1/wps);
  });
  return box;
}
window.makeClip=makeClip;

/* ---------- renderer hook ---------- */
window.DURATION = 30;
window.seek = function(t){ TL.seek(t,false); FRAME_FNS.forEach(f=>f(t)); };
window.ready = async function(){ await document.fonts.ready; await Promise.all([...document.images].map(i=>i.decode().catch(()=>{}))); return true; };
