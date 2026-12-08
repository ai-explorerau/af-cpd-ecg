/* Part 1 review build – course engine. DRAFT – not clinically reviewed. */
(function(){
const C = window.COURSE, S = window.STRIPS;
const store = (()=>{ let mem={}; let ls=null; try{ ls=window.localStorage; ls.setItem('_t','1'); ls.removeItem('_t'); }catch(e){ ls=null; }
  return { get(k,d){ try{ if(ls){ const v=ls.getItem(k); return v==null?d:JSON.parse(v);} }catch(e){} return k in mem?mem[k]:d; },
           set(k,v){ mem[k]=v; try{ ls && ls.setItem(k,JSON.stringify(v)); }catch(e){} } }; })();
const KEY='p1review_v01';
let state = store.get(KEY, {pos:[0,0], visited:{}, answers:{}, notes:{}, reviewer:false});
const save=()=>store.set(KEY,state);
const $=(s,r=document)=>r.querySelector(s);
const h=(tag,attrs={},...kids)=>{ const e=document.createElement(tag); for(const k in attrs){ if(k==='html') e.innerHTML=attrs[k]; else if(k.startsWith('on')) e.addEventListener(k.slice(2),attrs[k]); else if(attrs[k]!==false && attrs[k]!=null) e.setAttribute(k,attrs[k]); } kids.flat().forEach(c=>{ if(c==null) return; e.appendChild(typeof c==='string'?document.createTextNode(c):c); }); return e; };
const btn=(t,f,cls='btn')=>h('button',{type:'button',class:cls,onclick:f},t);
const strip=id=>{ const s=S[id]; if(!s) console.warn('missing strip',id); return s; };

/* ---------- navigation ---------- */
const flat=[]; C.lessons.forEach((L,li)=>L.screens.forEach((s,si)=>flat.push({li,si,L,s})));
function idx(){ return flat.findIndex(f=>f.li===state.pos[0]&&f.si===state.pos[1]); }
function go(li,si){ state.pos=[li,si]; save(); render(); window.scrollTo(0,0); const m=$('#main'); m && m.focus({preventScroll:true}); }
function step(d){ const i=idx()+d; if(i>=0&&i<flat.length) go(flat[i].li, flat[i].si); }

function nav(){
  const n=$('#lessons'); n.innerHTML='';
  C.lessons.forEach((L,li)=>{
    const done=L.screens.filter(s=>state.visited[s.id]).length;
    const item=h('li',{class: li===state.pos[0]?'cur':''});
    const b=h('button',{type:'button',class:'lnav','aria-current':li===state.pos[0]?'true':false,onclick:()=>go(li,0)},
      h('span',{class:'lid'},L.id), h('span',{class:'lt'},L.title), h('span',{class:'lp','aria-label':`${done} of ${L.screens.length} screens visited`},`${done}/${L.screens.length}`));
    item.appendChild(b);
    if(li===state.pos[0]){ const ol=h('ol',{class:'snav'}); L.screens.forEach((s,si)=>ol.appendChild(h('li',{}, h('button',{type:'button',class:'sbtn'+(si===state.pos[1]?' on':''),'aria-current':si===state.pos[1]?'page':false,onclick:()=>go(li,si)}, s.title)))); item.appendChild(ol); }
    n.appendChild(item);
  });
  const sel=$('#mnav'); sel.innerHTML=''; flat.forEach((f,i)=>{ const o=h('option',{value:i},`${f.L.id} · ${f.s.title}`); if(i===idx()) o.selected=true; sel.appendChild(o); });
}

/* ---------- blocks ---------- */
const R = {};
R.h = b=>h('h3',{},b.t);
R.p = b=>h('div',{class:'prose',html:b.html});
R.src = b=>h('p',{class:'srcl',html:'<span class="srctag">Source</span> '+b.t});
R.callout = b=>h('div',{class:'callout '+(b.tone||'info'),html:(b.title?`<strong>${b.title}</strong> `:'')+b.html});
R.quote = b=>h('figure',{class:'quote'}, h('blockquote',{html:b.html}), h('figcaption',{html:b.cite}));
R.list = b=>h(b.ordered?'ol':'ul',{class:'list'}, b.items.map(t=>h('li',{html:t})));
R.table = b=>{ const t=h('table',{class:'tbl'}); if(b.caption) t.appendChild(h('caption',{},b.caption)); t.appendChild(h('thead',{},h('tr',{},b.head.map(x=>h('th',{scope:'col',html:x}))))); t.appendChild(h('tbody',{},b.rows.map(r=>h('tr',{},r.map((c,i)=>h(i===0?'th':'td',i===0?{scope:'row',html:c}:{html:c})))))); return h('div',{class:'tblw'},t); };
R.compare = b=>h('div',{class:'compare'}, b.cols.map(c=>h('section',{class:'ccol'}, h('h4',{},c.h), h('div',{html:c.html}))));
R.media = b=>h('div',{class:'media',role:'img','aria-label':`Placeholder for ${b.kind} ${b.id}: ${b.title}`},
  h('div',{class:'mhead'}, h('span',{class:'mid'},b.id), h('span',{class:'mkind'},b.kind+(b.len?' · '+b.len:''))),
  h('p',{class:'mtitle'},b.title), h('p',{class:'small',html:b.desc}),
  h('p',{class:'mnote small'},'Placeholder: not yet produced. Will be captioned, with a transcript.'));

R.flip = b=>{ const w=h('div',{class:'flip'}); const front=h('p',{class:'ffront',html:b.front}); const back=h('div',{class:'fback',hidden:true,html:b.back});
  const choose=(lab)=>{ back.hidden=false; w.querySelectorAll('.btn').forEach(x=>x.disabled=true); w.appendChild(h('p',{class:'small'},'You chose: '+lab)); };
  w.append(front, h('div',{class:'row'}, btn('True',()=>choose('True')), btn('False',()=>choose('False'))), back); return w; };

R.accordion = b=>h('div',{class:'acc'}, b.items.map((it,i)=>{ const d=h('details',{}); d.appendChild(h('summary',{html:it.t})); const body=h('div',{class:'accb',html:it.html||''}); d.appendChild(body);
  if(it.strip){ d.addEventListener('toggle',()=>{ if(d.open && !body.dataset.done){ body.dataset.done=1; body.appendChild(ecgExplore({strip:it.strip,label:it.stripLabel})); } }); }
  if(it.placeholder){ body.appendChild(h('p',{class:'phold small',html:it.placeholder})); }
  return d; }));

R.process = b=>{ const w=h('div',{class:'process'}); let shown=0; const list=h('ol',{class:'steps'}); const more=btn('Show the next step',()=>{ if(shown<b.steps.length){ const s=b.steps[shown++]; list.appendChild(h('li',{class:'stepi',html:`<strong>${s.t}</strong> ${s.html||''}`})); if(shown===b.steps.length){ more.remove(); if(b.after) w.appendChild(h('div',{class:'prose',html:b.after})); } } });
  if(b.prompt) w.appendChild(h('p',{class:'q'},b.prompt)); w.append(list, more); return w; };

R.poll = (b,scr)=>{ const key=scr.id+':poll'; const w=h('fieldset',{class:'poll'}, h('legend',{},b.q)); const out=h('div',{class:'prose',hidden:true,html:b.after});
  b.options.forEach(o=>{ const bb=btn(o,()=>{ state.answers[key]=o; save(); w.querySelectorAll('.btn').forEach(x=>x.setAttribute('aria-pressed',x===bb)); out.hidden=false; }); if(state.answers[key]===o){ bb.setAttribute('aria-pressed','true'); out.hidden=false; } w.appendChild(bb); });
  w.appendChild(out); return w; };

R.predict = (b,scr)=>{ const w=h('div',{class:'predict'});
  b.items.forEach((it,i)=>{ const card=h('div',{class:'pcard'}); card.appendChild(h('p',{class:'q'},it.q)); const res=h('div',{class:'preveal',hidden:true},h('p',{class:'pval'},it.v),h('p',{html:it.label}),h('p',{class:'srcl small',html:'<span class="srctag">Source</span> '+it.src}));
    const row=h('div',{class:'row'}); it.options.forEach(o=>{ const bb=btn(o,()=>{ row.querySelectorAll('.btn').forEach(x=>{x.disabled=true; x.setAttribute('aria-pressed',x===bb);}); res.hidden=false; res.prepend(h('p',{class:'small'},o===it.answer?'Your estimate was right.':'You estimated '+o+'.')); }); row.appendChild(bb); });
    card.append(row,res); w.appendChild(card); });
  return w; };

function fbBox(){ return h('div',{class:'fb',role:'status','aria-live':'polite'}); }
function setFb(box,kind,head,html){ box.className='fb '+kind; box.innerHTML=(head?`<p class="fbh">${head}</p>`:'')+html; }

R.mcq = (b,scr)=>{ const key=scr.id+':'+(b.id||'mcq'); const w=h('fieldset',{class:'mcq'}); w.appendChild(h('legend',{html:(b.id?`<span class="qid">${b.id}</span> `:'')+b.q}));
  if(b.strip) w.appendChild(ecgExplore({strip:b.strip,label:b.stripLabel,annotate:false,allowAnnotate:false}));
  const box=fbBox(); const opts=h('div',{class:'opts'});
  b.options.forEach((o,i)=>{ const bb=btn(String.fromCharCode(65+i)+'. '+o.t,()=>choose(i),'btn opt'); opts.appendChild(bb); });
  function choose(i){ const o=b.options[i]; state.answers[key]={i,ok:!!o.ok}; save(); opts.querySelectorAll('.opt').forEach((x,j)=>x.setAttribute('aria-pressed',j===i));
    if(b.silent){ setFb(box,'neutral','Answer recorded','<p>Answers are explained at the end of each lesson.</p>'); return; }
    setFb(box, o.ok?'ok':'no', o.ok?'Correct':'Not the best answer', (o.fb?`<p>${o.fb}</p>`:'') + (b.explain?`<p class="means"><strong>Explanation:</strong> ${b.explain}</p>`:'')); }
  w.append(opts,box); const prev=state.answers[key]; if(prev) choose(prev.i); return w; };

R.multi = (b,scr)=>{ const w=h('fieldset',{class:'mcq'}, h('legend',{},b.q)); const box=fbBox(); const chosen=new Set();
  const opts=h('div',{class:'opts'}); b.options.forEach((o,i)=>{ const id=scr.id+'m'+i; const cb=h('input',{type:'checkbox',id}); cb.onchange=()=>cb.checked?chosen.add(i):chosen.delete(i); opts.appendChild(h('label',{class:'chk',for:id},cb,' '+o.t)); });
  const check=btn('Check my selection',()=>{ let right=0; const lines=b.options.map((o,i)=>{ const sel=chosen.has(i), good=sel===!!o.ok; if(good) right++; return `<li>${good?'Right':'Check'}: ${o.t}. ${o.fb||''}</li>`; });
    setFb(box,right===b.options.length?'ok':'no',`${right} of ${b.options.length} correct`,`<ul>${lines.join('')}</ul>`+(b.explain?`<p class="means">${b.explain}</p>`:'')); },'btn primary');
  w.append(opts,h('div',{class:'row'},check),box); return w; };

R.reflect = (b,scr)=>{ const key=scr.id+':r:'+(b.id||0); const id='rf'+key.replace(/\W/g,''); const ta=h('textarea',{id,rows:3}); ta.value=state.answers[key]||''; ta.oninput=()=>{ state.answers[key]=ta.value; save(); };
  return h('div',{class:'reflect'}, h('label',{for:id,class:'q'},b.q+(b.required?' (required)':'')), b.example?h('p',{class:'small',html:b.example}):null, ta); };

R.branch = (b,scr)=>{ const w=h('div',{class:'case'}); w.appendChild(h('div',{class:'scene',html:'<span class="tag">Case</span> '+b.scene}));
  if(b.notice) w.appendChild(h('div',{class:'callout draft',html:b.notice}));
  if(b.facts) w.appendChild(R.accordion({items:b.facts}));
  let d=0; const area=h('div',{}); w.appendChild(area);
  function show(){ const D=b.decisions[d]; const f=h('fieldset',{class:'dec'}, h('legend',{html:`<span class="qid">Decision ${d+1}</span> ${D.q}`}));
    if(D.strip) f.appendChild(ecgExplore({strip:D.strip,label:D.stripLabel}));
    const box=fbBox(); const opts=h('div',{class:'opts'}); let solved=false;
    D.options.forEach((o,i)=>opts.appendChild(btn(String.fromCharCode(65+i)+'. '+o.t,()=>{ if(solved) return; opts.querySelectorAll('.opt').forEach((x,j)=>x.setAttribute('aria-pressed',j===i));
      let html=(o.cons?`<p><strong>What happens:</strong> ${o.cons}</p>`:'')+(o.fb?`<p>${o.fb}</p>`:'');
      setFb(box,o.ok?'ok':'no',o.ok?'Good decision':'Think again',html);
      if(o.strip){ box.appendChild(ecgExplore({strip:o.strip,label:o.stripLabel})); }
      if(o.ok){ solved=true; opts.querySelectorAll('.opt').forEach(x=>x.disabled=true); if(d<b.decisions.length-1){ box.appendChild(h('div',{class:'row'},btn('Next decision',()=>{ d++; show(); },'btn primary'))); } else if(b.end){ box.appendChild(h('p',{class:'means',html:b.end})); } }
    },'btn opt')));
    f.append(opts,box); area.appendChild(f); f.scrollIntoView({block:'nearest'}); }
  show(); return w; };

R.sort = (b,scr)=>{ const w=h('div',{class:'sort'}); if(b.prompt) w.appendChild(h('p',{class:'q'},b.prompt)); let score=0, done=0; const tally=h('p',{class:'small','aria-live':'polite'});
  b.items.forEach(it=>{ const row=h('div',{class:'sitem'}); row.appendChild(h('p',{class:'sit',html:`<span class="qid">${it.id}</span> ${it.t}`}));
    if(it.strip){ const holder=h('div',{}); row.appendChild(btn('View the trace',e=>{ e.target.remove(); holder.appendChild(ecgExplore({strip:it.strip,label:it.id})); },'btn sm')); row.appendChild(holder); }
    const box=fbBox(); const bins=h('div',{class:'row'}); let answered=false;
    b.bins.forEach(bn=>bins.appendChild(btn(bn,()=>{ if(answered) return; answered=true; done++; const ok=bn===it.bin; if(ok) score++; bins.querySelectorAll('.btn').forEach(x=>{x.disabled=true; x.setAttribute('aria-pressed',x.textContent===bn);});
      setFb(box,ok?'ok':'no',ok?'Correct: '+it.bin:'The answer is: '+it.bin,`<p>${it.fb}</p>`); tally.textContent=`${score} of ${done} correct so far (${b.items.length} items)`; })));
    row.append(bins,box); w.appendChild(row); });
  w.appendChild(tally); return w; };

R.match = (b,scr)=>{ const w=h('div',{class:'match'}); if(b.prompt) w.appendChild(h('p',{class:'q'},b.prompt)); const box=fbBox(); const sels=[];
  b.items.forEach((it,i)=>{ const id=scr.id+'mt'+i; const s=h('select',{id}); s.appendChild(h('option',{value:''},'Choose…')); b.choices.forEach(c=>s.appendChild(h('option',{value:c},c))); sels.push(s);
    const row=h('div',{class:'mitem'}); row.appendChild(h('label',{for:id,class:'mlab',html:it.t}));
    if(it.strip) row.appendChild(ecgExplore({strip:it.strip,label:it.label||it.t.replace(/<[^>]+>/g,''),annotate:false,allowAnnotate:false,explore:false}));
    row.appendChild(s); w.appendChild(row); });
  w.append(h('div',{class:'row'},btn('Check my matches',()=>{ let ok=0; const lines=b.items.map((it,i)=>{ const v=sels[i].value, good=v===it.answer; if(good) ok++; return `<li><strong>${it.t.replace(/<[^>]+>/g,'')}</strong> → ${it.answer}. ${good?'':'(You chose: '+(v||'nothing')+'.)'} ${it.fb||''}</li>`; });
    setFb(box,ok===b.items.length?'ok':'no',`${ok} of ${b.items.length} matched`,`<ul>${lines.join('')}</ul>`); },'btn primary')),box); return w; };

R.order = (b,scr)=>{ const w=h('div',{class:'order'}); w.appendChild(h('p',{class:'q'},b.prompt)); let cur=b.items.map((t,i)=>i);
  // deterministic shuffle
  cur=[3,0,6,1,7,2,5,4].filter(i=>i<b.items.length).concat(cur.filter(i=>![3,0,6,1,7,2,5,4].includes(i)));
  const ol=h('ol',{class:'olist'}); const box=fbBox();
  function draw(){ ol.innerHTML=''; cur.forEach((it,pos)=>{ ol.appendChild(h('li',{}, h('span',{class:'ot'},b.items[it]), h('span',{class:'oc'}, btn('Up',()=>{ if(pos>0){[cur[pos-1],cur[pos]]=[cur[pos],cur[pos-1]]; draw(); ol.children[pos-1].querySelector('button').focus();} },'btn sm'), btn('Down',()=>{ if(pos<cur.length-1){[cur[pos+1],cur[pos]]=[cur[pos],cur[pos+1]]; draw(); ol.children[pos+1].querySelectorAll('button')[1].focus();} },'btn sm')))); }); }
  draw(); w.append(ol, h('div',{class:'row'},btn('Check the order',()=>{ const ok=cur.every((v,i)=>v===i); setFb(box,ok?'ok':'no',ok?'Correct order':'Not quite',`<p>The recommended order: ${b.items.join(' → ')}.</p>`+(b.fb?`<p>${b.fb}</p>`:'')); },'btn primary')), box); return w; };

/* CHA2DS2-VA calculator with VASc comparison (asset I4) */
R.calc = (b,scr)=>{ const w=h('div',{class:'calc'}); const items=[['C','Congestive heart failure',1],['H','Hypertension',1],['D','Diabetes',1],['S₂','Prior stroke, TIA or thromboembolism',2],['V','Vascular disease',1]];
  const f=h('fieldset',{class:'calcf'},h('legend',{},'Calculator: CHA₂DS₂-VA')); const chk={};
  const ageSel=h('select',{id:'calc-age'},h('option',{value:0},'Under 65 (0)'),h('option',{value:1},'65–74 (A = 1)'),h('option',{value:2},'75 or over (A₂ = 2)'));
  f.appendChild(h('label',{for:'calc-age',class:'chk'},'Age ',ageSel));
  items.forEach(([l,t,p])=>{ const id='calc-'+l.replace(/\W/g,''); const cb=h('input',{type:'checkbox',id}); chk[l]=[cb,p]; f.appendChild(h('label',{class:'chk',for:id},cb,` ${l} – ${t} (${p})`)); });
  const fem=h('input',{type:'checkbox',id:'calc-f'}); const out=h('div',{class:'calcout','aria-live':'polite'});
  const vasc=h('label',{class:'chk small',for:'calc-f'},fem,' Compare: patient is female (adds 1 in the older CHA₂DS₂-VASc only)');
  function upd(){ let s=+ageSel.value; for(const k in chk) if(chk[k][0].checked) s+=chk[k][1]; const rec = s>=2?'Anticoagulation is recommended.':s===1?'Consider anticoagulation.':'Anticoagulation is not recommended; re-check the score every year.';
    out.innerHTML=`<p class="pval">CHA₂DS₂-VA = ${s}</p><p>${rec}</p>`+(fem.checked?`<p class="small">For comparison, CHA₂DS₂-VASc would be ${s+1}. In Australia, use CHA₂DS₂-VA.</p>`:'')+`<p class="srcl small"><span class="srctag">Source</span> NHFA/CSANZ 2018 · Australian · Moderate quality, strong (score); low quality, strong (yearly re-check)</p>`; }
  [ageSel,fem,...Object.values(chk).map(x=>x[0])].forEach(x=>x.onchange=upd); f.appendChild(vasc); upd(); w.append(f,out); return w; };

R.calcPractice = (b,scr)=>{ const w=h('div',{class:'cprac'}); b.items.forEach((it,i)=>{ const card=h('div',{class:'pcard'}); card.appendChild(h('p',{class:'q',html:`${i+1}. ${it.t}`})); const box=fbBox(); const row=h('div',{class:'row'});
  [0,1,2,3,4].forEach(n=>row.appendChild(btn(String(n),()=>{ row.querySelectorAll('.btn').forEach(x=>x.setAttribute('aria-pressed',x.textContent===String(n))); setFb(box,n===it.score?'ok':'no',n===it.score?'Correct':'Not quite','<p>'+it.fb+'</p>'); }))); card.append(h('p',{class:'small'},'Commit to a score:'),row,box); w.appendChild(card); }); return w; };

/* ---------- ECG blocks ---------- */
function ecgExplore(o){ const w=h('div',{class:'ecgblock'}); const s=strip(o.strip); if(!s){ w.appendChild(h('p',{class:'phold'},'Strip '+o.strip+' not yet available.')); return w; }
  const holder=h('div',{}); const box=fbBox(); w.append(holder);
  const explore = o.explore!==false;
  ECG.mount(holder,s,{label:o.label||s.title, lead:o.lead, annotate:o.annotate, allowAnnotate:o.allowAnnotate, pxs:o.pxs||(s.durationS>15?120:200),
    onPick:explore?(rg,f,name)=>setFb(box,'neutral',`Beat ${rg.beat} · ${f.h}`,ECG.feedbackHTML(f)):null,
    onRR:(i,ms,shown)=>{ const lo=Math.min(...shown), hi=Math.max(...shown); setFb(box,'neutral',`RR ${i+1}–${i+2}: ${ms} ms (about ${Math.round(60000/ms)} per minute)`, shown.length<2?'<p>Reveal neighbouring intervals and compare them.</p>':`<p>Intervals revealed so far range from ${lo} to ${hi} ms (a spread of ${hi-lo} ms).</p>`); } });
  if(explore) { w.appendChild(box); setFb(box,'neutral','','<p class="small">Tap any part of the trace, or an interval on the ruler, to see what it shows.</p>'); }
  w.appendChild(h('p',{class:'attr small',html:attribution(s)}));
  return w; }
function attribution(s){ return `Real ECG: ${s.source.db}, ${s.source.record}. <a href="${s.source.url}" target="_blank" rel="noopener">${s.source.licence}</a>. Filtered 0.5–40 Hz and cropped; otherwise unaltered.`; }
R.ecg = b=>ecgExplore(b);

R.ecgGuided = (b,scr)=>{ const A=strip(b.strip), B=strip(b.compare); const w=h('div',{class:'guided'}); if(!A||!B){ w.textContent='Strips missing'; return w; }
  let step=0, score=0, tries=0, conf=null; const shownA=new Set();
  const task=h('div',{class:'task','aria-live':'polite'}); const ha=h('div',{}), hb=h('div',{hidden:true}); const box=fbBox();
  const STEPS=[
    {q:'Tap the area where you would expect a P wave before beat 4.', check:(s,rg)=>s==='A'&&rg.t==='pr'&&rg.beat===4,
     wrong:(s,rg)=> s!=='A'?'Stay on strip A for this step.': rg.t==='pr'?`That is the area before beat ${rg.beat}. The reasoning is right; now find beat 4 (labels are along the top).`:`That is the ${ECG.NAMES[rg.t]}. A P wave would sit just before the QRS, in the 200 ms or so before the spike of beat 4.`,
     ok:'Right area. There is no consistent upright P wave here, or before most of the other beats.'},
    {q:'Reveal at least four RR intervals on the ruler under strip A, then judge the regularity.', gate:true,
     options:[{t:'Regular',ok:false,r:'The intervals you revealed differ by well over 100 ms. A regular rhythm varies by only a few tens of milliseconds.'},{t:'Regularly irregular (a repeating pattern)',ok:false,r:'Look for a repeat, such as long–short–long–short, which would suggest grouped beating or block. Here short and long intervals follow each other with no pattern.'},{t:'Irregularly irregular',ok:true,r:'Correct. The intervals vary unpredictably, with no repeating pattern.'}]},
    {q:'Tap a stretch of baseline on strip A that shows fibrillatory (f) waves.', check:(s,rg)=>s==='A'&&rg.t==='bl',
     wrong:(s,rg)=> s!=='A'?'Stay on strip A.': rg.t==='qrs'?'That is a QRS complex, which is ventricular activity. f waves sit in the baseline between the end of one T wave and the next QRS.': rg.t==='st'?'That is the ST–T segment. f waves can distort T waves, but are easier to judge where the baseline is free of T waves. Try a longer gap between beats.':'Close: that is just before a QRS. Try a longer gap between beats, after the T wave has finished.',
     ok:'Yes. The baseline undulates irregularly instead of showing a flat line and a P wave.'},
    {q:'Compare with strip B, from another patient. Tap a P wave on strip B.', reveal:true, check:(s,rg)=>s==='B'&&rg.t==='pr',
     wrong:(s,rg)=> s!=='B'?'Use strip B for this step.':`That is the ${ECG.NAMES[rg.t]} on strip B. The P wave is the small upright wave just before each QRS.`,
     ok:'Yes. Strip B has an upright P wave before every QRS, a constant PR interval and regular RR intervals: sinus rhythm.'},
    {q:'Commit to your interpretation of strip A, then rate your confidence.', confidence:true,
     options:[{t:'Atrial fibrillation',ok:true,r:'Correct. Irregularly irregular rhythm, no consistent P waves and a fibrillatory baseline. Confirm on the full 12-lead and document it.'},{t:'Sinus rhythm with frequent ectopic beats',ok:false,r:'Ectopic beats interrupt an otherwise regular rhythm, and the sinus beats have P waves. Here there is no underlying regular rhythm and no consistent P wave.'},{t:'Atrial flutter with variable block',ok:false,r:'Flutter can be irregular when the block varies, but you would see regular saw-tooth flutter waves. These baseline waves are irregular in shape and timing.'},{t:'Artefact; repeat the ECG',ok:false,r:'Artefact can mimic f waves, but it does not make the RR intervals irregular. The irregular ventricular rhythm here is real.'}]}
  ];
  function renderTask(){ const S1=STEPS[step]; task.innerHTML=`<p class="stepl">Step ${step+1} of ${STEPS.length}</p><p class="q">${S1.q}</p>`; hb.hidden = step<3; tries=0;
    if(S1.gate){ const n=h('p',{class:'small',id:'gate'},`Revealed: ${Math.min(shownA.size,4)} of 4`); task.appendChild(n); if(shownA.size>=4) opts(S1); }
    else if(S1.options) opts(S1); }
  function opts(S1){ if(task.querySelector('.opts')) return; const o=h('div',{class:'opts'});
    if(S1.confidence){ const c=h('div',{class:'row',role:'group','aria-label':'Confidence'}); c.appendChild(h('span',{class:'small'},'Confidence: ')); ['Guessing','Unsure','Confident'].forEach(l=>c.appendChild(btn(l,e=>{ conf=l; c.querySelectorAll('.btn').forEach(x=>x.setAttribute('aria-pressed',x===e.target)); },'btn sm'))); task.appendChild(c); }
    S1.options.forEach(op=>o.appendChild(btn(op.t,e=>{ if(S1.confidence&&!conf){ setFb(box,'hint','Rate your confidence first','<p>Comparing confidence with accuracy is part of the debrief.</p>'); return; } tries++; o.querySelectorAll('.opt').forEach(x=>x.setAttribute('aria-pressed',x===e.target)); setFb(box,op.ok?'ok':'no',op.ok?'Correct':'Not this one',`<p>${op.r}</p>`); if(op.ok) advance(); },'btn opt')));
    task.appendChild(o); }
  function advance(){ if(tries===1) score++; const nb=btn(step<STEPS.length-1?'Next step':'See summary',()=>{ step++; if(step<STEPS.length) renderTask(); else finish(); },'btn primary'); box.appendChild(h('div',{class:'row'},nb)); nb.focus(); }
  function finish(){ task.innerHTML=`<p class="stepl">Summary</p><p class="q">You got ${score} of ${STEPS.length} steps right first time. Confidence: ${conf}.</p><p>The three features you found make up the AF pattern: irregularly irregular RR intervals, no consistent P waves and a fibrillatory baseline.</p>`; setFb(box,'ok','Complete','<p>Tap any other part of either strip to explore.</p>'); }
  function onPick(sid,rg,f){ const S1=STEPS[step]; if(!S1||!S1.check){ setFb(box,'neutral',`Strip ${sid} · beat ${rg.beat} · ${f.h}`,ECG.feedbackHTML(f)); return; }
    tries++; if(S1.check(sid,rg)){ setFb(box,'ok','Correct · '+f.h,`<p>${S1.ok}</p><p class="means"><strong>What it means:</strong> ${f.m}</p>`); advance(); } else setFb(box,'no','Not quite: '+ECG.NAMES[rg.t],`<p>${S1.wrong(sid,rg)}</p>`); }
  ECG.mount(ha,A,{label:'Strip A',allowAnnotate:false,onPick:(rg,f)=>onPick('A',rg,f),onRR:(i,ms,shown)=>{ shownA.add(i); const lo=Math.min(...shown),hi=Math.max(...shown); setFb(box,'neutral',`RR ${i+1}–${i+2}: ${ms} ms`, shown.length>=2?`<p>Range so far: ${lo}–${hi} ms.</p>`:''); if(STEPS[step].gate){ const g=$('#gate',task); if(g) g.textContent=`Revealed: ${Math.min(shownA.size,4)} of 4`; if(shownA.size>=4) opts(STEPS[step]); } }});
  ECG.mount(hb,B,{label:'Strip B (comparison)',allowAnnotate:false,onPick:(rg,f)=>onPick('B',rg,f),onRR:(i,ms)=>setFb(box,'neutral',`Strip B · RR ${i+1}–${i+2}: ${ms} ms`,'<p>Compare these with strip A.</p>')});
  w.append(task, ha, hb, box, h('p',{class:'attr small',html:'Strip A: '+attribution(A)+'<br>Strip B: '+attribution(B)})); renderTask(); return w; };

R.ecgPractice = (b,scr)=>{ const w=h('div',{class:'eprac'}); let score=0, answered=0; const tally=h('p',{class:'tally','aria-live':'polite'});
  b.items.forEach((it,i)=>{ const card=h('section',{class:'pcase'}); card.appendChild(h('h4',{},`Strip ${i+1}${it.code?' · '+it.code:''}`)); card.appendChild(h('p',{class:'vig',html:it.vignette}));
    const s=strip(it.strip);
    if(s){ const holder=h('div',{}); card.appendChild(holder); ECG.mount(holder,s,{label:it.code||s.title,allowAnnotate:false,pxs:s.durationS>15?120:200,onPick:null}); card.appendChild(h('p',{class:'attr small',html:attribution(s)})); }
    else card.appendChild(h('div',{class:'phold',html:it.placeholder||('Strip '+it.code+': not available in the open databases. The cardiologist will supply it.')}));
    const sel=h('div',{class:'opts grid'}); let choice=null, conf=null, done=false; const box=fbBox();
    b.choices.forEach(c=>sel.appendChild(btn(c,e=>{ if(done) return; choice=c; sel.querySelectorAll('.btn').forEach(x=>x.setAttribute('aria-pressed',x===e.target)); },'btn opt')));
    const cf=h('div',{class:'row',role:'group','aria-label':'Confidence'},h('span',{class:'small'},'Confidence: ')); ['Guessing','Unsure','Confident'].forEach(l=>cf.appendChild(btn(l,e=>{ if(done) return; conf=l; cf.querySelectorAll('.btn').forEach(x=>x.setAttribute('aria-pressed',x===e.target)); },'btn sm')));
    const go=btn('Commit and reveal the expert reading',()=>{ if(!choice||!conf){ setFb(box,'hint','Choose a rhythm and a confidence level first',''); return; } if(done) return; done=true; answered++; const ok=choice===it.answer; if(ok) score++;
      setFb(box,ok?'ok':'no',(ok?'Correct: ':'Expert reading: ')+it.answer+` · your confidence: ${conf}`,`<p>${it.reading}</p>`+(it.verify?`<p class="verify">[VERIFY: ${it.verify}]</p>`:''));
      if(s){ const ex=h('div',{}); box.appendChild(h('p',{class:'small'},'Now explore the strip: tap any area for feedback, or turn on the feature labels.')); box.appendChild(ex); ex.appendChild(ecgExplore({strip:it.strip,label:(it.code||'')+' (explore)',annotate:true,pxs:s.durationS>15?120:200})); }
      tally.textContent=`${score} of ${answered} correct so far` + (b.mastery?` · mastery needs ${b.mastery} of ${b.items.length}`:''); },'btn primary');
    card.append(h('p',{class:'small'},'Your reading:'),sel,cf,h('div',{class:'row'},go),box); w.appendChild(card); });
  w.appendChild(tally); return w; };

R.eval = (b,scr)=>{ const w=h('form',{class:'evalf',onsubmit:e=>e.preventDefault()}); b.items.forEach((it,i)=>{ const f=h('fieldset',{},h('legend',{},`${i+1}. ${it.q}`)); if(it.opts){ it.opts.forEach((o,j)=>{ const id=`ev${i}_${j}`; f.appendChild(h('label',{class:'chk',for:id},h('input',{type:'radio',name:'ev'+i,id}),' '+o)); }); } if(it.free){ const id='evt'+i; f.appendChild(h('label',{for:id,class:'small'},it.free)); f.appendChild(h('textarea',{id,rows:2})); } w.appendChild(f); }); w.appendChild(h('p',{class:'small'},'Review build: responses are not sent anywhere.')); return w; };

/* ---------- reviewer panel ---------- */
function reviewer(scr){ const m=scr.meta||{}; const w=h('aside',{class:'rev','aria-label':'Reviewer panel'}); w.appendChild(h('h3',{},'Reviewer panel · '+scr.id));
  const dl=h('dl',{class:'meta'}); const add=(k,v)=>{ if(!v||(Array.isArray(v)&&!v.length)) return; dl.append(h('dt',{},k),h('dd',{html:Array.isArray(v)?'<ul>'+v.map(x=>`<li>${x}</li>`).join('')+'</ul>':v})); };
  add('Learning outcome',m.lo); add('Content type (media matrix)',m.matrix); add('Interaction',m.interaction); add('Media assets',m.assets); add('Sources on this screen',m.sources); add('To verify',m.verify); add('New in this review build (not in script v0.1)',m.added); add('Script reference',m.script);
  w.appendChild(dl);
  const stripIds=new Set(); JSON.stringify(scr.blocks).replace(/"strip":"([^"]+)"|"compare":"([^"]+)"/g,(_,a,b2)=>{ stripIds.add(a||b2); });
  stripIds.forEach(id=>{ const s=S[id]; if(!s) return; const d=h('details',{class:'stripinfo'}); d.appendChild(h('summary',{},`Strip ${id}: ${s.title} – source, database label and feedback text`));
    const lib=ECG.LIB[s.type]||{}; d.appendChild(h('div',{class:'small',html:`<p><strong>Source:</strong> ${s.source.db}, ${s.source.record} (${s.source.licence}). <a href="${s.source.url}" target="_blank" rel="noopener">Record page</a></p><p><strong>Database label:</strong> ${fmtLabel(s.dbLabel)}</p>${s.reportEN?`<p><strong>Report (our English translation):</strong> ${s.reportEN}</p>`:''}<p><strong>Patient:</strong> ${s.patient?`${s.patient.age||'?'} y, ${s.patient.sex||'?'}`:'–'} · <strong>approx. rate:</strong> ${s.approxRate||'–'} per minute · <strong>RR (ms):</strong> ${s.rr.join(', ')}</p><p><strong>Curator QC note:</strong> ${s.qc||'–'}</p><p><strong>Feedback library used (type “${s.type}”):</strong></p><ul>${Object.entries(lib).map(([k,f])=>`<li><em>${k}</em> – <strong>${f.h}.</strong> ${f.p} <strong>What it means:</strong> ${f.m}</li>`).join('')}</ul>`})); w.appendChild(d); });
  const n=state.notes[scr.id]||{rating:'',text:''};
  const f=h('fieldset',{class:'revf'},h('legend',{},'Your review of this screen'));
  ['Clinically accurate','Needs a change','Incorrect or unsafe'].forEach((r,i)=>{ const id=scr.id+'rv'+i; const rb=h('input',{type:'radio',name:'rv'+scr.id,id,value:r}); if(n.rating===r) rb.checked=true; rb.onchange=()=>{ n.rating=r; state.notes[scr.id]=n; save(); count(); }; f.appendChild(h('label',{class:'chk',for:id},rb,' '+r)); });
  const tid='rvt'+scr.id.replace(/\W/g,''); const ta=h('textarea',{id:tid,rows:4,placeholder:'Comment, correction or suggested wording'}); ta.value=n.text; ta.oninput=()=>{ n.text=ta.value; state.notes[scr.id]=n; save(); count(); };
  f.append(h('label',{for:tid,class:'small'},'Comment'),ta); w.appendChild(f); return w; }
function fmtLabel(d){ if(!d) return '–'; if(typeof d==='string') return d; const parts=[]; if(d.scp_codes) parts.push('SCP codes (likelihood %): '+Object.entries(d.scp_codes).map(([k,v])=>k+' '+v).join(', ')); if(d.report) parts.push('Report: “'+d.report+'”'); if(d.rhythmAnnotation) parts.push('Rhythm annotation: '+d.rhythmAnnotation); if(d.qrsAnnotationAgreement) parts.push(d.qrsAnnotationAgreement); ['validated_by_human','second_opinion','static_noise','burst_noise','baseline_drift','extra_beats'].forEach(k=>{ if(d[k]!=null && d[k]!==false) parts.push(k.replace(/_/g,' ')+': '+d[k]); }); if(d.note) parts.push(d.note); return parts.join(' · '); }
function count(){ const n=Object.values(state.notes).filter(x=>x.rating||x.text).length; const c=$('#ncount'); if(c) c.textContent=n; }
function exportNotes(){ let md=`# Part 1 review build v0.1 – reviewer notes\n\nExported ${new Date().toLocaleString('en-AU')}\n\nReviewer: ______________________\n\n| Screen | Title | Rating | Comment |\n|---|---|---|---|\n`;
  flat.forEach(f=>{ const n=state.notes[f.s.id]; if(n&&(n.rating||n.text)) md+=`| ${f.s.id} | ${f.s.title} | ${n.rating||''} | ${(n.text||'').replace(/\n/g,' ').replace(/\|/g,'/')} |\n`; });
  const dlg=$('#exportdlg'); $('#exporttxt').value=md; dlg.hidden=false; $('#exporttxt').focus();
  try{ const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([md],{type:'text/markdown'})); a.download='P1-review-notes.md'; $('#dl').onclick=()=>a.click(); }catch(e){} }

/* ---------- render ---------- */
function render(){ const f=flat[idx()]||flat[0]; const {L,s}=f; state.visited[s.id]=true; save(); nav(); count();
  document.body.classList.toggle('revmode',!!state.reviewer); $('#revtoggle').setAttribute('aria-pressed',!!state.reviewer); $('#revtoggle').textContent=state.reviewer?'Reviewer mode: on':'Reviewer mode: off';
  const m=$('#main'); m.innerHTML='';
  const art=h('article',{class:'screen'});
  art.appendChild(h('p',{class:'crumb'},`${L.id} · ${L.title} · screen ${f.si+1} of ${L.screens.length}`));
  art.appendChild(h('h2',{},s.title));
  if(s.meta&&s.meta.lo) art.appendChild(h('p',{class:'lo small'},'Outcome: '+s.meta.lo));
  s.blocks.forEach(b=>{ const fn=R[b.k]; if(!fn){ console.warn('no renderer',b.k); return; } const node=fn(b,s); if(node) art.appendChild(node); });
  const i=idx(); const pn=h('nav',{class:'pager','aria-label':'Screen navigation'}, btn('Previous',()=>step(-1),'btn'), h('span',{class:'small'},`${i+1} / ${flat.length}`), btn(i===flat.length-1?'End of course':'Next',()=>step(1),'btn primary'));
  if(i===0) pn.firstChild.disabled=true; if(i===flat.length-1) pn.lastChild.disabled=true;
  art.appendChild(pn);
  const grid=h('div',{class:'sgrid'},art); if(state.reviewer) grid.appendChild(reviewer(s)); m.appendChild(grid);
  document.title=`${s.id} ${s.title} – Part 1 review build`; }

window.P1Embed = function(host, ref, item, view){ if(ref.startsWith('strip:')){ host.appendChild(ecgExplore({strip:ref.slice(6),annotate:false,explore:!view,allowAnnotate:!view})); return; } const [sid,bi]=ref.split(':'); const scr=flat.map(f=>f.s).find(x=>x.id===sid); if(!scr){ host.textContent='Not found: '+ref; return; } let b=scr.blocks[+bi||0]; if(item!=null && b.items){ b=Object.assign({},b,{items:[b.items[+item]]}); } const node=R[b.k](b,scr); host.appendChild(node); };
document.addEventListener('DOMContentLoaded',()=>{
  if(!$('#revtoggle')) return;
  $('#revtoggle').onclick=()=>{ state.reviewer=!state.reviewer; save(); render(); };
  $('#export').onclick=exportNotes; $('#closedlg').onclick=()=>{ $('#exportdlg').hidden=true; };
  $('#mnav').onchange=e=>{ const f=flat[+e.target.value]; go(f.li,f.si); };
  render();
});
})();
