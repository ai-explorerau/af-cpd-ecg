/* Interactive ECG strip component – Part 1 review build. DRAFT – not clinically reviewed.
   Renders real tracings (PTB-XL, MIT-BIH AFDB) on ECG paper, with tap areas generated
   from the R peaks, an RR ruler and a feedback library per rhythm type. */
(function(){
const FS = 250, NS = 'http://www.w3.org/2000/svg';
const NAMES = {qrs:'QRS complex', pr:'area before the QRS', st:'ST–T segment', bl:'baseline between beats'};

/* Feedback library. Keys: rhythm type -> region type. Optional "_prem" variants for premature beats.
   All text is DRAFT and listed in reviewer mode for the cardiologist. */
const LIB = {
  af:{
    qrs:{h:'QRS complex: narrow',p:'The QRS is narrow (under 120 ms), so the impulse is reaching the ventricles through the normal conduction system.',m:'QRS shape alone does not tell you the rhythm. Look at the spacing between QRS complexes and at what sits between them.'},
    pr:{h:'Where a P wave should be',p:'In sinus rhythm an upright P wave sits here, a fixed distance before every QRS. On this strip there is no consistent P wave before the QRS complexes.',m:'Absent P waves is one of the features of AF. Check several beats, not just one.'},
    st:{h:'ST segment and T wave',p:'Ventricular recovery. The T waves vary slightly from beat to beat because irregular atrial activity is superimposed on them.',m:'Not diagnostic for AF on its own. Assess ST–T changes on the full 12-lead, not on a rhythm strip.'},
    bl:{h:'Baseline: fibrillatory (f) waves',p:'Instead of a flat line and a P wave, the baseline shows small, irregular undulations of varying shape and timing: fibrillatory waves from disorganised atrial activity.',m:'With irregularly irregular RR intervals this supports AF. Tremor and electrode artefact can mimic f waves; V1 often shows f waves best.'}
  },
  sr:{
    qrs:{h:'QRS complex: narrow',p:'Narrow QRS with normal conduction.',m:'The QRS looks much the same in AF and in sinus rhythm. The difference lies in the spacing and the atrial activity.'},
    pr:{h:'P wave: present before every QRS',p:'An upright P wave sits before each QRS with a constant PR interval: organised atrial activity conducting normally.',m:'A consistent P wave before every QRS, at regular intervals, is sinus rhythm.'},
    st:{h:'ST segment and T wave',p:'Ventricular recovery. The T waves are uniform from beat to beat.',m:'Uniform T waves suggest nothing irregular is superimposed on the baseline.'},
    bl:{h:'Baseline: flat (isoelectric)',p:'Between the T wave and the next P wave the baseline is flat.',m:'A flat TP segment means no fibrillatory activity.'}
  },
  flutter:{
    qrs:{h:'QRS complex: narrow',p:'Narrow QRS. Only some of the atrial flutter waves are conducted to the ventricles.',m:'The ventricular rate depends on the block ratio: with 2:1 block, an atrial rate of about 300 gives a ventricular rate of about 150.'},
    pr:{h:'Flutter wave before the QRS',p:'Instead of a single P wave there is an organised atrial wave here, part of a continuous, regular saw-tooth pattern.',m:'Organised, regular atrial waves mean flutter, not AF, even if the RR intervals vary.'},
    st:{h:'ST–T segment: look for a hidden flutter wave',p:'With 2:1 block, every second flutter wave often hides in or near the T wave, which can make the strip look like sinus tachycardia.',m:'A regular narrow-complex rate of about 150 should make you look for hidden flutter waves. Leads II, III, aVF and V1 often show them best.'},
    bl:{h:'Baseline: saw-tooth flutter waves',p:'The baseline is not flat: regular, uniform atrial waves continue between the beats at the same rate.',m:'Uniform, regularly spaced waves are flutter waves. f waves in AF are irregular in shape and timing.'}
  },
  pac:{
    qrs:{h:'QRS complex: narrow',p:'A normally conducted, narrow QRS.',m:'The QRS is the same shape in sinus and premature atrial beats, because both conduct normally to the ventricles.'},
    qrs_prem:{h:'Premature beat: narrow QRS, arriving early',p:'This QRS arrives earlier than the sinus rhythm predicts, but it looks like the others.',m:'An early, narrow beat with its own P wave is a premature atrial complex. Look for the early P wave just before it.'},
    pr:{h:'Sinus P wave',p:'An upright sinus P wave before the QRS, with a constant PR interval.',m:'Between the early beats there is an underlying regular sinus rhythm. That is the key difference from AF.'},
    pr_prem:{h:'Early P wave (premature atrial complex)',p:'This P wave comes early and may differ in shape from the sinus P waves, or hide in the preceding T wave.',m:'A P wave before the early beat means a premature atrial complex, not AF.'},
    st:{h:'ST–T segment',p:'Ventricular recovery. An early P wave can deform the T wave of the beat before a premature complex.',m:'A T wave that looks different from its neighbours can be a clue to a hidden early P wave.'},
    bl:{h:'Baseline: flat',p:'The baseline between beats is flat, with no fibrillatory activity.',m:'A flat baseline and P waves before every beat argue against AF.'}
  },
  sarrh:{
    qrs:{h:'QRS complex: narrow',p:'Narrow QRS with normal conduction.',m:'The QRS does not distinguish sinus arrhythmia from AF.'},
    pr:{h:'P wave: present before every QRS',p:'The same upright P wave precedes every QRS with a constant PR interval, even though the RR intervals vary.',m:'Varying RR intervals with identical P waves before every beat is sinus arrhythmia, typically varying gradually with breathing.'},
    st:{h:'ST segment and T wave',p:'Ventricular recovery; uniform T waves.',m:'Not diagnostic of the rhythm.'},
    bl:{h:'Baseline: flat',p:'The baseline is flat between beats.',m:'No fibrillatory waves. The variation is in the sinus rate, not in atrial organisation.'}
  },
  mat:{
    qrs:{h:'QRS complex: narrow',p:'Narrow QRS. The ventricular rhythm is irregular because the atrial impulses arrive at varying intervals.',m:'An irregular narrow-complex rhythm is not always AF. Look at what comes before each QRS.'},
    pr:{h:'P wave: present, but its shape varies',p:'There is a distinct P wave before the QRS, but compare it with the P waves before other beats: in MAT they have at least three different shapes, with varying PR intervals.',m:'Distinct, varying P waves with an isoelectric baseline between them argue against AF.'},
    st:{h:'ST–T segment',p:'Ventricular recovery. On this low-voltage recording, ST–T changes are non-specific.',m:'Not diagnostic of the rhythm.'},
    bl:{h:'Baseline: isoelectric between P waves',p:'Between the waves the baseline is largely flat, rather than continuously undulating.',m:'A flat baseline between distinct P waves points to MAT; continuous irregular undulation points to AF.'}
  },
  artefact:{
    qrs:{h:'QRS complex: look at the spacing',p:'Underneath the noise, the QRS complexes stand out. Check whether they march out at regular intervals.',m:'Regular QRS complexes argue strongly against AF, whatever the baseline looks like.'},
    pr:{h:'Area before the QRS: obscured by noise',p:'Noise may hide the P waves here. Look in calmer sections or in other leads, where P waves may be visible.',m:'P waves visible anywhere with a regular rhythm suggest sinus rhythm with artefact.'},
    st:{h:'ST–T segment: distorted by noise',p:'The noise distorts the ST–T segment.',m:'Do not interpret ST–T changes on a noisy strip. Repeat the recording.'},
    bl:{h:'Baseline: noise, not f waves',p:'The baseline shows irregular, often higher-frequency noise from muscle tremor, movement or electrode contact.',m:'Artefact can fool both the eye and the computer. Repeat the recording with the limbs supported and good electrode contact.'}
  }
};

function regions(strip){
  const r = strip.r, n = strip.n, ms = v=>Math.round(v*FS/1000), out=[];
  const prem = new Set(strip.premature||[]);
  const push=(t,a,b,beat,p)=>{ a=Math.max(0,Math.round(a)); b=Math.min(n,Math.round(b)); if(b-a>=ms(30)) out.push({t,a,b,beat,prem:!!p}); };
  r.forEach((R,i)=>{
    const prev = i ? r[i-1] : null, rr = prev!=null ? R-prev : ms(800);
    const pre = Math.min(ms(250), rr*0.35), stLen = Math.min(ms(420), rr*0.5);
    if(prev==null){ push('bl',0,R-pre,0); }
    else { const stA=prev+ms(50), stB=Math.min(prev+stLen, R-pre); push('st',stA,stB,i,prem.has(i-1)); push('bl',stB,R-pre,i); }
    push('pr', R-pre, R-ms(50), i+1, prem.has(i));
    push('qrs', R-ms(50), R+ms(50), i+1, prem.has(i));
  });
  const L=r[r.length-1]; push('st',L+ms(50),Math.min(L+ms(420),n),r.length); push('bl',L+ms(420),n,r.length);
  return out;
}
function fbFor(type, rg){
  const lib = LIB[type]||LIB.af;
  return (rg.prem && lib[rg.t+'_prem']) || lib[rg.t];
}

/* opts: {lead, pxs, onPick(region, info), onRR(i, ms, shown), label, ruler:true, annotate:false} */
function mount(host, strip, opts){
  opts = Object.assign({ruler:true, pxs:200}, opts||{});
  const leads = Object.keys(strip.leads);
  let lead = opts.lead && strip.leads[opts.lead] ? opts.lead : leads[0];
  let pxs = opts.pxs, annotate = !!opts.annotate;
  const rrShown = new Set();
  const wrap = document.createElement('div'); wrap.className='ecgw';
  const bar = document.createElement('div'); bar.className='ecgbar';
  const scroller = document.createElement('div'); scroller.className='scroller'; scroller.tabIndex=-1;
  const hint = document.createElement('p'); hint.className='hint small';
  wrap.append(bar, scroller, hint); host.innerHTML=''; host.appendChild(wrap);
  strip.n = strip.leads[leads[0]].length;
  const regs = regions(strip);

  function drawBar(){
    bar.innerHTML='';
    const lab=document.createElement('span'); lab.className='ecglab';
    lab.innerHTML = `<strong>${opts.label||strip.id}</strong> · Lead ${lead} · 25 mm/s · 20 mm/mV · ${strip.durationS} s`;
    bar.appendChild(lab);
    const ctr=document.createElement('span'); ctr.className='ecgctl';
    if(leads.length>1){ leads.forEach(L=>{ const b=btn('Lead '+L, ()=>{lead=L; draw(); drawBar();}); b.setAttribute('aria-pressed', L===lead); ctr.appendChild(b); }); }
    const fit = btn(pxs<200?'Full size':'Fit to width', ()=>{ pxs = pxs<200 ? 200 : Math.max(60, (scroller.clientWidth-4)/(strip.n/FS)); draw(); drawBar(); });
    ctr.appendChild(fit);
    if(opts.allowAnnotate!==false){ const an=btn(annotate?'Hide labels':'Show feature labels', ()=>{annotate=!annotate; draw(); drawBar();}); an.setAttribute('aria-pressed',annotate); ctr.appendChild(an); }
    bar.appendChild(ctr);
  }
  function btn(t,f){ const b=document.createElement('button'); b.type='button'; b.className='btn sm'; b.textContent=t; b.onclick=f; return b; }

  function draw(){
    const sig = strip.leads[lead], n = sig.length, W = Math.round(n/FS*pxs);
    const H = Math.round(Math.max(150, pxs*1.15)), RRH = opts.ruler ? 44 : 0, small = pxs<150;
    const mid = H*0.6, sq = pxs*0.04, pxmv = pxs*0.8;
    const svg = document.createElementNS(NS,'svg');
    svg.setAttribute('class','ecg'); svg.setAttribute('width',W); svg.setAttribute('height',H+RRH); svg.setAttribute('viewBox',`0 0 ${W} ${H+RRH}`);
    svg.setAttribute('role','group');
    svg.setAttribute('aria-label', `${opts.label||strip.id}: ECG strip, lead ${lead}, ${strip.durationS} seconds, ${strip.r.length} beats. Use the arrow keys to move between areas and Enter to select.`);
    let g='';
    for(let x=0,i=0;x<=W;x+=sq,i++){ const big=i%5===0; g+=`<line x1="${x.toFixed(1)}" y1="0" x2="${x.toFixed(1)}" y2="${H}" class="${big?'gl':'gs'}"/>`; }
    const y0 = mid % (sq*5);
    for(let y=y0 - sq*5,i=0;y<=H;y+=sq,i++){ if(y<0) continue; const big=Math.round((y-y0)/sq)%5===0; g+=`<line x1="0" y1="${y.toFixed(1)}" x2="${W}" y2="${y.toFixed(1)}" class="${big?'gl':'gs'}"/>`; }
    let d='M'; for(let i=0;i<n;i++){ let y = mid - sig[i]*pxmv; y=Math.max(2,Math.min(H-2,y)); d+=`${(i/FS*pxs).toFixed(1)},${y.toFixed(1)} `; }
    svg.innerHTML = g + `<path class="trace" d="${d}"/>`;
    strip.r.forEach((R,i)=>{ if(small && strip.r.length>30 && i%2) return; const t=el('text',{x:R/FS*pxs,y:13,class:'rlab'}); t.textContent= small? String(i+1) : 'beat '+(i+1); svg.appendChild(t); });
    regs.forEach((rg,idx)=>{
      const x=rg.a/FS*pxs, w=(rg.b-rg.a)/FS*pxs;
      const f = fbFor(strip.type, rg);
      const r = el('rect',{x,y:18,width:w,height:H-18,class:'hs',tabindex: idx===0?0:-1, role:'button'});
      r.setAttribute('aria-label', `Beat ${rg.beat}, ${NAMES[rg.t]}${rg.prem?' (early beat)':''}`);
      r.dataset.idx=idx; r.dataset.t=rg.t;
      r.addEventListener('click',()=>pick(r,rg));
      r.addEventListener('keydown',e=>rove(e,r,svg,'.hs'));
      svg.appendChild(r);
      if(annotate && w>10 && (rg.t==='pr'||rg.t==='bl'||(rg.prem&&rg.t==='qrs'))){
        const short = {af:{pr:'no P',bl:'f'}, sr:{pr:'P',bl:'flat'}, flutter:{pr:'F',bl:'F F'}, pac:{pr:rg.prem?'early P':'P',bl:'flat',qrs:'PAC'}, sarrh:{pr:'P',bl:'flat'}, artefact:{pr:'?',bl:'noise'}, mat:{pr:'P (varies)',bl:'flat'}}[strip.type]||{};
        const s = short[rg.t]; if(s){ const t=el('text',{x:x+w/2,y:H-6,class:'anno'}); t.textContent=s; svg.appendChild(t); }
      }
    });
    if(opts.ruler){
      strip.rr.forEach((ms,i)=>{
        const x1=strip.r[i]/FS*pxs, x2=strip.r[i+1]/FS*pxs, w=x2-x1;
        const gg=el('g',{class:'rr'+(rrShown.has(i)?' shown':''),tabindex:i===0?0:-1,role:'button'});
        gg.setAttribute('aria-label',`RR interval between beats ${i+1} and ${i+2}${rrShown.has(i)?': '+ms+' milliseconds':''}`);
        gg.innerHTML=`<rect x="${x1+2}" y="${H+6}" width="${Math.max(2,w-4)}" height="32" rx="5"/><text x="${(x1+x2)/2}" y="${H+27}">${rrShown.has(i)?(w>58?ms+' ms':ms):(w>70?'RR: tap':'tap')}</text>`;
        gg.addEventListener('click',()=>{ rrShown.add(i); draw(); const f=scroller.querySelector(`.rr[data-i="${i}"]`); if(f) f.focus({preventScroll:true}); opts.onRR && opts.onRR(i,ms,[...rrShown].map(k=>strip.rr[k])); });
        gg.dataset.i=i;
        gg.addEventListener('keydown',e=>rove(e,gg,svg,'.rr'));
        svg.appendChild(gg);
      });
    }
    const sl = scroller.scrollLeft; scroller.innerHTML=''; scroller.appendChild(svg); scroller.scrollLeft=sl;
    hint.textContent = W > scroller.clientWidth+4 ? 'Scroll sideways to see the whole strip, or choose “Fit to width”.' : '';
  }
  function el(tag,attrs){ const e=document.createElementNS(NS,tag); for(const k in attrs) e.setAttribute(k,attrs[k]); return e; }
  function rove(e,node,svg,sel){
    const all=[...svg.querySelectorAll(sel)], i=all.indexOf(node); let j=null;
    if(e.key==='ArrowRight'||e.key==='ArrowDown') j=Math.min(all.length-1,i+1);
    if(e.key==='ArrowLeft'||e.key==='ArrowUp') j=Math.max(0,i-1);
    if(e.key==='Home') j=0; if(e.key==='End') j=all.length-1;
    if(j!==null){ e.preventDefault(); node.setAttribute('tabindex','-1'); all[j].setAttribute('tabindex','0'); all[j].focus(); all[j].scrollIntoView({block:'nearest',inline:'center'}); }
    if(e.key==='Enter'||e.key===' '){ e.preventDefault(); node.dispatchEvent(new Event('click')); }
  }
  function pick(node,rg){
    scroller.querySelectorAll('.hs.sel').forEach(x=>x.classList.remove('sel')); node.classList.add('sel');
    const f = fbFor(strip.type, rg);
    opts.onPick && opts.onPick(rg, f, NAMES[rg.t]);
  }
  drawBar(); draw();
  return { redraw:draw, rrShown, regions:regs };
}

function feedbackHTML(f){ return `<p>${f.p}</p><p class="means"><strong>What it means:</strong> ${f.m}</p>`; }
window.ECG = { mount, LIB, NAMES, feedbackHTML, regions };
})();
