/* THE AVENGERS CODE — application */
(function(){
"use strict";
const $=(s,c)=> (c||document).querySelector(s);
const $$=(s,c)=> Array.from((c||document).querySelectorAll(s));
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const REDUCED=window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- persistent store (localStorage) ---------- */
const KEY="avengersCodeV1";
const defaults={lessons:[],characters:[],dilemmas:{},reflections:[],challenges:[],goals:[],radar:{},practices:[]};
let store;
try{ store=Object.assign({},defaults,JSON.parse(localStorage.getItem(KEY)||"{}")); }
catch(e){ store=Object.assign({},defaults); }
function save(){ try{localStorage.setItem(KEY,JSON.stringify(store));}catch(e){} }
function toast(msg){ const t=$("#toast"); if(!t) return; t.textContent=msg; t.classList.add("show"); clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove("show"),3200); }

/* ---------- helpers ---------- */
const byId=(arr,id)=>arr.find(x=>x.id===id);
const lessonByN=n=>window.LESSONS.find(l=>l.n===Number(n));
const initials=name=>name.split(/\s+/).map(w=>w[0]).slice(0,2).join("").toUpperCase();
function starDots(){let s='<circle cx="200" cy="200" r="150" fill="none" stroke="rgba(66,217,245,.45)" stroke-width="1.5" stroke-dasharray="4 7"/><circle cx="200" cy="200" r="118" fill="none" stroke="rgba(245,176,65,.5)" stroke-width="2" stroke-dasharray="26 10"/><circle cx="200" cy="200" r="84" fill="none" stroke="rgba(230,36,41,.55)" stroke-width="1.5" stroke-dasharray="2 5"/>';return s;}
function hudSVG(){
 return `<svg class="hud-ring" viewBox="0 0 400 400" aria-hidden="true">
  <g>${starDots()}<g class="ring2"><circle cx="200" cy="200" r="132" fill="none" stroke="rgba(66,217,245,.65)" stroke-width="3" stroke-dasharray="60 18 12 18"/><circle cx="200" cy="68" r="5" fill="#42D9F5"/><circle cx="332" cy="200" r="5" fill="#E62429"/><circle cx="200" cy="332" r="5" fill="#F5B041"/><circle cx="68" cy="200" r="5" fill="#BFC7D5"/></g>
  <g class="ring3"><circle cx="200" cy="200" r="64" fill="none" stroke="rgba(245,176,65,.8)" stroke-width="2" stroke-dasharray="4 6"/><path d="M200 148 L222 238 L200 220 L178 238 Z" fill="rgba(230,36,41,.9)"/></g>
  <text x="200" y="382" text-anchor="middle" fill="#42D9F5" font-family="Space Grotesk" font-size="11" letter-spacing="4">INITIATIVE · ONLINE</text></svg>`;
}
function figure(label,prop){
 return `<figure class="sil" aria-hidden="true"><svg viewBox="0 0 100 220">
  <path d="M50 8 a17 17 0 1 1 -0.1 0 Z" fill="#0A1626"/>
  <path d="M32 30 L68 30 L74 92 L68 150 L64 214 L53 214 L50 160 L47 214 L36 214 L32 150 L26 92 Z" fill="#0A1626"/>
  ${prop||""}</svg><figcaption>${esc(label)}</figcaption></figure>`;
}
const PROPS={
 shield:`<circle cx="76" cy="96" r="15" fill="none" stroke="#42D9F5" stroke-width="3" opacity=".85"/><circle cx="76" cy="96" r="7" fill="none" stroke="#E62429" stroke-width="2.5" opacity=".9"/>`,
 hammer:`<rect x="78" y="58" width="20" height="12" rx="3" fill="#BFC7D5" opacity=".9"/><rect x="86" y="68" width="5" height="30" fill="#8A6A3B" opacity=".9"/>`,
 arc:`<circle cx="50" cy="58" r="7" fill="#42D9F5" opacity=".95"/><path d="M26 34 L74 34 L86 120 L14 120 Z" fill="rgba(66,217,245,.07)"/>`,
 bow:`<path d="M16 40 Q2 110 16 180" fill="none" stroke="#BFC7D5" stroke-width="3" opacity=".8"/><line x1="16" y1="42" x2="16" y2="178" stroke="#BFC7D5" stroke-width="1.4" opacity=".7"/>`,
 star:`<path d="M50 44 l5 11 12 1 -9 8 3 12 -11-6 -11 6 3-12 -9-8 12-1 Z" fill="#F5B041" opacity=".85"/>`,
 ears:`<path d="M34 16 L40 4 L46 14" fill="#0A1626"/><path d="M66 16 L60 4 L54 14" fill="#0A1626"/><path d="M32 90 L68 90 L62 150 L38 150 Z" fill="rgba(118,86,214,.16)"/>`
};
function posterHTML(l,compact){
 return `<div class="poster" style="background:${l.grad}">
   <span class="p-year">${l.year}</span><span class="p-num">${String(l.n).padStart(2,"0")}</span>
   <span class="p-shape" style="font-size:5rem;top:44px;left:16px">${esc(l.symbol)}</span>
   <h3>${esc(l.title)}</h3><div class="p-theme">${esc(l.theme)}</div></div>`;
}
function lessonCard(l){
 const done=store.lessons.includes(l.n);
 return `<article class="holo-card reveal"><a class="card-link" href="#/lesson/${l.n}" aria-label="Lesson ${l.n}: ${esc(l.title)}">
   ${posterHTML(l)}
   <div class="tagrow"><span class="chip gold">Lesson ${String(l.n).padStart(2,"0")}</span><span class="chip">${l.year}</span>${done?'<span class="chip purple">Completed ✓</span>':''}</div>
   <h3>${esc(l.who)}</h3><p>${esc(l.theme)}. ${esc(l.lessons[0])}</p>
   <p style="color:var(--cyan);font-family:var(--grotesk);font-size:.82rem;margin-top:10px">OPEN CHAPTER →</p></a></article>`;
}
function charCard(c){
 const studied=store.characters.includes(c.id);
 return `<article class="holo-card reveal"><span class="corner tl"></span><span class="corner tr"></span><span class="corner bl"></span><span class="corner br"></span>
  <a class="card-link" href="#/character/${c.id}">
   <div class="row"><span class="emblem" style="background:${c.color}">${esc(c.symbol||initials(c.name))}</span>
   <div><div class="kicker" style="font-size:.65rem">${esc(c.group)}</div><h3 style="margin:4px 0 2px">${esc(c.name)}</h3><div class="small">${esc(c.title)}</div></div></div>
   <p style="margin-top:14px">${esc(c.lesson)}</p>
   <div class="tagrow">${c.explore.slice(0,3).map(t=>`<span class="chip">${esc(t)}</span>`).join("")}${studied?'<span class="chip purple">Studied ✓</span>':''}</div>
   <p style="color:var(--cyan);font-family:var(--grotesk);font-size:.82rem">OPEN FILE →</p></a></article>`;
}
function pageHero(kicker,title,lede,extra){
 return `<header class="page-hero"><div class="wrap"><p class="kicker">${kicker}</p><h1>${title}</h1><p class="lede">${lede}</p>${extra||""}</div></header>`;
}
function bindReveal(){
 if(REDUCED||!("IntersectionObserver" in window)){ $$(".reveal").forEach(el=>el.classList.add("in")); return; }
 const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){e.target.classList.add("in"); io.unobserve(e.target);} }),{threshold:.08});
 $$(".reveal").forEach(el=>io.observe(el));
}

