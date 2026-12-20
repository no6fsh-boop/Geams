(function(){
"use strict";
const D = window.DATA;
const $app = document.getElementById('app');
const $top = document.getElementById('top');

// ---------- الحالة ----------
const S = { teams:[{name:'الفريق الأول',score:0},{name:'الفريق الثاني',score:0}], stack:[], turn:-1, hideTop:false };
try { const s = JSON.parse(localStorage.getItem('jamaa_teams')); if (s && s.length===2) S.teams = s; } catch(e){}
function save(){ try{ localStorage.setItem('jamaa_teams', JSON.stringify(S.teams)); }catch(e){} }

// ---------- أدوات ----------
const shuffle = a => { a=a.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; };
const pick = a => a[Math.floor(Math.random()*a.length)];
const esc = s => String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function addScore(t, n){ S.teams[t].score = Math.max(0, S.teams[t].score + n); save(); top(); }

let actx=null;
function beep(f=880, d=0.15, type='sine', vol=0.25){
  try{ actx = actx || new (window.AudioContext||window.webkitAudioContext)();
    const o=actx.createOscillator(), g=actx.createGain(); o.type=type; o.frequency.value=f;
    g.gain.setValueAtTime(vol, actx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime+d);
    o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime+d);
  }catch(e){}
}
const good = ()=>{ beep(660,.12); setTimeout(()=>beep(990,.18),110); };
const bad = ()=> beep(180,.35,'sawtooth',.2);
const endBuzz = ()=>{ beep(300,.25,'square',.2); setTimeout(()=>beep(220,.5,'square',.2),250); };

let timerId=null;
function stopTimer(){ if(timerId){ clearInterval(timerId); timerId=null; } }
function startTimer(sec, el, onEnd){
  stopTimer(); let left=sec; const draw=()=>{ if(!el.isConnected){stopTimer();return;} el.textContent=left; el.classList.toggle('low', left<=5); };
  draw();
  timerId=setInterval(()=>{ left--; if(left<=5 && left>0) beep(1000,.08); draw();
    if(left<=0){ stopTimer(); endBuzz(); onEnd&&onEnd(); } },1000);
}

// ---------- التنقل ----------
function go(fn){ stopTimer(); S.stack.push(fn); fn(); }
function replace(fn){ stopTimer(); S.stack.pop(); S.stack.push(fn); fn(); }
function home(){ stopTimer(); S.stack=[homeScreen]; homeScreen(); }
window.appBack = function(){
  stopTimer();
  if(S.stack.length>1){ S.stack.pop(); S.stack[S.stack.length-1](); return true; }
  return false;
};

function top(){
  if(S.hideTop){ $top.innerHTML = `<button class="home" data-a="home">🏠</button><div class="team" style="background:var(--card)">🤫 شاشة سرّية</div>`; }
  else $top.innerHTML = `<button class="home" data-a="home">🏠</button>`+
    S.teams.map((t,i)=>`<div class="team ${i?'tB':'tA'} ${S.turn===i?'turn':''}"><span>${esc(t.name)}</span><span class="sc">${t.score}</span></div>`).join('');
  $top.querySelector('[data-a=home]').onclick = home;
}
function view(html, opts={}){
  S.turn = opts.turn===undefined ? -1 : opts.turn; S.hideTop = !!opts.secret;
  top(); $app.innerHTML = html; $app.scrollTop=0;
}
// ربط الأزرار
function on(sel, fn){ $app.querySelectorAll(sel).forEach(el=>el.addEventListener('click', e=>fn(el,e))); }

// ---------- الرئيسية ----------
function homeScreen(){
  view(`
    <h1>جمعتنا 🎉</h1>
    <div class="sub">ألعاب جماعية للأهل والربع — فريقين على شاشة وحدة</div>
    <div class="grid g4 homegrid">
      <button class="gamecard c1" data-g="quiz"><div class="ic">❓</div><div class="tx"><b>سؤال وجواب</b><span>اختاروا 6 فئات، 36 سؤال</span></div></button>
      <button class="gamecard c2" data-g="out"><div class="ic">🕵️</div><div class="tx"><b>برا السالفة</b><span>مين اللي ما يدري؟</span></div></button>
      <button class="gamecard c3" data-g="act"><div class="ic">🎭</div><div class="tx"><b>تمثيل وتحديات</b><span>بدون كلام وحركة</span></div></button>
      <button class="gamecard c4" data-g="tab"><div class="ic">🚫</div><div class="tx"><b>ممنوع تقول</b><span>اشرح بدون الكلمات الممنوعة</span></div></button>
      <button class="gamecard c5" data-g="zoom"><div class="ic">🔍</div><div class="tx"><b>زووم</b><span>صورة مقرّبة تبعد شوي شوي</span></div></button>
      <button class="gamecard c6" data-g="place"><div class="ic">📍</div><div class="tx"><b>وين هذا المكان؟</b><span>معالم من السعودية والعالم</span></div></button>
      <button class="gamecard c7" data-g="rebus"><div class="ic">🧩</div><div class="tx"><b>تحدي الصور</b><span>ركّبوا الكلمة من الصور والحروف</span></div></button>
      <button class="gamecard c8" data-g="links"><div class="ic">🔗</div><div class="tx"><b>وش الرابط؟</b><span>4 كلمات، وش يجمعها؟</span></div></button>
      <button class="gamecard c9" data-g="prov"><div class="ic">📜</div><div class="tx"><b>كمّل المثل</b><span>أمثال وأبيات شعر</span></div></button>
      <button class="gamecard c10" data-g="letters"><div class="ic">📝</div><div class="tx"><b>لعبة الحروف</b><span>سؤال ومعه أول حرف من الجواب</span></div></button>
      <button class="gamecard c11" data-g="career"><div class="ic">⚽</div><div class="tx"><b>مسيرة لاعب</b><span>الأندية تنكشف وحدة وحدة</span></div></button>
      <button class="gamecard c12" data-g="buzz"><div class="ic">🔔</div><div class="tx"><b>الجرس</b><span>أسرع فريق يضغط يجاوب</span></div></button>
    </div>
    <div class="row">
      <button class="btn ghost" data-a="names">✏️ أسماء الفرق</button>
      <button class="btn ghost" data-a="reset">🔄 تصفير النقاط</button>
    </div>`);
  on('[data-g=quiz]',()=>go(quizSetup));
  on('[data-g=out]',()=>go(outSetup));
  on('[data-g=act]',()=>go(actMenu));
  on('[data-g=tab]',()=>go(()=>turnIntro('taboo')));
  on('[data-g=zoom]',()=>go(()=>picLoad('zoom')));
  on('[data-g=place]',()=>go(()=>picLoad('places')));
  on('[data-g=rebus]',()=>go(rebusLoad));
  on('[data-g=links]',()=>go(()=>cardIntro(CARDS.links)));
  on('[data-g=prov]',()=>go(()=>cardIntro(CARDS.prov)));
  on('[data-g=letters]',()=>go(()=>cardIntro(CARDS.letters)));
  on('[data-g=career]',()=>go(careerIntro));
  on('[data-g=buzz]',()=>go(buzzIntro));
  on('[data-a=names]',()=>go(namesScreen));
  on('[data-a=reset]',()=>{ if(confirm('تبي تصفّر نقاط الفريقين؟')){ S.teams.forEach(t=>t.score=0); save(); homeScreen(); } });
}

function namesScreen(){
  view(`<h2>✏️ أسماء الفرق</h2>
    <div class="grid" style="grid-template-columns:1fr 1fr;max-width:140vmin;margin:auto">
      <input class="tn" id="n0" maxlength="18" value="${esc(S.teams[0].name)}">
      <input class="tn" id="n1" maxlength="18" value="${esc(S.teams[1].name)}">
    </div>
    <div class="row"><button class="btn big" data-a="ok">حفظ ✔</button></div>`);
  on('[data-a=ok]',()=>{ [0,1].forEach(i=>{ const v=document.getElementById('n'+i).value.trim(); if(v) S.teams[i].name=v; }); save(); window.appBack(); });
}

// ---------- سؤال وجواب ----------
function quizSetup(){
  const sel = new Set();
  const draw = ()=>{
    view(`<h2>اختاروا 6 فئات</h2><div class="sub">اخترتوا ${sel.size} من 6</div>
      <div class="grid g5">${D.quiz.map((c,i)=>`<button class="chip ${sel.has(i)?'on':''}" data-i="${i}"><span class="ic">${c.icon}</span>${esc(c.name)}</button>`).join('')}</div>
      <div class="row"><button class="btn ghost" data-a="rand">🎲 عشوائي</button><button class="btn big" data-a="go" ${sel.size<2?'disabled style="opacity:.4"':''}>ابدأ اللعب ▶</button></div>`);
    on('.chip',el=>{ const i=+el.dataset.i; if(sel.has(i)) sel.delete(i); else if(sel.size<6) sel.add(i); draw(); });
    on('[data-a=rand]',()=>{ sel.clear(); shuffle(D.quiz.map((_,i)=>i)).slice(0,6).forEach(i=>sel.add(i)); draw(); });
    on('[data-a=go]',()=>{ if(sel.size<2) return; const b=makeBoard([...sel]); replace(()=>quizBoard(b)); });
  };
  draw();
}
function makeBoard(idx){
  return { cats: idx.map(i=>{ const c=D.quiz[i]; const tiles=[];
    c.levels.forEach((lv,l)=>{ shuffle(lv).slice(0,2).forEach(q=>tiles.push({pts:(l+1)*200, q:q[0], a:q[1], used:false})); });
    return {name:c.name, icon:c.icon, tiles}; }) };
}
function quizBoard(b){
  const left = b.cats.reduce((n,c)=>n+c.tiles.filter(t=>!t.used).length,0);
  if(left===0) return quizEnd();
  view(`<div class="board" style="grid-template-columns:repeat(${b.cats.length},1fr)">${b.cats.map((c,ci)=>`
    <div class="col"><div class="colh"><span class="ic">${c.icon}</span>${esc(c.name)}</div>
      ${c.tiles.map((t,ti)=>`<button class="tile ${t.used?'used':''}" data-c="${ci}" data-t="${ti}">${t.pts}</button>`).join('')}
    </div>`).join('')}</div>`);
  on('.tile',el=>{ const t=b.cats[+el.dataset.c].tiles[+el.dataset.t]; if(t.used) return; go(()=>quizQ(b, b.cats[+el.dataset.c], t)); });
}
function quizQ(b, c, t){
  view(`<div class="qbox">
      <div class="qmeta">${c.icon} ${esc(c.name)} — ${t.pts} نقطة</div>
      <div class="qtext">${esc(t.q)}</div>
      <div class="timer" id="tm"></div>
      <div id="ar"><div class="row"><button class="btn big" data-a="show">👀 اعرض الجواب</button></div></div>
    </div>`);
  startTimer(t.pts===600?60:t.pts===400?45:30, document.getElementById('tm'));
  on('[data-a=show]',()=>{
    stopTimer();
    document.getElementById('ar').innerHTML = `<div class="ans">✅ ${esc(t.a)}</div>
      <div class="row"><button class="btn tA" data-w="0">🎯 ${esc(S.teams[0].name)}</button>
      <button class="btn tB" data-w="1">🎯 ${esc(S.teams[1].name)}</button>
      <button class="btn ghost" data-w="-1">ولا أحد</button></div>`;
    on('[data-w]',el=>{ const w=+el.dataset.w; t.used=true; if(w>=0){ addScore(w,t.pts); good(); } window.appBack(); });
  });
}
function quizEnd(){
  const [a,bb]=S.teams; const msg = a.score===bb.score ? 'تعادل! 🤝' : `الفايز: ${esc((a.score>bb.score?a:bb).name)} 🏆`;
  view(`<div class="big-emoji">🏆</div><h2>خلصت الأسئلة!</h2><h2 style="color:var(--gold)">${msg}</h2>
    <div class="row"><button class="btn big" data-a="again">لعبة جديدة</button><button class="btn ghost" data-a="home">الرئيسية</button></div>`);
  good();
  on('[data-a=again]',()=>{ S.stack=[homeScreen]; go(quizSetup); });
  on('[data-a=home]',home);
}

// ---------- برا السالفة ----------
const outCfg = { n:5, cat:null };
function outSetup(){
  const cats = Object.keys(D.outsider);
  const draw=()=>{
    view(`<h2>🕵️ برا السالفة</h2>
      <div class="sub">الكل يعرف الكلمة إلا واحد… اكشفوه بالأسئلة!</div>
      <div class="stepper"><button class="btn" data-a="m">−</button><span>${outCfg.n} لاعبين</span><button class="btn" data-a="p">+</button></div>
      <div class="grid g4" style="margin-top:2vmin"><button class="chip ${outCfg.cat===null?'on':''}" data-c="">🎲 عشوائي</button>
        ${cats.map(c=>`<button class="chip ${outCfg.cat===c?'on':''}" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>
      <div class="row"><button class="btn big" data-a="go">ابدأ ▶</button></div>`);
    on('[data-a=m]',()=>{ outCfg.n=Math.max(3,outCfg.n-1); draw(); });
    on('[data-a=p]',()=>{ outCfg.n=Math.min(12,outCfg.n+1); draw(); });
    on('[data-c]',el=>{ outCfg.cat = el.dataset.c || null; draw(); });
    on('[data-a=go]',()=>go(outWarn));
  };
  draw();
}
function outWarn(){
  view(`<div class="big-emoji">📵📺</div>
    <div class="note">هذي اللعبة <b>سرّية</b>: وقّفوا عرض الشاشة على التلفزيون شوي،<br>والجوال يدور على اللاعبين واحد واحد، كل واحد يشوف كلمته لحاله.</div>
    <div class="row"><button class="btn big" data-a="ok">تمام، يلا ▶</button></div>`);
  on('[data-a=ok]',()=>{
    const cat = outCfg.cat || pick(Object.keys(D.outsider));
    const g = { cat, word: pick(D.outsider[cat]), out: Math.floor(Math.random()*outCfg.n), n: outCfg.n };
    replace(()=>outPass(g,0));
  });
}
function outPass(g,i){
  if(i>=g.n) return replace(()=>outAsk(g));
  view(`<div class="big-emoji">📱</div><h2>سلّم الجوال للاعب رقم ${i+1}</h2>
    <div class="row"><button class="btn big" data-a="see">أنا اللاعب ${i+1} — وريني 👀</button></div>`, {secret:true});
  on('[data-a=see]',()=>{
    const isOut = i===g.out;
    view(`<div class="sub">الفئة: ${esc(g.cat)}</div>
      ${isOut ? `<div class="big-emoji">🙈</div><div class="word" style="color:var(--pink)">أنت برا السالفة!</div><div class="sub">حاول تعرف الكلمة من أسئلتهم وما ينكشف أمرك</div>`
              : `<div class="sub">الكلمة هي:</div><div class="word">${esc(g.word)}</div>`}
      <div class="row"><button class="btn big blue" data-a="next">حفظتها، أخفيها ✔</button></div>`, {secret:true});
    on('[data-a=next]',()=>replace(()=>outPass(g,i+1)));
  });
}
function outAsk(g){
  const order = shuffle([...Array(g.n).keys()]);
  const pairs = order.map((p,k)=>`اللاعب <b>${p+1}</b> يسأل اللاعب <b>${order[(k+1)%g.n]+1}</b>`);
  view(`<h2>🗣️ وقت الأسئلة</h2><div class="sub">ترجعون للتلفزيون الحين. كل واحد يسأل اللي بعده سؤال عن الكلمة (بدون ما يقولها)</div>
    <div class="list">${pairs.join('<br>')}</div>
    <div class="row"><button class="btn big" data-a="vote">خلصنا، نصوّت 🗳️</button></div>`);
  on('[data-a=vote]',()=>go(()=>outVote(g)));
}
function outVote(g){
  view(`<h2>🗳️ مين برا السالفة؟</h2><div class="sub">اتفقوا على لاعب واحد واضغطوا رقمه</div>
    <div class="grid g4" style="max-width:150vmin;margin:auto">${[...Array(g.n).keys()].map(p=>`<button class="chip" data-p="${p}" style="font-size:6vmin">${p+1}</button>`).join('')}</div>`);
  on('[data-p]',el=>{ const p=+el.dataset.p; const ok = p===g.out; ok?good():bad();
    view(`<div class="big-emoji">${ok?'🎯':'😈'}</div><h2>${ok?'صدتوه! برا السالفة هو اللاعب '+(g.out+1):'غلط! برا السالفة كان اللاعب '+(g.out+1)}</h2>
      <div class="sub">${ok?'بس عنده فرصة أخيرة: لو عرف الكلمة يفوز هو!':'فاز اللاعب '+(g.out+1)+'. خلونا نشوف هل كان عارف الكلمة؟'}</div>
      <div class="row"><button class="btn big" data-a="g">اللاعب ${g.out+1} يخمّن الكلمة</button></div>`);
    on('[data-a=g]',()=>outGuess(g, ok));
  });
}
function outGuess(g, caught){
  const opts = shuffle([g.word, ...shuffle(D.outsider[g.cat].filter(w=>w!==g.word)).slice(0,7)]);
  view(`<h2>وش كانت الكلمة يا لاعب ${g.out+1}؟</h2>
    <div class="grid g4">${opts.map(w=>`<button class="chip" data-w="${esc(w)}" style="font-size:4.6vmin">${esc(w)}</button>`).join('')}</div>`);
  on('[data-w]',el=>{ const right = el.dataset.w===g.word; right?good():bad();
    const res = caught ? (right?'عرفها! فاز برا السالفة 😎':'ما عرفها! فاز الباقين 🎉') : (right?'وعرف الكلمة بعد! فوز كاسح 😎':'ما عرفها، بس فلت منكم 😅');
    view(`<div class="big-emoji">${right?'😎':'🎉'}</div><h2>الكلمة كانت: <span style="color:var(--gold)">${esc(g.word)}</span></h2><h2>${res}</h2>
      <div class="row"><button class="btn big" data-a="again">جولة جديدة 🔁</button><button class="btn ghost" data-a="home">الرئيسية</button></div>`);
    on('[data-a=again]',()=>{ S.stack=[homeScreen, outSetup]; go(outWarn); });
    on('[data-a=home]',home);
  });
}

// ---------- تمثيل وتحديات ----------
function actMenu(){
  view(`<h2>🎭 تمثيل وتحديات</h2>
    <div class="grid" style="grid-template-columns:1fr 1fr;max-width:150vmin;margin:auto">
      <button class="gamecard c3" data-a="ch"><div class="ic">🤐</div><b>تمثيل بدون كلام</b><span>واحد يمثّل وفريقه يخمّن خلال دقيقة</span></button>
      <button class="gamecard c1" data-a="cl"><div class="ic">💪</div><b>تحديات حركية</b><span>تحديات على أرض الواقع، كل فريق بدوره</span></button>
    </div>`);
  on('[data-a=ch]',()=>go(()=>turnIntro('charades')));
  on('[data-a=cl]',()=>go(()=>chal(0)));
}

// جولة بالدور (تمثيل / ممنوع تقول)
const TG = { charades:{turn:0, title:'🤐 تمثيل بدون كلام', sec:60, pool:()=>shuffle(D.charades)},
             taboo:{turn:0, title:'🚫 ممنوع تقول', sec:60, pool:()=>shuffle(D.taboo)} };
function turnIntro(kind){
  const g=TG[kind]; const t=g.turn;
  const how = kind==='charades'
    ? 'واحد من الفريق يمسك الجوال ويضغط مطوّل عشان يشوف الكلمة، وبعدين يمثّلها بدون ولا كلمة.<br>فريقه <b>يعطي ظهره للتلفزيون</b> وقت ما يشوف الكلمة.'
    : 'واحد من الفريق يشرح الكلمة لفريقه بدون ما يقول الكلمة ولا الكلمات الممنوعة.<br>فريقه <b>ما يطالع الشاشة</b>، والفريق الثاني يراقب: لو قال كلمة ممنوعة تنقص نقطة!';
  view(`<h2>${g.title}</h2><h2>دور: <span style="color:${t?'var(--t2)':'var(--t1)'}">${esc(S.teams[t].name)}</span></h2>
    <div class="note">${how}<br>عندكم ${g.sec} ثانية.</div>
    <div class="row"><button class="btn big" data-a="go">ابدأ الوقت ⏱️</button></div>`, {turn:t});
  on('[data-a=go]',()=>replace(()=>turnPlay(kind)));
}
function turnPlay(kind){
  const g=TG[kind]; const t=g.turn; const pool=g.pool(); let k=0, pts=0, done=false;
  const isTab = kind==='taboo';
  view(`<div class="timer" id="tm"></div>
    <div class="sub">الصح هذي الجولة: <b id="pt">0</b> (كل صح = 100 نقطة)</div>
    <button class="hold" id="hold">✋ اضغط مطوّل عشان تشوف الكلمة</button>
    <div class="row">
      <button class="btn big green" data-a="ok">✔ صح</button>
      ${isTab?'<button class="btn big red" data-a="no">✖ قال كلمة ممنوعة</button>':''}
      <button class="btn big ghost" data-a="skip">⏭ تخطي</button>
    </div>`, {turn:t});
  const hold=document.getElementById('hold');
  const card = ()=>{ const c=pool[k%pool.length]; return isTab
      ? `<div class="word" style="margin:0">${esc(c[0])}</div><div class="forb">${c[1].map(w=>`<span>${esc(w)}</span>`).join('')}</div>`
      : `<div class="word" style="margin:0">${esc(c)}</div>`; };
  const hide = ()=>{ hold.innerHTML='✋ اضغط مطوّل عشان تشوف الكلمة'; };
  const show = e=>{ e.preventDefault(); if(!done) hold.innerHTML=card(); };
  ['touchstart','mousedown'].forEach(ev=>hold.addEventListener(ev,show));
  ['touchend','touchcancel','mouseup','mouseleave'].forEach(ev=>hold.addEventListener(ev,hide));
  const upd = d=>{ if(done) return; pts+=d; document.getElementById('pt').textContent=pts; k++; hide(); };
  on('[data-a=ok]',()=>{ if(!done){good(); upd(1);} });
  on('[data-a=no]',()=>{ if(!done){bad(); upd(-1);} });
  on('[data-a=skip]',()=>{ if(!done){beep(400,.1); upd(0);} });
  startTimer(g.sec, document.getElementById('tm'), ()=>{ done=true; replace(()=>turnEnd(kind, Math.max(0,pts))); });
}
function turnEnd(kind, pts){
  const g=TG[kind]; const t=g.turn;
  addScore(t, pts*100);
  view(`<div class="big-emoji">⏰</div><h2>خلص الوقت!</h2>
    <h2>${esc(S.teams[t].name)} جاب <span style="color:var(--gold)">${pts*100}</span> نقطة</h2>
    <div class="row"><button class="btn big" data-a="next">دور ${esc(S.teams[1-t].name)} ▶</button><button class="btn ghost" data-a="home">الرئيسية</button></div>`);
  g.turn = 1-t;
  on('[data-a=next]',()=>replace(()=>turnIntro(kind)));
  on('[data-a=home]',home);
}

// تحديات حركية
let chalPool=[];
function chal(t){
  if(!chalPool.length) chalPool = shuffle(D.challenges);
  const [txt, pts, sec] = chalPool.pop();
  view(`<h2>💪 تحدي لـ <span style="color:${t?'var(--t2)':'var(--t1)'}">${esc(S.teams[t].name)}</span></h2>
    <div class="qbox"><div class="qmeta">${'⭐'.repeat(pts)} — ${pts*100} نقطة${sec?` — ${sec} ثانية`:''}</div>
      <div class="qtext">${esc(txt)}</div>
      ${sec?`<div class="timer" id="tm">${sec}</div><div class="row"><button class="btn blue" data-a="st">⏱️ ابدأ المؤقت</button></div>`:''}
      <div class="row"><button class="btn big green" data-a="win">✔ نجحوا</button><button class="btn big red" data-a="lose">✖ فشلوا</button></div>
    </div>`, {turn:t});
  on('[data-a=st]',el=>{ el.disabled=true; el.style.opacity=.4; startTimer(sec, document.getElementById('tm')); });
  on('[data-a=win]',()=>{ good(); addScore(t,pts*100); replace(()=>chal(1-t)); });
  on('[data-a=lose]',()=>{ bad(); replace(()=>chal(1-t)); });
}

// ---------- ألعاب الصور (ويكيبيديا) ----------
const picCache = {};
async function wikiImages(titles){
  const out = {};
  for(let i=0;i<titles.length;i+=45){
    const chunk = titles.slice(i,i+45);
    const url = 'https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&redirects=1&prop=pageimages&piprop=thumbnail%7Cname&pithumbsize=960&titles='+encodeURIComponent(chunk.join('|'));
    const r = await fetch(url); const j = await r.json();
    const map = {}; chunk.forEach(t=>map[t]=t);
    (j.query.normalized||[]).forEach(n=>{ for(const k in map) if(map[k]===n.from) map[k]=n.to; });
    (j.query.redirects||[]).forEach(n=>{ for(const k in map) if(map[k]===n.from) map[k]=n.to; });
    const pages = {}; (j.query.pages||[]).forEach(p=>pages[p.title]=p);
    chunk.forEach(t=>{ const p=pages[map[t]]; if(p && p.thumbnail && !/\.svg/i.test(p.pageimage||'')) out[t]={src:p.thumbnail.source, file:p.pageimage}; });
  }
  return out;
}
function picLoad(kind){
  view(`<div class="big-emoji">⏳</div><h2>نجيب الصور من ويكيبيديا…</h2>`);
  const list = D[kind];
  const ready = picCache[kind] ? Promise.resolve(picCache[kind]) : wikiImages(list.map(x=>x[0]));
  ready.then(imgs=>{
    picCache[kind]=imgs;
    const items = list.filter(x=>imgs[x[0]]).map(x=>({item:x, img:imgs[x[0]]}));
    if(items.length<3) throw new Error('few');
    // نحمّل الصور مسبقاً
    items.forEach(it=>{ const im=new Image(); im.src=it.img.src; });
    replace(()=>picIntro(kind, {pool:shuffle(items), turn:0}));
  }).catch(()=>{
    if(S.stack[S.stack.length-1]===undefined) return;
    view(`<div class="big-emoji">📶</div><h2>ما قدرنا نجيب الصور</h2>
      <div class="note">ألعاب الصور تحتاج إنترنت. تأكد إن الجوال متصل وجرّب مرة ثانية.</div>
      <div class="row"><button class="btn big" data-a="re">جرّب مرة ثانية 🔁</button><button class="btn ghost" data-a="home">الرئيسية</button></div>`);
    on('[data-a=re]',()=>picLoad(kind)); on('[data-a=home]',home);
  });
}
function picIntro(kind, g){
  const z = kind==='zoom';
  view(`<div class="big-emoji">${z?'🔍':'📍'}</div><h2>${z?'زووم':'وين هذا المكان؟'}</h2>
    <div class="note">${z
      ? 'تطلع صورة مقرّبة مرة وتبعد شوي شوي. أول فريق يعرفها يضغط <b>الجرس 🔔</b>.<br>كل ما عرفتوها أبكر، نقاطكم أكثر (300 أو 200 أو 100).'
      : 'تطلع صورة لمكان مشهور. أول فريق يعرف وش هو ووينه ياخذ النقاط.<br>اسم المكان = 100 نقطة، واسمه مع مدينته أو دولته = 200 نقطة.'}
      <br><small>الصور من ويكيبيديا (ويكيميديا كومنز) بتراخيص حرة.</small></div>
    <div class="row"><button class="btn big" data-a="go">يلا نبدأ ▶</button></div>`);
  on('[data-a=go]',()=>replace(()=>z?zoomRound(g):placeRound(g)));
}
function nextItem(g){ if(!g.pool.length) return null; return g.pool.pop(); }
function picOver(kind){
  view(`<div class="big-emoji">🏁</div><h2>خلصت الصور!</h2>
    <div class="row"><button class="btn big" data-a="again">من جديد 🔁</button><button class="btn ghost" data-a="home">الرئيسية</button></div>`);
  on('[data-a=again]',()=>replace(()=>picLoad(kind))); on('[data-a=home]',home);
}
function awardRow(pts){
  return `<div class="row">${pts.map(p=>`<button class="btn tA" data-w="0" data-p="${p}">${esc(S.teams[0].name)} +${p}</button>`).join('')}
    ${pts.map(p=>`<button class="btn tB" data-w="1" data-p="${p}">${esc(S.teams[1].name)} +${p}</button>`).join('')}
    <button class="btn ghost" data-w="-1" data-p="0">ولا أحد</button></div>`;
}
function zoomRound(g){
  const it = nextItem(g); if(!it) return picOver('zoom');
  const DUR = 25000, MAX = 9;
  const ox = 20+Math.random()*60, oy = 20+Math.random()*60;
  view(`<div class="picbox"><img id="pic" src="${esc(it.img.src)}" style="transform-origin:${ox}% ${oy}%;transform:scale(${MAX})"></div>
    <div class="row" id="ctl"><button class="btn big red" data-a="buzz">🔔 عرفناها!</button></div>
    <div class="credit">📷 ويكيميديا كومنز: ${esc(it.img.file)}</div>`);
  const img=document.getElementById('pic'); let t0=null, stopped=false, raf=0, frac=0;
  const step = ts=>{ if(stopped || !img.isConnected) return; if(t0===null) t0=ts; frac=Math.min(1,(ts-t0)/DUR);
    img.style.transform=`scale(${1+(MAX-1)*Math.pow(1-frac,2)})`; if(frac<1) raf=requestAnimationFrame(step); else reveal(); };
  const startAnim = ()=>{ raf=requestAnimationFrame(step); };
  if(img.complete) startAnim(); else { img.onload=startAnim; img.onerror=()=>replace(()=>zoomRound(g)); }
  function reveal(){
    stopped=true; cancelAnimationFrame(raf);
    const pts = frac<1/3?300:frac<2/3?200:100;
    document.getElementById('ctl').outerHTML = `<div class="ans" style="text-align:center">✅ ${esc(it.item[1])}</div>
      <div class="sub">النقاط: ${pts}</div>
      <div class="row"><button class="btn ghost" data-a="full">🖼️ اكشف كاملة</button></div>${awardRow([pts])}`;
    document.querySelector('.picbox').classList.add('small');
    on('[data-a=full]',()=>{ img.style.transition='transform .8s'; img.style.transform='scale(1)'; });
    on('[data-w]',el=>{ const w=+el.dataset.w, p=+el.dataset.p; if(w>=0){addScore(w,p); good();} replace(()=>zoomRound(g)); });
  }
  on('[data-a=buzz]',()=>{ beep(1200,.3,'square',.25); reveal(); });
}
function placeRound(g){
  const it = nextItem(g); if(!it) return picOver('places');
  view(`<div class="picbox"><img id="pic" src="${esc(it.img.src)}" style="object-fit:contain"></div>
    <div class="timer" id="tm" style="font-size:6vmin"></div>
    <div id="ctl"><div class="row"><button class="btn big" data-a="show">👀 اكشف الجواب</button></div></div>
    <div class="credit">📷 ويكيميديا كومنز: ${esc(it.img.file)}</div>`);
  const img=document.getElementById('pic'); img.onerror=()=>replace(()=>placeRound(g));
  startTimer(30, document.getElementById('tm'));
  on('[data-a=show]',()=>{ stopTimer();
    document.querySelector('.picbox').classList.add('small'); document.getElementById('tm').style.display='none';
    document.getElementById('ctl').innerHTML = `<div class="ans" style="text-align:center">📍 ${esc(it.item[1])} — <span style="color:#fff">${esc(it.item[2])}</span></div>${awardRow([100,200])}`;
    on('[data-w]',el=>{ const w=+el.dataset.w, p=+el.dataset.p; if(w>=0){addScore(w,p); good();} replace(()=>placeRound(g)); });
  });
}

// ---------- تحدي الصور ----------
function rebusLoad(){
  view(`<div class="big-emoji">⏳</div><h2>نجيب الصور من ويكيبيديا…</h2>`);
  const titles = [...new Set(D.rebus.flatMap(r=>r[0].filter(p=>p[0]==='@').map(p=>p.slice(1).split('=')[0])))];
  const ready = picCache.rebus ? Promise.resolve(picCache.rebus) : wikiImages(titles);
  ready.then(imgs=>{
    picCache.rebus = imgs;
    const items = D.rebus.filter(r=>r[0].every(p=>p[0]!=='@' || imgs[p.slice(1).split('=')[0]]));
    if(items.length<3) throw new Error('few');
    Object.values(imgs).forEach(v=>{ const im=new Image(); im.src=v.src; });
    replace(()=>rebusIntro({all:items, imgs}));
  }).catch(()=>{
    view(`<div class="big-emoji">📶</div><h2>ما قدرنا نجيب الصور</h2>
      <div class="note">هذي اللعبة تحتاج إنترنت. تأكد إن الجوال متصل وجرّب مرة ثانية.</div>
      <div class="row"><button class="btn big" data-a="re">جرّب مرة ثانية 🔁</button><button class="btn ghost" data-a="home">الرئيسية</button></div>`);
    on('[data-a=re]',rebusLoad); on('[data-a=home]',home);
  });
}
function rebusIntro(g){
  view(`<h2>🧩 تحدي الصور</h2>
    <div class="note">ركّبوا أسماء الصور مع الحروف وطلّعوا الكلمة: صورة <b>دب</b> + <b>ي</b> = <b>دبي</b> — <b>كرة</b> + <b>قدم</b> = <b>كرة القدم</b><br>
      🔥 في <b>الصعب</b> ممكن يكون اسم الصورة <b>بالإنجليزي</b>: صورة شمس (Sun = صن) + <b>دوق</b> = <b>صندوق</b><br>
      الصح = 200 نقطة (الإنجليزي 300)، والتلميح ينزلها للنص.<br><small>الصور من ويكيبيديا (ويكيميديا كومنز).</small></div>
    <div class="row"><button class="btn big green" data-lv="easy">😊 عادي (أسماء عربية)</button><button class="btn big red" data-lv="hard">🔥 صعب (عربي وإنجليزي)</button></div>`);
  on('[data-lv]',el=>{ const hard = el.dataset.lv==='hard';
    const pool = shuffle(g.all.filter(r=>hard || !r[0].some(p=>p[0]==='@' && p.split('=').length>2)));
    replace(()=>rebusRound({pool, imgs:g.imgs, all:g.all, hard})); });
}
function rebusRound(g){
  if(!g.pool.length){
    view(`<div class="big-emoji">🏁</div><h2>خلصت الألغاز!</h2>
      <div class="row"><button class="btn big" data-a="again">من جديد 🔁</button><button class="btn ghost" data-a="home">الرئيسية</button></div>`);
    on('[data-a=again]',()=>replace(()=>rebusIntro({all:g.all, imgs:g.imgs})));
    on('[data-a=home]',home); return;
  }
  const [parts, answer] = g.pool.pop(); let hinted=false, isEn=false;
  const files=[];
  const html = parts.map(p=>{
    if(p[0]==='@'){ const [t,name,en]=p.slice(1).split('='); const im=g.imgs[t]; files.push(im.file); if(en) isEn=true;
      return `<div class="rb-img"><img src="${esc(im.src)}"><div class="rb-name">${en?`<span class="en">${esc(en)}</span> = `:''}${esc(name)}</div></div>`; }
    return `<div class="rb-txt">${esc(p)}</div>`;
  }).join('<div class="rb-plus">+</div>');
  view(`<div class="rebus">${html}<div class="rb-plus">=</div><div class="rb-txt">؟</div></div>
    <div class="timer" id="tm" style="font-size:6vmin"></div>
    <div id="ctl"><div class="row"><button class="btn ghost" data-a="hint">💡 تلميح</button><button class="btn big" data-a="show">👀 اكشف الجواب</button></div></div>
    <div class="credit">📷 ويكيميديا كومنز: ${files.map(esc).join(' · ')}</div>`);
  startTimer(45, document.getElementById('tm'));
  on('[data-a=hint]',el=>{ hinted=true; document.querySelectorAll('.rb-name').forEach(n=>n.style.visibility='visible'); el.disabled=true; el.style.opacity=.4; });
  on('[data-a=show]',()=>{ stopTimer();
    document.querySelectorAll('.rb-name').forEach(n=>n.style.visibility='visible');
    const last=document.querySelectorAll('.rb-txt'); last[last.length-1].textContent=answer; last[last.length-1].classList.add('rb-ans');
    document.getElementById('tm').style.display='none';
    const base = isEn?300:200; const p = hinted?base/2:base;
    document.getElementById('ctl').innerHTML = awardRow([p]);
    on('[data-w]',el=>{ const w=+el.dataset.w, pp=+el.dataset.p; if(w>=0){addScore(w,pp); good();} replace(()=>rebusRound(g)); });
  });
}

// ---------- ألعاب البطاقات (وش الرابط / كمّل المثل / الحروف) ----------
const CARDS = {
  links: { title:'وش الرابط؟', icon:'🔗', sec:40, pts:[100,200], items:()=>D.links,
    how:'تطلع 4 كلمات، وأول فريق يعرف وش اللي يجمعها ياخذ النقاط.<br>تقدرون تكشفون الكلمات وحدة وحدة: لو عرفتوها من أول كلمتين = 200، بعدها = 100.',
    front: it=>`<div class="links" id="lk">${it[0].map((w,i)=>`<div class="lk ${i<2?'on':''}">${i<2?esc(w):'؟'}</div>`).join('')}</div>
      <div class="row" id="more"><button class="btn blue" data-a="more">اكشف كلمة ثانية ➕</button></div>`,
    setup: (it,st)=>{ let shown=2; st.pts=200;
      on('[data-a=more]',el=>{ if(shown>=4) return; const c=document.querySelectorAll('.lk')[shown]; c.textContent=it[0][shown]; c.classList.add('on'); shown++; st.pts=100; if(shown>=4){ el.disabled=true; el.style.opacity=.4; } }); },
    reveal: it=>`🔗 ${esc(it[1])}`, revealAll: it=>{ document.querySelectorAll('.lk').forEach((c,i)=>{c.textContent=it[0][i]; c.classList.add('on');}); const m=document.getElementById('more'); if(m) m.remove(); } },
  prov: { title:'كمّل المثل', icon:'📜', sec:20, pts:[100], items:()=>D.proverbs,
    how:'يطلع أول المثل أو أول بيت الشعر، وأول فريق يكمّله صح ياخذ 100 نقطة (وبيت الشعر 200).',
    front: it=>`<div class="qmeta">${esc(it[2])}</div><div class="qtext" style="font-size:8vmin">${esc(it[0])} …</div>`,
    setup: (it,st)=>{ st.pts = it[2]==='مثل'?100:200; },
    reveal: it=>`${esc(it[0])} <span style="color:var(--gold)">${esc(it[1])}</span>` },
  letters: { title:'لعبة الحروف', icon:'📝', sec:15, pts:[100], items:()=>D.letters,
    how:'يطلع سؤال ومعه الحرف اللي يبدأ فيه الجواب (بدون «ال»). أسرع فريق يجاوب صح ياخذ 100 نقطة.',
    front: it=>`<div class="bigletter">${esc(it[0])}</div><div class="qtext">${esc(it[1])}</div>`,
    setup: (it,st)=>{ st.pts=100; },
    reveal: it=>`✅ ${esc(it[2])}` }
};
function cardIntro(cfg){
  view(`<div class="big-emoji">${cfg.icon}</div><h2>${cfg.title}</h2><div class="note">${cfg.how}</div>
    <div class="row"><button class="btn big" data-a="go">يلا نبدأ ▶</button></div>`);
  on('[data-a=go]',()=>replace(()=>cardRound(cfg, shuffle(cfg.items()))));
}
function cardRound(cfg, pool){
  if(!pool.length){
    view(`<div class="big-emoji">🏁</div><h2>خلصت البطاقات!</h2>
      <div class="row"><button class="btn big" data-a="again">من جديد 🔁</button><button class="btn ghost" data-a="home">الرئيسية</button></div>`);
    on('[data-a=again]',()=>replace(()=>cardRound(cfg, shuffle(cfg.items())))); on('[data-a=home]',home); return;
  }
  const it = pool.pop(); const st={pts:cfg.pts[0]};
  view(`<div class="qbox"><div class="qmeta">${cfg.icon} ${cfg.title} — باقي ${pool.length}</div>
      ${cfg.front(it)}
      <div class="timer" id="tm" style="font-size:7vmin"></div>
      <div id="ctl"><div class="row"><button class="btn big" data-a="show">👀 اكشف الجواب</button></div></div>
    </div>`);
  cfg.setup && cfg.setup(it, st);
  startTimer(cfg.sec, document.getElementById('tm'));
  on('[data-a=show]',()=>{ stopTimer(); cfg.revealAll && cfg.revealAll(it);
    document.getElementById('tm').style.display='none';
    document.getElementById('ctl').innerHTML = `<div class="ans">${cfg.reveal(it)}</div>${awardRow([st.pts])}`;
    on('[data-w]',el=>{ const w=+el.dataset.w, p=+el.dataset.p; if(w>=0){addScore(w,p); good();} replace(()=>cardRound(cfg,pool)); });
  });
}

// ---------- مسيرة لاعب ----------
function careerIntro(){
  view(`<div class="big-emoji">⚽</div><h2>مسيرة لاعب</h2>
    <div class="note">أندية اللاعب تنكشف بالترتيب من أول نادي لآخر نادي. أول فريق يعرف مين اللاعب ياخذ النقاط.<br>
      تبدأ بـ 500 نقطة، وكل نادي ينكشف ينقص 100 (أقل شي 100).<br><small>كل اللاعبين معتزلين.</small></div>
    <div class="row"><button class="btn big" data-a="go">يلا نبدأ ▶</button></div>`);
  on('[data-a=go]',()=>replace(()=>careerRound(shuffle(D.careers))));
}
function careerRound(pool){
  if(!pool.length){
    view(`<div class="big-emoji">🏁</div><h2>خلص اللاعبين!</h2>
      <div class="row"><button class="btn big" data-a="again">من جديد 🔁</button><button class="btn ghost" data-a="home">الرئيسية</button></div>`);
    on('[data-a=again]',()=>replace(()=>careerRound(shuffle(D.careers)))); on('[data-a=home]',home); return;
  }
  const [name, nat, clubs] = pool.pop(); let shown=1, hint=false;
  const pts = ()=>Math.max(100, 500-(shown-1)*100-(hint?100:0));
  view(`<div class="qbox"><div class="qmeta">⚽ مين اللاعب؟ — النقاط: <span id="pp">500</span></div>
      <div class="career" id="cr">${clubs.map((c,i)=>`<div class="club ${i<1?'on':''}">${i<1?esc(c):(i+1)}</div>${i<clubs.length-1?'<span class="arrow">←</span>':''}`).join('')}</div>
      <div class="sub" id="nat" style="visibility:hidden">🏳️ ${esc(nat)}</div>
      <div id="ctl"><div class="row">
        <button class="btn blue" data-a="more">النادي اللي بعده ➕</button>
        <button class="btn ghost" data-a="hint">💡 الجنسية والمركز (−100)</button>
        <button class="btn big" data-a="show">👀 اكشف</button></div></div>
    </div>`);
  const upd=()=>document.getElementById('pp').textContent=pts();
  on('[data-a=more]',el=>{ if(shown>=clubs.length) return; const c=document.querySelectorAll('.club')[shown]; c.textContent=clubs[shown]; c.classList.add('on'); shown++; upd(); beep(700,.1); if(shown>=clubs.length){el.disabled=true; el.style.opacity=.4;} });
  on('[data-a=hint]',el=>{ hint=true; document.getElementById('nat').style.visibility='visible'; el.disabled=true; el.style.opacity=.4; upd(); });
  on('[data-a=show]',()=>{
    const p=pts();
    document.querySelectorAll('.club').forEach((c,i)=>{c.textContent=clubs[i]; c.classList.add('on');});
    document.getElementById('nat').style.visibility='visible';
    document.getElementById('ctl').innerHTML = `<div class="ans">✅ ${esc(name)}</div>${awardRow([p])}`;
    on('[data-w]',el=>{ const w=+el.dataset.w, pp=+el.dataset.p; if(w>=0){addScore(w,pp); good();} replace(()=>careerRound(pool)); });
  });
}

// ---------- الجرس ----------
function buzzPool(){ return shuffle(D.quiz.flatMap(c=>c.levels.flatMap((lv,l)=>lv.map(q=>({q:q[0],a:q[1],cat:c.name,icon:c.icon,pts:(l+1)*100}))))); }
function buzzIntro(){
  view(`<div class="big-emoji">🔔</div><h2>الجرس</h2>
    <div class="note">حطوا الجوال على الطاولة بين الفريقين. كل فريق له جرس في جهته.<br>
      يطلع السؤال، وأول واحد يضغط جرس فريقه يجاوب. لو غلط، الجرس ينتقل للفريق الثاني!</div>
    <div class="row"><button class="btn big" data-a="go">يلا نبدأ ▶</button></div>`);
  on('[data-a=go]',()=>replace(()=>buzzRound(buzzPool())));
}
function buzzRound(pool){
  if(!pool.length) return replace(()=>buzzRound(buzzPool()));
  const it = pool.pop(); let locked=[false,false];
  view(`<div class="qbox" style="padding:2.5vmin"><div class="qmeta">${it.icon} ${esc(it.cat)} — ${it.pts} نقطة</div>
      <div class="qtext" style="font-size:6.5vmin;margin:1vmin 0">${esc(it.q)}</div>
      <div id="st" class="sub">اضغطوا الجرس! 🔔</div></div>
    <div class="buzzers">
      <button class="buzzer tA" data-b="0">🔔<br>${esc(S.teams[0].name)}</button>
      <button class="buzzer tB" data-b="1">🔔<br>${esc(S.teams[1].name)}</button>
    </div>
    <div id="ctl" class="row"><button class="btn ghost" data-a="skip">⏭ سؤال ثاني</button></div>`);
  let active=-1;
  const press = (b,e)=>{ if(e) e.preventDefault(); if(active>=0 || locked[b]) return; active=b;
    beep(b?660:880,.4,'square',.3);
    document.querySelectorAll('.buzzer').forEach((x,i)=>{ x.classList.toggle('won', i===b); x.classList.toggle('dim', i!==b); });
    document.getElementById('st').innerHTML = `<b style="color:${b?'var(--t2)':'var(--t1)'}">${esc(S.teams[b].name)}</b> ضغط أول! جاوبوا…`;
    document.getElementById('ctl').innerHTML = `<button class="btn big green" data-a="ok">✔ صح</button><button class="btn big red" data-a="no">✖ غلط</button>`;
    on('[data-a=ok]',()=>{ good(); addScore(b,it.pts); showAns(true); });
    on('[data-a=no]',()=>{ bad(); locked[b]=true;
      if(locked[0]&&locked[1]) return showAns(false);
      active=-1; document.querySelectorAll('.buzzer').forEach((x,i)=>{ x.classList.remove('won'); x.classList.toggle('dim', locked[i]); });
      document.getElementById('st').innerHTML = `غلط! الجرس الحين لـ <b style="color:${b?'var(--t1)':'var(--t2)'}">${esc(S.teams[1-b].name)}</b> 🔔`;
      document.getElementById('ctl').innerHTML = `<button class="btn ghost" data-a="ans">👀 اكشف الجواب</button>`;
      on('[data-a=ans]',()=>showAns(false));
    });
  };
  document.querySelectorAll('.buzzer').forEach(btn=>{ const b=+btn.dataset.b;
    btn.addEventListener('touchstart',e=>press(b,e),{passive:false}); btn.addEventListener('mousedown',e=>press(b,e)); });
  function showAns(won){
    document.querySelector('.buzzers').style.display='none';
    document.getElementById('st').innerHTML = `<div class="ans">✅ ${esc(it.a)}</div>`;
    document.getElementById('ctl').innerHTML = `<button class="btn big" data-a="next">السؤال اللي بعده ▶</button>`;
    on('[data-a=next]',()=>replace(()=>buzzRound(pool)));
  }
  on('[data-a=skip]',()=>replace(()=>buzzRound(pool)));
}

home();
})();