/* ---------- HOME ---------- */
function featuredLesson(){
 const now=new Date(), start=new Date(now.getFullYear(),0,0);
 const day=Math.floor((now-start)/864e5);
 return window.LESSONS[day%30];
}
function viewHome(){
 const f=featuredLesson();
 const core=["tony-stark","steve-rogers","thor","bruce-banner","natasha-romanoff","clint-barton"].map(id=>byId(window.CHARACTERS,id)).filter(Boolean);
 return `
 <section class="hero">
  <div class="hero-grid-bg"></div>
  <div class="hero-inner">
    ${hudSVG()}
    <p class="kicker gold">The Avengers Initiative · Classified Lessons in Being Human</p>
    <h1>WHAT MAKES<br><span class="line2">A HERO?</span></h1>
    <p class="sub">Power can make someone extraordinary. <b>Character</b> determines what they do with that power.</p>
    <div class="hero-ctas">
      <a class="btn btn-red" href="#/challenge">Enter the Initiative</a>
      <a class="btn btn-ghost" href="#/characters">Explore the Characters</a>
    </div>
    <div class="hero-meta"><span class="chip red">30 Film Lessons</span><span class="chip">52 Character Files</span><span class="chip gold">Psychology Lab</span><span class="chip purple">Philosophy Archive</span></div>
  </div>
  <div class="silhouettes" aria-hidden="true">
    ${figure("The Soldier",PROPS.shield)}${figure("The God",PROPS.hammer)}${figure("The Engineer",PROPS.arc)}${figure("The Panther",PROPS.ears)}${figure("The Archer",PROPS.bow)}${figure("The Captain",PROPS.star)}
  </div>
 </section>
 <div class="hero-intro"><div class="wrap reveal">
   <p class="kicker">Every hero has a story</p>
   <p class="serif" style="margin-top:14px">“Every hero has a story. Every story has a lesson. Every lesson has the potential to <em>change the way you see yourself</em> and the world.”</p>
 </div></div>

 <section><div class="wrap">
   <div class="sec-head reveal"><p class="kicker red">01 · Featured today</p><h2>MOVIE OF <span class="accent">THE DAY</span></h2><p>One chapter, rotated daily. Today's file is open below — read deeply, then mark it complete in your dashboard.</p></div>
   <div class="two-col reveal">
     <article class="holo-card" style="padding:0;overflow:hidden"><a class="card-link" href="#/lesson/${f.n}"><div style="padding:26px 26px 6px">${posterHTML(f)}</div>
       <div style="padding:0 26px 26px"><h3 style="font-size:1.5rem">${esc(f.title)} — ${esc(f.theme)}</h3><p>${esc(f.intro.slice(0,260))}…</p>
       <div class="tagrow">${f.psych.slice(0,3).map(p=>`<span class="chip">${esc(p)}</span>`).join("")}</div>
       <p style="color:var(--cyan);font-family:var(--grotesk);font-size:.85rem">READ LESSON ${String(f.n).padStart(2,"0")} →</p></div></a></article>
     <aside class="panel" style="margin:0"><h3><span class="accent">FINAL</span> LESSON</h3><p class="serif" style="color:#FFE3B3">“${esc(f.final)}”</p>
       <p style="margin-top:14px"><b style="color:#fff">Central character:</b> ${esc(f.who)}</p>
       <p><b style="color:#fff">Key takeaway:</b> ${esc(f.lessons[0])}</p>
       <a class="btn btn-gold" href="#/lesson/${f.n}" style="margin-top:8px">Open the Chapter</a></aside>
   </div>
 </div></section>

 <section style="padding-top:0"><div class="wrap">
   <div class="spread reveal"><div class="sec-head" style="margin-bottom:0"><p class="kicker">02 · Character files</p><h2>PSYCHOLOGICAL <span class="accent">PROFILES</span></h2><p>The six founding files. Interpretations of fictional behaviour — never diagnoses.</p></div>
   <a class="btn btn-ghost" href="#/characters">All 52 Files</a></div>
   <div class="grid grid-3" style="margin-top:36px">${core.map(charCard).join("")}</div>
 </div></section>

 <section style="padding-top:0"><div class="wrap">
   <div class="spread reveal"><div class="sec-head" style="margin-bottom:0"><p class="kicker gold">03 · The curriculum</p><h2>THIRTY LESSONS FROM <span class="accent">THIRTY FILMS</span></h2><p>Each chapter: introduction, character analysis, psychology, philosophy, moral conflict, emotional moments, real-life application, reflection and exercise.</p></div>
   <a class="btn btn-ghost" href="#/lessons">Browse All 30</a></div>
   <div class="grid grid-3" style="margin-top:36px">${window.LESSONS.slice(0,6).map(lessonCard).join("")}</div>
 </div></section>

 <section class="bright"><div class="wrap">
   <div class="sec-head reveal"><p class="kicker">04 · Beneath the powers</p><h2>THE PSYCHOLOGY BEHIND <span style="color:var(--red)">THE HEROES</span></h2><p>Emotional intelligence, attachment, cognition, personality, social influence, trauma and resilience — explained accurately, illustrated honestly.</p></div>
   <div class="grid grid-3">${window.PSYCHOLOGY.slice(0,3).map(p=>`
     <article class="holo-card reveal"><a class="card-link" href="#/psychology">
      <span class="emblem" style="background:${p.color}">${esc(p.icon)}</span><h3>${esc(p.name)}</h3><p>${esc(p.intro.slice(0,180))}…</p>
      <p style="color:var(--blue);font-family:var(--grotesk);font-size:.82rem">ENTER THE LAB →</p></a></article>`).join("")}
   </div>
   <div style="margin-top:26px;display:flex;gap:12px;flex-wrap:wrap" class="reveal">
     <a class="btn btn-red" href="#/psychology">Emotional Intelligence Laboratory</a>
     <a class="btn btn-ghost" style="color:#13233C;border-color:#9FB0C6" href="#/philosophy">Philosophy Archive</a>
     <a class="btn btn-ghost" style="color:#13233C;border-color:#9FB0C6" href="#/gentleman">The Gentleman's Code</a>
   </div>
 </div></section>

 <section><div class="wrap">
   <div class="sec-head reveal"><p class="kicker">05 · Justice &amp; leadership</p><h2>LEADERSHIP AND <span class="accent">RESPONSIBILITY</span></h2><p>Steve's integrity, T'Challa's dignified listening, Tony's hard-won accountability — codified in The Gentleman's Code for people without super-soldier serum.</p></div>
   <div class="grid grid-3">${window.GENTLEMAN.slice(0,3).map(g=>`
     <article class="holo-card reveal"><a class="card-link" href="#/gentleman">
      <span class="emblem" style="background:${g.color}">${esc(g.icon)}</span><div class="kicker" style="margin-top:14px">${esc(g.virtue)}</div>
      <h3>${esc(g.principle)}</h3><p>${esc(g.points[0])} ${esc(g.points[1])} ${esc(g.points[2])}</p></a></article>`).join("")}
   </div>
 </div></section>

 <section style="padding-top:0"><div class="wrap">
   <div class="two-col reveal" style="align-items:stretch">
     <div class="panel" style="margin:0"><p class="kicker red">06 · No easy answers</p><h3 style="margin-top:10px">THE SOKOVIA <span class="accent">ACCORDS</span></h3>
       <p>Should superheroes accept government oversight? Accountability and institutional oversight are necessary — <em>and</em> conscience cannot be surrendered to authority. Argue it properly in the simulator: stakeholders, values, consequences, reasoning.</p>
       <a class="btn btn-red" href="#/dilemmas?id=sokovia-accords" style="margin-top:10px">Enter the Dilemma</a></div>
     <div class="panel" style="margin:0"><p class="kicker gold">07 · Your story starts here</p><h3 style="margin-top:10px">BECOME YOUR <span class="accent">OWN HERO</span></h3>
       <div class="tagrow">${window.HERO_WITHIN.slice(0,5).map(h=>`<span class="chip gold">${esc(h.name)}</span>`).join("")}<span class="chip">+5 more</span></div>
       <p>Ten daily practices translated from fictional arcs into real behaviour: courage, responsibility, discipline, compassion, humility, integrity, emotional intelligence, leadership, resilience, self-respect.</p>
       <a class="btn btn-ghost" href="#/challenge" style="margin-top:6px">Today's Challenge</a>
       <a class="btn btn-ghost" href="#/dashboard" style="margin-top:6px">My Development</a></div>
   </div>
 </div></section>`;
}

/* ---------- LESSONS ---------- */
function viewLessons(){
 return `${pageHero("The Curriculum · 2008 — 2023","THIRTY LESSONS FROM <span class='accent'>THIRTY FILMS</span>","Not plot summaries — psychological and philosophical chapters. Each contains a movie introduction, character analysis, psychological interpretation, philosophical lesson, emotional moments, moral dilemmas, practical applications, reflection questions, a personal exercise, and a final lesson.")}
 <section style="padding-top:36px"><div class="wrap">
  <div class="toolbar">
    <input class="input" id="lessonSearch" type="search" placeholder="Search films, characters, themes, concepts…" aria-label="Search lessons">
    <select class="input" id="lessonFilter" aria-label="Filter lessons"><option value="">All themes</option>
      ${[...new Set(window.LESSONS.map(l=>l.who))].slice(0,40).map(w=>`<option>${esc(w)}</option>`).join("")}</select>
    <span class="chip" id="lessonCount">${window.LESSONS.length} chapters</span>
  </div>
  <div class="grid grid-3" id="lessonGrid">${window.LESSONS.map(lessonCard).join("")}</div>
  <div class="empty" id="lessonEmpty" hidden>No chapter matches that search. Try a hero, a concept like “grief”, or clear the filters.</div>
 </div></section>`;
}
function bindLessons(){
 const q=$("#lessonSearch"), sel=$("#lessonFilter");
 function apply(){
   const term=(q.value||"").toLowerCase(), who=sel.value;
   let shown=0;
   $$("#lessonGrid article").forEach((card,i)=>{
     const l=window.LESSONS[i];
     const hay=[l.title,l.who,l.theme,l.year,l.psych.join(" "),l.lessons.join(" "),l.philosophy].join(" ").toLowerCase();
     const ok=(!term||hay.includes(term))&&(!who||l.who===who);
     card.style.display=ok?"":"none"; if(ok)shown++;
   });
   $("#lessonCount").textContent=shown+" chapter"+(shown===1?"":"s");
   $("#lessonEmpty").hidden=shown>0; bindReveal();
 }
 q.addEventListener("input",apply); sel.addEventListener("change",apply);
}
function viewLesson(n){
 const l=lessonByN(n); if(!l) return `<section><div class="wrap"><div class="empty">Chapter not found. <a href="#/lessons">Return to the 30 Lessons</a></div></div></section>`;
 const done=store.lessons.includes(l.n);
 const prev=l.n>1?window.LESSONS[l.n-2]:null, next=l.n<30?window.LESSONS[l.n]:null;
 return `
 <header class="detail-head"><div class="wrap">
   <p class="breadcrumb"><a href="#/">Home</a> · <a href="#/lessons">The 30 Lessons</a> · Lesson ${String(l.n).padStart(2,"0")}</p>
   <div class="kicker" style="margin-top:18px">Lesson ${String(l.n).padStart(2,"0")} · ${l.year} · ${esc(l.who)}</div>
   <h1>${esc(l.title)}</h1><p class="serif" style="max-width:820px;color:#FFE3B3">${esc(l.theme)}</p>
   <div class="tagrow"><span class="chip red">${esc(l.who)}</span>${l.psych.map(p=>`<span class="chip">${esc(p)}</span>`).join("")}</div>
 </div></header>
 <section style="padding-top:36px"><div class="wrap"><div class="two-col">
  <div>
   <article class="panel"><h3>MOVIE <span class="accent">INTRODUCTION</span></h3><p>${esc(l.intro)}</p></article>
   <article class="panel"><h3>CHARACTER <span class="accent">BACKGROUND &amp; DEVELOPMENT</span></h3><p>${esc(l.developments)}</p>
     <p style="margin-top:10px"><b style="color:#fff">Central character:</b> ${esc(l.who)}. Their contradictions are part of the lesson — no hero here is a flawless moral authority.</p></article>
   <article class="panel"><h3>LESSONS <span class="accent">EXTRACTED</span></h3><ol class="reflection">${l.lessons.map(x=>`<li>${esc(x)}</li>`).join("")}</ol></article>
   <article class="panel"><h3>PSYCHOLOGICAL <span class="accent">ANALYSIS</span></h3>
     <p>Concepts at work in this chapter — interpretations of fictional behaviour, useful as lenses on real life:</p>
     <div class="tagrow">${l.psych.map(p=>`<span class="chip">${esc(p)}</span>`).join("")}</div>
     <p>Read the <a href="#/psychology" style="color:var(--cyan)">Psychology Lab</a> entries for the underlying science, its evidence, and its limits.</p></article>
   <article class="panel"><h3>PHILOSOPHICAL <span class="accent">ANALYSIS</span></h3><p>${esc(l.philosophy)}</p><p><a href="#/philosophy" style="color:var(--cyan)">Explore the Philosophy Archive →</a></p></article>
   <article class="panel"><h3>MORAL <span class="accent">CONFLICT</span></h3><p>${esc(l.dilemma)}</p><p><a href="#/dilemmas" style="color:var(--cyan)">Test it in the Moral Dilemma Simulator →</a></p></article>
   <article class="panel"><h3>IMPORTANT EMOTIONAL <span class="accent">MOMENTS</span></h3><p class="serif" style="color:#DCE6F5">${esc(l.moments)}</p></article>
  </div>
  <aside>
   <article class="panel"><h3>REAL-LIFE <span class="accent">APPLICATION</span></h3><p>${esc(l.application)}</p></article>
   <article class="panel"><h3>REFLECTION <span class="accent">QUESTIONS</span></h3>
     ${l.reflections.map((r,i)=>`<label class="checkline"><input type="checkbox" class="refl-check" data-i="${i}"><span>${esc(r)}</span></label>`).join("")}
     <p class="small" id="reflStatus">Tick each question as you genuinely consider it.</p></article>
   <article class="panel"><h3>PERSONAL DEVELOPMENT <span class="accent">EXERCISE</span></h3><p>${esc(l.exercise)}</p></article>
   <article class="panel"><h3>KEY <span class="accent">TAKEAWAYS</span></h3><ul>${l.lessons.slice(0,3).map(x=>`<li>${esc(x)}</li>`).join("")}</ul></article>
   <div class="final-box" style="margin-top:0"><p class="kicker gold">Final Lesson · ${String(l.n).padStart(2,"0")}</p><p class="serif">“${esc(l.final)}”</p></div>
   ${done?'<div class="done-banner">✓ Chapter completed — recorded in My Development.</div>':""}
   <button class="btn ${done?"btn-ghost":"btn-red"}" id="completeBtn" style="width:100%;justify-content:center">${done?"Completed — tap to undo":"Mark Chapter Complete"}</button>
   <div class="toc"><a href="#/lessons">All Lessons</a><a href="#/timeline">Timeline</a><a href="#/characters">Characters</a></div>
  </aside>
 </div>
 <nav class="spread" style="margin-top:34px" aria-label="Lesson navigation">
   ${prev?`<a class="btn btn-ghost" href="#/lesson/${prev.n}">← ${esc(prev.title)}</a>`:"<span></span>"}
   ${next?`<a class="btn btn-ghost" href="#/lesson/${next.n}">${esc(next.title)} →</a>`:"<span></span>"}
 </nav>
 </div></section>`;
}
function bindLesson(l){
 const btn=$("#completeBtn");
 btn.addEventListener("click",()=>{
   const i=store.lessons.indexOf(l.n);
   if(i>=0){ store.lessons.splice(i,1); toast("Completion removed."); }
   else{ store.lessons.push(l.n); toast("Chapter "+String(l.n).padStart(2,"0")+" complete. Progress saved in My Development."); }
   save(); location.hash="#/lesson/"+l.n; setTimeout(()=>window.scrollTo({top:0,behavior:REDUCED?"auto":"smooth"}),30);
 });
 $$(".refl-check").forEach(cb=>cb.addEventListener("change",()=>{
   const all=$$(".refl-check"); const done=all.filter(c=>c.checked).length;
   $("#reflStatus").textContent=done+" of "+all.length+" questions considered."+(done===all.length?" Good. Take the exercise seriously now.":"");
 }));
}

/* ---------- CHARACTERS ---------- */
const GROUPS=["Avengers","Guardians","Spider-Man","Wakanda","Other Heroes","Antagonists"];
function viewCharacters(params){
 const group=params.get("group")||"";
 return `${pageHero("Character Files · Psychological Intelligence Reports","THE CHARACTER <span class='accent'>ARCHIVE</span>","Every profile explores background, personality, motivations, psychological conflicts, emotional development, relationships, decisions, moral strengths and weaknesses, life lessons and practical applications. Interpretations of fictional behaviour — never diagnoses.")}
 <section style="padding-top:32px"><div class="wrap">
  <div class="toolbar" id="charFilters">
    <button class="filter-btn ${!group?"active":""}" data-group="">All Files</button>
    ${GROUPS.map(g=>`<button class="filter-btn ${group===g?"active":""}" data-group="${esc(g)}">${esc(g)}</button>`).join("")}
  </div>
  <div class="toolbar"><input class="input" id="charSearch" type="search" placeholder="Search a name, virtue, conflict or lesson…" aria-label="Search characters"><span class="chip" id="charCount"></span></div>
  <div class="grid grid-3" id="charGrid"></div>
  <div class="empty" id="charEmpty" hidden>No file matches. Try “grief”, “integrity”, or another name.</div>
 </div></section>`;
}
function bindCharacters(initialGroup){
 let group=initialGroup||"";
 function apply(){
   const term=($("#charSearch").value||"").toLowerCase();
   const list=window.CHARACTERS.filter(c=>{
     const hay=[c.name,c.title,c.group,c.lesson,c.explore.join(" "),c.background,c.conflicts,c.development].join(" ").toLowerCase();
     return (!group||c.group===group)&&(!term||hay.includes(term));
   });
   $("#charGrid").innerHTML=list.length?list.map(charCard).join(""):'<div></div>';
   $("#charCount").textContent=list.length+" file"+(list.length===1?"":"s");
   $("#charEmpty").hidden=list.length>0;
   $$("#charFilters .filter-btn").forEach(b=>b.classList.toggle("active",b.dataset.group===group));
   bindReveal();
 }
 $$("#charFilters .filter-btn").forEach(b=>b.addEventListener("click",()=>{group=b.dataset.group; apply();}));
 $("#charSearch").addEventListener("input",apply);
 apply();
}
function viewCharacter(id){
 const c=byId(window.CHARACTERS,id);
 if(!c) return `<section><div class="wrap"><div class="empty">File not found. <a href="#/characters">Return to Character Files</a></div></div></section>`;
 const studied=store.characters.includes(c.id);
 const related=window.CHARACTERS.filter(x=>x.group===c.group&&x.id!==c.id).slice(0,3);
 const sec=(t,b)=>`<article class="panel"><h3>${t}</h3>${typeof b==="string"?`<p>${esc(b)}</p>`:`<ul>${b.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`}</article>`;
 return `
 <header class="detail-head"><div class="wrap">
  <p class="breadcrumb"><a href="#/characters">Character Files</a> · <a href="#/characters?group=${encodeURIComponent(c.group)}">${esc(c.group)}</a> · ${esc(c.name)}</p>
  <div class="row" style="margin-top:22px"><span class="emblem" style="background:${c.color};width:92px;height:92px;font-size:2.2rem">${esc(c.symbol||initials(c.name))}</span>
   <div><div class="kicker">${esc(c.group)} · Psychological Profile</div><h1 style="font-size:clamp(2.4rem,6vw,4rem)">${esc(c.name).toUpperCase()}</h1><p class="serif" style="color:#FFE3B3;margin:0">${esc(c.title)}</p></div></div>
  <div class="tagrow">${c.explore.map(t=>`<span class="chip">${esc(t)}</span>`).join("")}</div>
 </div></header>
 <section style="padding-top:36px"><div class="wrap">
  <div class="final-box"><p class="kicker gold">Central Lesson</p><p class="serif">“${esc(c.lesson)}”</p></div>
  <div class="two-col"><div>
    ${sec("1 · BACKGROUND",c.background)}
    ${sec("2 · PERSONALITY",c.personality)}
    ${sec("3 · MOTIVATIONS",c.motivations)}
    ${sec("4 · PSYCHOLOGICAL CONFLICTS",c.conflicts)}
    ${sec("5 · EMOTIONAL DEVELOPMENT",c.development)}
  </div><aside>
    ${sec("6 · RELATIONSHIPS",c.relationships)}
    ${sec("7 · IMPORTANT DECISIONS",c.decisions)}
    ${sec("8 · MORAL STRENGTHS",c.strengths)}
    ${sec("9 · MORAL WEAKNESSES",c.weaknesses)}
    ${sec("10 · LIFE LESSONS &amp; PRACTICAL APPLICATIONS",c.practical)}
    ${studied?'<div class="done-banner">✓ Case studied — recorded in My Development.</div>':""}
    <button class="btn ${studied?"btn-ghost":"btn-red"}" id="studyBtn" style="width:100%;justify-content:center">${studied?"Studied — tap to undo":"Mark Case Studied"}</button>
    <p class="small" style="margin-top:12px">An interpretation of fictional behaviour, offered for reflection — not a diagnosis of any real person.</p>
  </aside></div>
  ${related.length?`<h2 style="font-family:var(--bebas);font-size:2.2rem;margin:36px 0 18px">MORE FROM <span style="color:var(--red)">${esc(c.group.toUpperCase())}</span></h2><div class="grid grid-3">${related.map(charCard).join("")}</div>`:""}
 </div></section>`;
}
function bindCharacter(c){
 const btn=$("#studyBtn"); if(!btn) return;
 btn.addEventListener("click",()=>{
   const i=store.characters.indexOf(c.id);
   if(i>=0){store.characters.splice(i,1); toast("Study mark removed.");} else {store.characters.push(c.id); toast(c.name+" case studied. Saved to My Development.");}
   save(); location.hash="#/character/"+c.id;
 });
}

/* ---------- PSYCHOLOGY ---------- */
function viewPsychology(){
 return `${pageHero("The Psychology Laboratory","UNDERSTANDING THE <span class='accent'>MIND</span>","Six libraries: emotional intelligence, attachment, cognition, personality, social psychology, trauma &amp; resilience. Each entry introduces the science accurately, maps a Marvel illustration, states its limitations, and ends with a real-world exercise. No fictional character is a validated case study.")}
 <section style="padding-top:36px"><div class="wrap">
  ${window.PSYCHOLOGY.map(p=>`
  <article class="panel reveal" style="margin-bottom:26px">
    <div class="row"><span class="emblem" style="background:${p.color}">${esc(p.icon)}</span><div><h3 style="margin:0;font-size:2rem">${esc(p.name).toUpperCase()}</h3></div></div>
    <p style="margin-top:16px">${esc(p.intro)}</p>
    <div class="grid grid-2" style="margin-top:8px">${p.concepts.map(cn=>`
      <div style="background:rgba(255,255,255,.04);border:1px solid var(--line);border-radius:14px;padding:18px">
        <b style="color:var(--cyan);font-family:var(--oswald);letter-spacing:.05em">${esc(cn.term)}</b>
        <p style="margin:8px 0">${esc(cn.def)}</p>
        <p class="small" style="margin:0"><b style="color:var(--gold)">Marvel illustration:</b> ${esc(cn.marvel)}</p>
      </div>`).join("")}</div>
    <p style="margin-top:16px"><b style="color:#fff">Limitations:</b> ${esc(p.limits)}</p>
    <p><b style="color:#fff">Real-world application:</b> ${esc(p.application)}</p>
    <div class="sunday-note"><b>Reflection exercise —</b> ${esc(p.exercise)}</div>
  </article>`).join("")}
 </div></section>`;
}

/* ---------- PHILOSOPHY ---------- */
function viewPhilosophy(){
 return `${pageHero("The Philosophy Archive","GREAT QUESTIONS, <span class='accent'>CINEMATIC BATTLEGROUNDS</span>","Stoicism, existentialism, utilitarianism, deontology, virtue ethics and humanism — explored through the MCU's moral collisions, with the reasoning made explicit rather than assumed.")}
 <section style="padding-top:36px"><div class="wrap"><div class="grid grid-2">
  ${window.PHILOSOPHY.map((p,i)=>`
  <article class="holo-card reveal">
    <div class="principle-num">${String(i+1).padStart(2,"0")} · ${esc(p.characters)}</div>
    <h3 style="font-family:var(--bebas);font-size:2.1rem;margin-top:8px">${esc(p.name).toUpperCase()}</h3>
    <p class="serif" style="color:#FFE3B3;margin-bottom:12px">“${esc(p.question)}”</p>
    <ul style="padding-left:20px;color:var(--muted);margin:0 0 12px">${p.points.map(x=>`<li style="margin-bottom:7px">${esc(x)}</li>`).join("")}</ul>
    <p><b style="color:var(--cyan)">In the films:</b> ${esc(p.marvel)}</p>
    <p><b style="color:var(--gold)">Practice:</b> ${esc(p.practice)}</p>
  </article>`).join("")}
 </div></div></section>`;
}

/* ---------- GENTLEMAN'S CODE ---------- */
function viewGentleman(){
 return `${pageHero("A Code for Character","THE GENTLEMAN'S <span class='accent'>CODE</span>","The qualities of a principled, emotionally mature gentleman — distilled from different characters, none of them blindly glorified. Seven principles, practised daily.")}
 <section style="padding-top:36px"><div class="wrap">
  <div class="grid grid-3">${window.GENTLEMAN.map((g,i)=>`
   <article class="holo-card reveal"><span class="corner tl"></span><span class="corner tr"></span>
     <span class="emblem" style="background:${g.color}">${esc(g.icon)}</span>
     <div class="principle-num" style="margin-top:14px">PRINCIPLE ${String(i+1).padStart(2,"0")} · ${esc(g.virtue).toUpperCase()}</div>
     <h3>${esc(g.principle)}</h3>
     <ul style="padding-left:20px;color:var(--muted);margin:0">${g.points.map(p=>`<li style="margin-bottom:6px">${esc(p)}</li>`).join("")}</ul>
   </article>`).join("")}
   <article class="holo-card reveal" style="border-style:dashed;border-color:rgba(245,176,65,.5)">
     <div class="principle-num">THE DISTINCTION THAT MATTERS</div><h3>NOT TOUGHNESS. CHARACTER.</h3>
     <p>A gentleman is <b>not</b> someone who suppresses emotions, dominates others, constantly demonstrates toughness, or demands respect.</p>
     <p>A gentleman demonstrates self-respect, respect for others, emotional regulation, honesty, reliability, courage, compassion, humility, accountability — and boundaries.</p>
   </article>
  </div>
  <div class="final-box reveal"><p class="kicker gold">The Code, in one line</p><p class="serif">Strength without compassion is intimidation. Intelligence without responsibility is dangerous. Ambition without integrity is destructive. Confidence without humility is arrogance. And power without character is meaningless.</p></div>
 </div></section>`;
}

/* ---------- DILEMMAS ---------- */
function scoreReasoning(text,d){
 const t=" "+text.toLowerCase()+" ";
 let words=text.trim()?text.trim().split(/\s+/).length:0;
 const stakeHit=d.stakeholders.filter(s=>s.split(" ").some(w=>w.length>4&&t.includes(w.toLowerCase()))).length;
 const values=["accountab","conscience","dignity","harm","freedom","autonomy","safety","justice","loyalty","compassion","responsibility","integrity","consent","consequence"];
 const valHit=values.filter(v=>t.includes(v)).length;
 const consHit=["because","if ","then","risk","cost","lead","result","harm","suffer","protect","prevent","fail"].filter(v=>t.includes(v)).length;
 const counterHit=["however","but ","other side","opponent","conversely","although","yet "].filter(v=>t.includes(v)).length;
 const depth = Math.min(40, words*0.45);
 const stakes = Math.min(25, stakeHit*9);
 const valuesS = Math.min(20, valHit*5);
 const conseq = Math.min(15, consHit*3+counterHit*3);
 const total=Math.round(depth+stakes+valuesS+conseq);
 return {total,depth:Math.round(depth),stakes,values:valuesS,consequences:conseq/1,words,
   feedback:[
     words<25?"Your reasoning is very brief. Add the stakes, the values in tension, and at least one consequence of each choice.":words<60?"A solid start. Strengthen it by naming stakeholders explicitly and steel-manning the other side.":"Well-developed reasoning — length is working for you here.",
     stakeHit===0?"No stakeholder is named. Who is affected, and how? People, not abstractions, pay for principles.":"Good — you are reasoning about actual people, not only positions.",
     valHit<2?"Name the competing values (accountability, autonomy, dignity, safety…) so your trade-off is visible.":"Your values are visible. That makes your reasoning auditable — a virtue in itself.",
     counterHit===0?"You haven't engaged the opposing argument. One sentence against yourself would strengthen, not weaken, your case.":"You engaged a counter-consideration. That is intellectual honesty, scored."
   ]};
}
function viewDilemmas(params){
 const sel=params.get("id")||"sokovia-accords";
 const d=byId(window.DILEMMAS,sel)||window.DILEMMAS[0];
 const saved=store.dilemmas[d.id]||{};
 return `${pageHero("Interactive Simulator","MORAL <span class='accent'>DILEMMAS</span>","No simplistic correct answers here. Examine the situation, identify stakeholders, weigh competing values, evaluate consequences, choose, defend your reasoning — and explore the philosophy underneath. We evaluate the <b>quality of your reasoning</b>, never conformity.")}
 <section style="padding-top:30px"><div class="wrap">
  <div class="toolbar">${window.DILEMMAS.map(x=>`<a class="filter-btn ${x.id===d.id?"active":""}" href="#/dilemmas?id=${x.id}" style="text-decoration:none">${esc(x.title)}</a>`).join("")}</div>
  <article class="panel reveal" id="dilemmaPanel">
    <p class="kicker red">Dilemma · ${esc(d.title)}</p>
    <h3 style="font-size:2.2rem;margin-top:8px">${esc(d.sub)}</h3>
    <p style="margin-top:12px">${esc(d.situation)}</p>
    <p><b style="color:#fff">Stakeholders:</b> ${d.stakeholders.map(esc).join(" · ")}</p>
    <div class="vs-grid">
      <div class="side-card a"><div class="kicker">Perspective A</div><h3>${esc(d.a.label.replace(/^Perspective [AB] — /,""))}</h3><p>${esc(d.a.argument)}</p>
        <b style="color:var(--cyan)">Competing values</b><ul>${d.a.values.map(v=>`<li>${esc(v)}</li>`).join("")}</ul>
        <b style="color:var(--cyan)">Likely consequences</b><ul>${d.a.consequences.map(v=>`<li>${esc(v)}</li>`).join("")}</ul>
        <button class="btn btn-ghost choice-btn ${saved.choice==="A"?"picked":""}" data-choice="A">Choose Perspective A</button></div>
      <div class="vs-badge">VS</div>
      <div class="side-card b"><div class="kicker red">Perspective B</div><h3>${esc(d.b.label.replace(/^Perspective [AB] — /,""))}</h3><p>${esc(d.b.argument)}</p>
        <b style="color:#FFB3B6">Competing values</b><ul>${d.b.values.map(v=>`<li>${esc(v)}</li>`).join("")}</ul>
        <b style="color:#FFB3B6">Likely consequences</b><ul>${d.b.consequences.map(v=>`<li>${esc(v)}</li>`).join("")}</ul>
        <button class="btn btn-ghost choice-btn ${saved.choice==="B"?"picked":""}" data-choice="B">Choose Perspective B</button></div>
    </div>
    <label for="defence" style="font-family:var(--oswald);letter-spacing:.08em">DEFEND YOUR REASONING</label>
    <p class="small">Name stakeholders, the values in tension, a consequence for each side, and the strongest point against you. ${esc(d.prompt)}</p>
    <textarea class="input" id="defence" placeholder="My position is… because the people affected are… The value I am prioritising is… The cost if I'm wrong is… The strongest counter-argument is…">${esc(saved.reasoning||"")}</textarea>
    <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:16px">
      <button class="btn btn-red" id="evaluateBtn">Evaluate My Reasoning</button>
      <span class="chip gold" id="choiceStatus" style="align-self:center">${saved.choice?("Position: Perspective "+saved.choice):"No position chosen yet"}</span>
    </div>
    <div id="rubricOut"></div>
    <article class="panel" style="margin-top:22px;background:rgba(255,255,255,.03)"><h3>PHILOSOPHICAL <span class="accent">LENSES</span></h3><p>${esc(d.lenses)}</p></article>
  </article>
 </div></section>`;
}
function bindDilemmas(list,current){
 const d=byId(list,current); if(!d) return;
 let choice=(store.dilemmas[d.id]||{}).choice||null;
 $$(".choice-btn").forEach(b=>b.addEventListener("click",()=>{
   choice=b.dataset.choice;
   $$(".choice-btn").forEach(x=>x.classList.toggle("picked",x.dataset.choice===choice));
   $("#choiceStatus").textContent="Position: Perspective "+choice;
   store.dilemmas[d.id]={choice,reasoning:$("#defence").value}; save();
   toast("Position recorded: Perspective "+choice+". Now defend it below.");
 }));
 $("#evaluateBtn").addEventListener("click",()=>{
   const txt=$("#defence").value;
   const r=scoreReasoning(txt,d);
   store.dilemmas[d.id]={choice:choice||"-",reasoning:txt,score:r.total,evaluated:true}; save();
   $("#rubricOut").innerHTML=`
    <div class="rubric" role="status" aria-label="Reasoning evaluation">
      <div><b>${r.total}<small style="font-size:1rem;color:var(--muted)">/100</small></b><span>Reasoning Quality</span></div>
      <div><b>${r.depth}</b><span>Development · ${r.words} words</span></div>
      <div><b>${r.stakes}</b><span>Stakeholders</span></div>
      <div><b>${r.values + r.consequences}</b><span>Values &amp; Consequences</span></div>
    </div>
    <div class="done-banner" style="margin-top:0"><b>Assessment note:</b> this evaluates how completely you reasoned — stakeholders named, values weighed, consequences traced, objections faced — never which side you chose. ${r.feedback.map(esc).join(" ")}</div>`;
   toast("Dilemma explored. Reasoning quality: "+r.total+"/100. Saved to My Development.");
 });
}

/* ---------- RELATIONSHIPS ---------- */
function viewRelationships(){
 return `${pageHero("Relationship Explorer","HOW PEOPLE <span class='accent'>SHAPE</span> EACH OTHER","Psychological dynamics between characters: trust, identity, mentorship, rivalry, chosen family. Each pairing shows how both people change the other.")}
 <section style="padding-top:36px"><div class="wrap"><div class="grid grid-2">
  ${window.RELATIONSHIPS.map(r=>`
  <article class="holo-card reveal">
    <div class="rel-pair">${r.pair.map(n=>{const c=window.CHARACTERS.find(x=>x.name===n);return c?`<a href="#/character/${c.id}" style="text-decoration:none" aria-label="Open ${esc(n)} file"><span class="emblem sm" style="background:${c.color}">${esc(c.symbol||initials(n))}</span></a>`:""}).join('<span class="versus">&amp;</span>')}
      <div><div class="kicker" style="font-size:.62rem">${esc(r.title)}</div><h3 style="margin:4px 0 0">${r.pair.map(esc).join(" &amp; ")}</h3></div></div>
    <div class="tagrow">${r.dynamics.map(x=>`<span class="chip">${esc(x)}</span>`).join("")}</div>
    <p>${esc(r.body)}</p><p><b style="color:var(--gold)">Mutual influence:</b> ${esc(r.influence)}</p>
  </article>`).join("")}
 </div></div></section>`;
}

/* ---------- MOMENTS ---------- */
function viewMoments(){
 return `${pageHero("Cinematic Moments Archive","SCENES THAT <span class='accent'>TEACH</span>","Important moments with context, emotional significance, psychological interpretation, philosophical meaning and a practical lesson. Original descriptions — no reproduced dialogue or footage.")}
 <section style="padding-top:36px"><div class="wrap"><div class="grid grid-2">
  ${window.MOMENTS.map((m,i)=>`
  <article class="holo-card reveal"><div class="moment-num">${String(i+1).padStart(2,"0")}</div>
    <div class="kicker" style="margin-top:6px">${esc(m.movie)} · ${esc(m.who)}</div>
    <h3 style="margin-top:6px">${esc(m.title)}</h3>
    <p><b style="color:#fff">Context:</b> ${esc(m.context)}</p>
    <p><b style="color:#fff">Emotional significance:</b> ${esc(m.emotion)}</p>
    <p><b style="color:var(--cyan)">Psychology:</b> ${esc(m.psych)}</p>
    <p><b style="color:var(--gold)">Philosophy:</b> ${esc(m.philosophy)}</p>
    <div class="sunday-note" style="margin-top:6px"><b>Practical lesson:</b> ${esc(m.lesson)}</div>
  </article>`).join("")}
 </div></div></section>`;
}

/* ---------- TIMELINE ---------- */
function viewTimeline(){
 return `${pageHero("The Avengers Timeline","THIRTY FILMS, <span class='accent'>IN ORDER</span>","2008–2023 chronologically. Filter by character, theme, psychological concept or moral lesson — every entry opens its full chapter.")}
 <section style="padding-top:32px"><div class="wrap">
  <div class="toolbar">
   <input class="input" id="tlSearch" type="search" placeholder="Filter by character, theme, concept, lesson… (e.g. grief, Steve Rogers, humility)" aria-label="Filter timeline">
   <span class="chip" id="tlCount"></span>
  </div>
  <div class="timeline" id="tlList"></div>
  <div class="empty" id="tlEmpty" hidden>No film matches that filter.</div>
 </div></section>`;
}
function bindTimeline(){
 function apply(){
  const term=($("#tlSearch").value||"").toLowerCase();
  const list=window.LESSONS.filter(l=>{
    const hay=[l.title,l.who,l.theme,l.year,l.psych.join(" "),l.lessons.join(" "),l.philosophy,l.final].join(" ").toLowerCase();
    return !term||hay.includes(term);
  });
  $("#tlList").innerHTML=list.map(l=>`
   <div class="tl-item"><span class="tl-dot"></span>
    <a class="tl-card" href="#/lesson/${l.n}">
     <div class="spread"><div><span class="chip gold">${l.year}</span> <span class="chip red">Lesson ${String(l.n).padStart(2,"0")}</span>
      <h3 style="font-family:var(--bebas);font-size:1.7rem;margin:8px 0 2px">${esc(l.title)}</h3>
      <div class="small">${esc(l.theme)} · ${esc(l.who)}</div></div>
      <span class="emblem sm" style="background:${l.grad}">${esc(l.symbol)}</span></div>
     <p style="color:var(--muted);margin:10px 0 0">${esc(l.lessons[0])}</p>
     <div class="tagrow">${l.psych.slice(0,3).map(p=>`<span class="chip">${esc(p)}</span>`).join("")}</div>
    </a></div>`).join("");
  $("#tlCount").textContent=list.length+" film"+(list.length===1?"":"s");
  $("#tlEmpty").hidden=list.length>0;
 }
 $("#tlSearch").addEventListener("input",apply); apply();
}

/* ---------- HERO WITHIN + DAILY CHALLENGE ---------- */
function viewChallenge(){
 const todayIdx=(new Date().getDay()+6)%7;
 return `${pageHero("The Hero Within · Personal Development","THE DAILY HERO <span class='accent'>CHALLENGE</span>","Fiction becomes behaviour here. One practice per weekday — courage Monday to reflection Sunday. Record today's reflection; it is stored privately in your browser and counted in My Development.")}
 <section style="padding-top:32px"><div class="wrap">
  <div class="grid grid-3">${window.DAILY.map((d,i)=>`
   <article class="holo-card day-card reveal ${i===todayIdx?"today":""}">
     <div class="day-name" style="color:${i===todayIdx?"var(--gold)":"#fff"}">${esc(d.day.toUpperCase())}${i===todayIdx?' <span class="chip gold">Today</span>':""}</div>
     <div class="kicker" style="margin:6px 0">${esc(d.virtue)}</div>
     <p style="color:#FFE3B3" class="serif">${esc(d.prompt)}</p><p>${esc(d.action)}</p>
     <button class="btn btn-ghost reflect-btn" data-day="${i}" style="margin-top:6px">Reflect on ${esc(d.day)}</button>
   </article>`).join("")}
  </div>
  <article class="panel reveal" id="reflectPanel" style="margin-top:28px">
    <h3 id="reflectTitle">REFLECTION <span class="accent">JOURNAL</span></h3>
    <p class="small" id="reflectHint">Choose a day above, then write honestly. Entries appear in My Development.</p>
    <textarea class="input" id="reflectText" placeholder="What did I do? What did I avoid? What did it teach me about my character?"></textarea>
    <button class="btn btn-red" id="saveReflect" style="margin-top:14px">Save Reflection</button>
  </article>
  <h3 style="font-family:var(--bebas);font-size:2.2rem;margin:44px 0 8px">THE HERO <span style="color:var(--red)">WITHIN</span></h3>
  <p class="muted" style="max-width:780px;margin-bottom:24px">The ten practices behind the week — translate any fictional lesson into one of these, daily.</p>
  <div class="grid grid-2">${window.HERO_WITHIN.map((h,i)=>`
   <article class="holo-card reveal"><div class="principle-num">PRACTICE ${String(i+1).padStart(2,"0")}</div>
     <h3>${esc(h.name).toUpperCase()}</h3><p style="color:#FFE3B3" class="serif">${esc(h.practice)}</p><p>${esc(h.detail)}</p>
     <button class="btn btn-ghost practice-btn" data-name="${esc(h.name)}" style="margin-top:6px">Log Today's Practice</button></article>`).join("")}
  </div>
 </div></section>`;
}
function bindChallenge(){
 let dayIdx=(new Date().getDay()+6)%7;
 const label=()=>window.DAILY[dayIdx].day+" — "+window.DAILY[dayIdx].virtue;
 $$(".reflect-btn").forEach(b=>b.addEventListener("click",()=>{
   dayIdx=Number(b.dataset.day);
   $("#reflectHint").textContent=label()+": "+window.DAILY[dayIdx].prompt;
   $("#reflectText").focus();
   $("#reflectPanel").scrollIntoView({behavior:REDUCED?"auto":"smooth"});
   toast(label()+" selected. Write your reflection below.");
 }));
 $("#saveReflect").addEventListener("click",()=>{
   const txt=$("#reflectText").value.trim(); if(!txt){toast("Write a few honest lines first.");return;}
   const stamp=new Date().toISOString().slice(0,10);
   store.reflections.unshift({date:stamp,source:"Daily Hero Challenge · "+label(),text:txt});
   if(!store.challenges.includes(stamp+"|"+dayIdx)) store.challenges.push(stamp+"|"+dayIdx);
   save(); $("#reflectText").value=""; toast("Reflection saved. Recorded in My Development.");
 });
 $$(".practice-btn").forEach(b=>b.addEventListener("click",()=>{
   const stamp=new Date().toISOString().slice(0,10)+"|"+b.dataset.name;
   if(!store.practices.includes(stamp)) store.practices.push(stamp);
   save(); toast(b.dataset.name+" practice logged for today.");
 }));
}

/* ---------- DASHBOARD ---------- */
const RADAR_DIMS=["Integrity","Courage","Compassion","Discipline","Responsibility","Humility","Emotional awareness","Critical thinking"];
function radarSVG(vals){
 const cx=210,cy=210,R=150,n=RADAR_DIMS.length;
 const pt=(i,r)=>{const a=-Math.PI/2+i*2*Math.PI/n;return [cx+r*Math.cos(a),cy+r*Math.sin(a)];};
 let rings="";
 [0.25,0.5,0.75,1].forEach(f=>{ rings+=`<polygon points="${RADAR_DIMS.map((_,i)=>pt(i,R*f).join(",")).join(" ")}" fill="none" stroke="rgba(66,217,245,${f===1?0.5:0.18})"/>`; });
 let axes="",labels="";
 RADAR_DIMS.forEach((d,i)=>{const [x,y]=pt(i,R); axes+=`<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="rgba(191,199,213,.18)"/>`;
   const [lx,ly]=pt(i,R+26); labels+=`<text x="${lx}" y="${ly}" text-anchor="middle" fill="#9FB0C6" font-family="Space Grotesk" font-size="11">${esc(d)}</text>`;});
 const pts=RADAR_DIMS.map((d,i)=>pt(i,R*(vals[d]||0)/10).join(",")).join(" ");
 const dots=RADAR_DIMS.map((d,i)=>{const [x,y]=pt(i,R*(vals[d]||0)/10);return `<circle cx="${x}" cy="${y}" r="4" fill="#F5B041"/>`}).join("");
 return `<svg viewBox="0 0 420 420" style="width:100%;height:auto" role="img" aria-label="Self-reflection radar chart">${rings}${axes}<polygon points="${pts}" fill="rgba(230,36,41,.28)" stroke="#E62429" stroke-width="2"/>${dots}${labels}</svg>`;
}
function viewDashboard(){
 const dims={}; RADAR_DIMS.forEach(d=>dims[d]=store.radar[d]!=null?store.radar[d]:5);
 const pct=Math.round(store.lessons.length/30*100);
 const dilemmasDone=Object.values(store.dilemmas).filter(x=>x&&x.evaluated).length;
 return `${pageHero("My Development · Local Progress","YOUR <span class='accent'>CHARACTER</span> LEDGER","Courage challenges, responsibilities, reflections, emotional-intelligence exercises, modules, dilemmas, case studies and goals — tracked privately in this browser. A self-reflection mirror, not a measurement of moral worth.")}
 <section style="padding-top:32px"><div class="wrap">
  <div class="stat-grid">
    <div class="stat"><b>${store.lessons.length}<small style="font-size:1.2rem;color:var(--muted)">/30</small></b><span>Lessons Completed</span></div>
    <div class="stat"><b>${store.characters.length}</b><span>Character Studies</span></div>
    <div class="stat"><b>${dilemmasDone}</b><span>Dilemmas Explored</span></div>
    <div class="stat"><b>${new Set(store.challenges.map(x=>x.split("|")[0])).size}</b><span>Challenge Days</span></div>
  </div>
  <div class="panel"><div class="spread"><h3 style="margin:0">COURSE <span class="accent">PROGRESS</span></h3><span class="chip gold">${pct}% of the 30 Lessons</span></div>
    <div class="progress" style="margin-top:16px"><i style="width:${pct}%"></i></div>
    <p class="small" style="margin-top:10px">${store.reflections.length} reflection entries · ${store.practices.length} Hero-Within practices logged · ${Object.keys(store.dilemmas).length} dilemma positions recorded</p></div>
  <div class="two-col">
   <article class="panel"><h3>CHARACTER DEVELOPMENT <span class="accent">RADAR</span></h3>
     <div id="radarBox">${radarSVG(dims)}</div>
     <p class="small">Self-reflection indicators only — adjust honestly after real practice, not wishfully before it. These sliders are not a scientifically validated personality or psychological assessment, and they measure nothing about your moral worth.</p>
     <div id="radarSliders">${RADAR_DIMS.map(d=>`
       <div class="slider-row"><label for="r-${esc(d)}">${esc(d)}</label>
       <input type="range" min="0" max="10" step="1" value="${dims[d]}" id="r-${esc(d)}" data-dim="${esc(d)}" aria-label="${esc(d)} self-rating">
       <output id="o-${esc(d)}">${dims[d]}</output></div>`).join("")}</div>
   </article>
   <aside>
    <article class="panel"><h3>PERSONAL <span class="accent">GOALS</span></h3>
      <div style="display:flex;gap:10px;flex-wrap:wrap"><input class="input" id="goalText" placeholder="e.g. Ask for help once this week" aria-label="New personal goal" style="flex:1;min-width:180px"><button class="btn btn-red" id="addGoal">Add</button></div>
      <div id="goalList" style="margin-top:16px">${store.goals.length?store.goals.map((g,i)=>`
        <div class="goal-item ${g.done?"done":""}"><input type="checkbox" class="goal-check" data-i="${i}" ${g.done?"checked":""} aria-label="Mark goal complete"><span>${esc(g.text)}</span><button class="goal-del" data-i="${i}">Remove</button></div>`).join(""):'<p class="small">No goals yet. Set one responsibility you will actually carry this week.</p>'}</div>
    </article>
    <article class="panel"><h3>REFLECTION <span class="accent">JOURNAL</span></h3>
      <div id="journalList">${store.reflections.length?store.reflections.slice(0,12).map(r=>`<div class="journal-entry"><small>${esc(r.date)} · ${esc(r.source)}</small><p style="margin:6px 0 0">${esc(r.text)}</p></div>`).join(""):'<p class="small">No reflections yet. <a href="#/challenge" style="color:var(--cyan)">Write today\'s Daily Hero reflection →</a></p>'}</div>
    </article>
    <article class="panel"><h3>CONTINUE <span class="accent">THE INITIATIVE</span></h3>
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <a class="btn btn-ghost" href="#/lessons">Lessons</a><a class="btn btn-ghost" href="#/dilemmas">Dilemmas</a>
        <a class="btn btn-ghost" href="#/challenge">Daily Challenge</a><a class="btn btn-red" href="#/characters">Character Files</a>
      </div>
      <button class="btn btn-ghost" id="resetBtn" style="margin-top:16px;color:#FFB3B6;border-color:rgba(230,36,41,.4)">Reset All Local Progress</button>
    </article>
   </aside>
  </div>
 </div></section>`;
}
function bindDashboard(){
 $$("#radarSliders input[type=range]").forEach(inp=>inp.addEventListener("input",()=>{
   const d=inp.dataset.dim; store.radar[d]=Number(inp.value); save();
   $("#o-"+CSS.escape(d)).textContent=inp.value;
   const dims={}; RADAR_DIMS.forEach(x=>dims[x]=store.radar[x]!=null?store.radar[x]:5);
   $("#radarBox").innerHTML=radarSVG(dims);
 }));
 const add=()=>{
   const t=$("#goalText").value.trim(); if(!t) return;
   store.goals.unshift({text:t,done:false}); save(); location.hash="#/dashboard"; setTimeout(()=>window.scrollTo(0,0),20); toast("Goal added to your ledger.");
 };
 $("#addGoal").addEventListener("click",add);
 $("#goalText").addEventListener("keydown",e=>{if(e.key==="Enter")add();});
 $$(".goal-check").forEach(c=>c.addEventListener("change",()=>{store.goals[Number(c.dataset.i)].done=c.checked; save(); location.hash="#/dashboard";}));
 $$(".goal-del").forEach(b=>b.addEventListener("click",()=>{store.goals.splice(Number(b.dataset.i),1); save(); location.hash="#/dashboard";}));
 $("#resetBtn").addEventListener("click",()=>{
   if(!confirm("Reset all local progress (lessons, reflections, goals, radar)?")) return;
   store=Object.assign({},defaults); save(); location.hash="#/dashboard"; toast("Progress reset. A clean ledger — begin again.");
 });
}

/* ---------- ROUTER ---------- */
function parseRoute(){
 const raw=(location.hash||"#/").slice(2); // after #/
 const [path,qs]=raw.split("?");
 const params=new URLSearchParams(qs||"");
 const parts=path.split("/").filter(Boolean);
 return {page:parts[0]||"home",arg:parts[1]||"",params};
}
const NAVMAP={home:"home",lessons:"lessons",lesson:"lessons",characters:"characters",character:"characters",psychology:"psychology",philosophy:"philosophy",gentleman:"gentleman",dilemmas:"dilemmas",relationships:"relationships",moments:"moments",timeline:"timeline",challenge:"challenge",dashboard:"dashboard"};
function render(){
 const {page,arg,params}=parseRoute();
 const app=$("#app");
 let html="";
 if(page==="home") html=viewHome();
 else if(page==="lessons"){ html=viewLessons(); }
 else if(page==="lesson"){ const l=lessonByN(arg); html=viewLesson(arg); }
 else if(page==="characters") html=viewCharacters(params);
 else if(page==="character") html=viewCharacter(decodeURIComponent(arg));
 else if(page==="psychology") html=viewPsychology();
 else if(page==="philosophy") html=viewPhilosophy();
 else if(page==="gentleman") html=viewGentleman();
 else if(page==="dilemmas") html=viewDilemmas(params);
 else if(page==="relationships") html=viewRelationships();
 else if(page==="moments") html=viewMoments();
 else if(page==="timeline") html=viewTimeline();
 else if(page==="challenge") html=viewChallenge();
 else if(page==="dashboard") html=viewDashboard();
 else html=viewHome();
 app.innerHTML=html;
 document.title = document.querySelector("h1") ? document.querySelector("h1").textContent.replace(/\s+/g," ").trim()+" — THE AVENGERS CODE" : "THE AVENGERS CODE";
 $$(".main-nav a[data-nav], .main-nav .nav-cta").forEach(a=>a.classList.toggle("active",a.dataset.nav===NAVMAP[page]));
 $("#mainNav").classList.remove("open"); $("#navToggle").setAttribute("aria-expanded","false");
 window.scrollTo({top:0,behavior:"auto"});
 if(page==="lessons") bindLessons();
 if(page==="lesson") bindLesson(lessonByN(arg));
 if(page==="characters") bindCharacters(params.get("group")||"");
 if(page==="character") bindCharacter(byId(window.CHARACTERS,decodeURIComponent(arg)));
 if(page==="dilemmas") bindDilemmas(window.DILEMMAS,params.get("id")||"sokovia-accords");
 if(page==="timeline") bindTimeline();
 if(page==="challenge") bindChallenge();
 if(page==="dashboard") bindDashboard();
 bindReveal();
}

/* ---------- chrome: nav, dropdown, particles ---------- */
$("#navToggle").addEventListener("click",()=>{
 const nav=$("#mainNav"), open=nav.classList.toggle("open");
 $("#navToggle").setAttribute("aria-expanded",String(open));
});
$("#charDropBtn").addEventListener("click",e=>{
 e.stopPropagation();
 const m=$("#charDrop"), open=m.classList.toggle("open");
 e.currentTarget.setAttribute("aria-expanded",String(open));
});
document.addEventListener("click",e=>{ if(!e.target.closest(".nav-drop")) $("#charDrop").classList.remove("open"); });
window.addEventListener("scroll",()=>{ $("#topbar").classList.toggle("scrolled",window.scrollY>10); },{passive:true});
window.addEventListener("hashchange",render);

(function particles(){
 if(REDUCED) return;
 const cv=$("#particles"), ctx=cv.getContext("2d"); let W,H,pts=[];
 function resize(){ W=cv.width=innerWidth; H=cv.height=innerHeight;
   pts=Array.from({length:Math.min(110,Math.floor(W/14))},()=>({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.6+.3,s:Math.random()*.25+.05,hue:[194,39,45,217][Math.floor(Math.random()*4)]})); }
 resize(); addEventListener("resize",resize);
 (function tick(){ ctx.clearRect(0,0,W,H);
   pts.forEach(p=>{ p.y-=p.s; if(p.y<-4){p.y=H+4;p.x=Math.random()*W;}
     ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,7); ctx.fillStyle=`hsla(${p.hue},90%,75%,.5)`; ctx.fill(); });
   requestAnimationFrame(tick); })();
})();

const toastEl=document.createElement("div"); toastEl.id="toast"; toastEl.className="toast"; toastEl.setAttribute("role","status"); document.body.appendChild(toastEl);

render();
})();
