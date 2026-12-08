/* Part 1 content – review build v0.1. Learner text is taken from P1_Content-Script_v0.1.md (authoritative).
   Anything not in the script is listed under meta.added and shown in reviewer mode. DRAFT – not clinically reviewed. */
(function(){
const SRC = {
  NHFA:'NHFA/CSANZ 2018 · Australian', RB:'Red Book 2024 · Australian', NG:'National Guide 2024 · Australian', SF:'Stroke Foundation 2025 · Australian',
  AIHW:'AIHW 2024 · Australian', ESC:'ESC 2024 · International', CUR:'RACGP Curriculum 2026 · Australian', SMART:'AF-SMART 2019 · Australian', CHR:'Christie 2026 · Australian'
};
const RHYTHMS = ['AF','Atrial flutter','MAT','Sinus with PACs','Sinus arrhythmia','Artefact','Sinus rhythm'];
const ECGNOTE = 'Real tracing from an open database, chosen by the course team as a candidate. The cardiologist must confirm the label and the feedback before release.';

window.COURSE = { title:'Identification and diagnosis of atrial fibrillation in general practice – Part 1', lessons:[

/* ================= L0 ================= */
{ id:'L0', title:'Welcome and pre-test', screens:[
 { id:'L0.1', title:'Welcome', meta:{lo:'All', matrix:'G – expert presence (V0)', assets:['V0 welcome video (placeholder)'], script:'L0 page 1', added:['V0 placeholder block']},
   blocks:[
   {k:'h',t:'Identification and diagnosis of atrial fibrillation in general practice'},
   {k:'p',html:'<p class="sub">Part 1 – Online learning | About 1.5–2 hours | RACGP and ACRRM CPD (Educational activity) [hours subject to accreditation]</p><p>AF is common, often silent, and found most reliably by GPs who check. This course is about the moment before treatment: deciding who to check, confirming AF on an ECG, judging the watch or device result a patient brings in, and getting the first consultation right.</p><p>You will work through short lessons, real-world cases and an ECG lab. Every lesson asks you to commit to a decision before you see the answer.</p>'},
   {k:'media',id:'V0',kind:'Video',len:'60–90 s',title:'Welcome from {{CARDIOLOGIST_NAME}} and {{FRACGP_NAME}}: why diagnosis is the gap',desc:'Followed by a self-rating of confidence on the five outcomes (baseline, repeated in L6).'},
   {k:'callout',tone:'draft',title:'Notice',html:'DRAFT – not clinically reviewed. This content has not yet been signed off by the clinical lead and the GP lead.'}
 ]},
 { id:'L0.2', title:'What you\'ll be able to do', meta:{lo:'All', matrix:'–', script:'L0 page 2'}, blocks:[
   {k:'p',html:'<p>By the end of Part 1 you will be able to:</p>'},
   {k:'list',ordered:true,items:['Apply Australian recommendations for opportunistic and targeted AF case finding.','Interpret 12-lead and single-lead ECG rhythm strips with a systematic method, to confirm AF and tell it apart from its common mimics.','Evaluate wearable alerts, single-lead ECGs and implanted-device reports, and classify each as diagnostic, needing confirmation, or not diagnostic.','Classify newly found AF and plan the first diagnostic consultation.','Calculate the CHA₂DS₂-VA score and identify modifiable bleeding risk factors.']},
   {k:'callout',tone:'info',title:'What this course does not cover:',html:'choice and dosing of anticoagulants, and rate or rhythm control.'}
 ]},
 { id:'L0.3', title:'Faculty and disclosures', meta:{script:'L0 page 3', verify:['All disclosures to be completed']}, blocks:[
   {k:'accordion',items:[
    {t:'<strong>{{CARDIOLOGIST_NAME}}, cardiologist (clinical lead).</strong>',html:'<p>Disclosures: [to be completed: pharmaceutical, device, ablation and monitoring-service interests]</p>'},
    {t:'<strong>{{FRACGP_NAME}}, FRACGP (GP lead).</strong>',html:'<p>Disclosures: [to be completed]</p>'},
    {t:'<strong>{{EDUCATION_LEAD_NAME}} (education lead).</strong>',html:'<p>Disclosures: [to be completed]</p>'},
    {t:'<strong>Sponsorship.</strong>',html:'<p>This activity has no commercial sponsorship. No company has had any input into its content. Medicines are named by generic name only. Devices are described by type, not brand.</p>'}]}
 ]},
 { id:'L0.4', title:'How evidence is shown', meta:{script:'L0 page 4', added:['Note on real ECG tracings and their attribution']}, blocks:[
   {k:'p',html:'<p>Each key point carries a source label like this:</p>'},
   {k:'src',t:'NHFA/CSANZ 2018 · Australian · Moderate quality, strong recommendation'},
   {k:'list',items:['<strong>Australian</strong> guidance is the default.','<strong>International</strong> guidance (ESC 2024) appears only where Australian guidance is silent or differs, and is always labelled with its class and level.','<strong>Evolving evidence</strong> marks areas where recommendations are changing.']},
   {k:'callout',tone:'info',title:'ECG tracings.',html:'All ECGs in this course are real recordings from openly licensed research databases (PTB-XL; MIT-BIH Atrial Fibrillation Database), attributed under each strip. None are simulated or AI-generated.'}
 ]},
 { id:'L0.5', title:'Pre-test (6 questions)', meta:{lo:'All (baseline)', matrix:'Assessment', interaction:'MCQ; answers recorded, explained later', script:'L0 page 5'}, blocks:[
   {k:'p',html:'<p>Six quick cases. Your answers set your baseline and tell you which lessons you can move through faster. Answers are explained at the end of each lesson, not here.</p>'},
   {k:'mcq',id:'PT1',silent:true,q:'(A-LO1) Mr Hoang, 68, attends for repeat antihypertensive scripts. The automatic BP machine reads 134/82, heart rate 76, with no arrhythmia flag. What is the recommended next step?',options:[{t:'Nothing further: the machine would have flagged an arrhythmia'},{t:'Palpate the pulse or auscultate the heart',ok:true},{t:'Order a 24-hour Holter monitor'},{t:'Offer a smartwatch for home screening'}]},
   {k:'mcq',id:'PT2',silent:true,q:'(A-LO2) A single-lead strip shows no repeating P waves, an irregular baseline and irregularly irregular RR intervals for 40 seconds. A GP has reviewed it. This is most consistent with:',options:[{t:'Sinus arrhythmia'},{t:'Atrial flutter with 2:1 block'},{t:'Atrial fibrillation',ok:true},{t:'Frequent premature atrial complexes'}]},
   {k:'mcq',id:'PT3',silent:true,q:'(A-LO3) Which of these is enough on its own to diagnose AF?',options:[{t:'A smartwatch optical (PPG) "irregular rhythm" alert'},{t:'A 30-second single-lead ECG showing AF, reviewed by a doctor',ok:true},{t:'A 12-lead ECG reported as "AF" by the computer, not yet reviewed'},{t:'The patient\'s description of palpitations'}]},
   {k:'mcq',id:'PT4',silent:true,q:'(A-LO4) For a patient with newly diagnosed AF who is well, which investigation does the Australian guideline recommend for everyone?',options:[{t:'Coronary angiography'},{t:'Transthoracic echocardiogram',ok:true},{t:'Exercise stress test'},{t:'CT coronary calcium score'}]},
   {k:'mcq',id:'PT5',silent:true,q:'(A-LO5) Mrs Walsh, 77, has newly diagnosed AF and treated hypertension, with no other risk factors. Her CHA₂DS₂-VA score is:',options:[{t:'1'},{t:'2'},{t:'3',ok:true},{t:'4'}]},
   {k:'mcq',id:'PT6',silent:true,q:'(A-LO1) Under the National Guide, from what age is annual opportunistic pulse palpation recommended for Aboriginal and Torres Strait Islander people?',options:[{t:'Over 30'},{t:'Over 50',ok:true},{t:'Over 65'},{t:'Over 75'}]},
   {k:'callout',tone:'info',title:'Results',html:'"You answered [x] of 6 correctly. If you got PT2 right, you may move faster through the first part of the ECG lab. If you got PT3 right, you may skim Lesson 3, page 2. Every lesson still finishes with its own check."'}
 ]}
]},

/* ================= L1 ================= */
{ id:'L1', title:'Who to check, and how', screens:[
 { id:'L1.1', title:'Why it matters in Australia', meta:{lo:'A-LO1', matrix:'H – interactive data reveal (H1)', interaction:'Predict, then reveal', assets:['H1 (built)'], sources:[SRC.AIHW, SRC.RB, 'Orchard et al. AFP 2014 · Australian'], verify:['Newer source for "first diagnosis at stroke or TIA" (Orchard 2014 is older than 10 years)'], added:['Predict-then-reveal questions and their distractor options'], script:'L1 page 1'}, blocks:[
   {k:'p',html:'<p>Before you see the Australian figures, make an estimate.</p>'},
   {k:'predict',items:[
     {q:'What share of Australians are estimated to have AF?',options:['About 0.5%','About 2%','About 5%','About 10%'],answer:'About 2%',v:'About 2% of Australians',label:'– more than 500,000 people – are estimated to have AF. There are no national prevalence data.',src:SRC.AIHW},
     {q:'In 2022, how many deaths had AF as a contributing cause?',options:['About 1,800','About 18,100','About 181,000'],answer:'About 18,100',v:'18,100 deaths',label:'in 2022 had AF as a contributing cause: 9.5% of all deaths.',src:SRC.AIHW},
     {q:'Compared with strokes from other causes, how does the risk of death compare for strokes associated with AF?',options:['About the same','Twice the risk','Five times the risk'],answer:'Twice the risk',v:'Twice the risk of death',label:'strokes associated with AF are more severe than strokes from other causes.',src:SRC.AIHW}]},
   {k:'p',html:'<p>Many people with AF have no symptoms. For some, the first diagnosis comes on admission to hospital with a stroke or TIA. A pulse check in your room can change that.</p>'},
   {k:'src',t:'Red Book 2024 · Australian (asymptomatic AF); Orchard et al. AFP 2014 · Australian (first diagnosis at stroke or TIA; older than 10 years) [VERIFY: newer source]'}
 ]},
 { id:'L1.2', title:'Commit first', meta:{lo:'A-LO1', matrix:'I – reflection', interaction:'Poll', script:'L1 page 2'}, blocks:[
   {k:'poll',q:'In your last 10 consultations with patients aged 65 and over, how many times did you feel the pulse or listen to the heart for rhythm?',options:['0–2','3–5','6–8','9–10'],after:'<p>Hold that number. You\'ll come back to it in Part 2.</p>'}
 ]},
 { id:'L1.3', title:'The Australian recommendations', meta:{lo:'A-LO1', matrix:'E – rules', sources:[SRC.RB,SRC.NHFA,SRC.NG,SRC.SF], script:'L1 page 3'}, blocks:[
   {k:'table',head:['Who','What','Strength','Source'],rows:[
    ['Aged 65 and over','Opportunistic pulse palpation or auscultation, in clinic or community. If irregular, do an ECG or a handheld ECG rhythm strip','Recommended (strong)','Red Book 2024 · Australian; NHFA/CSANZ 2018 (moderate quality, strong)'],
    ['Aged 50 and over, no symptoms, no TIA or stroke','Systematic screening with an ECG or device: insufficient evidence to assess benefits and harms','Practice point','Red Book 2024 · Australian'],
    ['Aboriginal and Torres Strait Islander people over 50','Pulse palpation, then a full ECG or handheld rhythm strip if indicated, opportunistically and annually','Good practice point','National Guide 2024 · Australian'],
    ['After TIA','ECG at initial assessment, and referral for possible prolonged cardiac monitoring','Strong','Stroke Foundation 2025 · Australian']]},
   {k:'p',html:'<p class="small">(Lesson 4 covers the last two rows in depth.)</p>'}
 ]},
 { id:'L1.4', title:'The automatic BP machine trap', meta:{lo:'A-LO1', matrix:'B – hands-on skill (V1); C – cause and effect (A1)', assets:['V1 pulse-check video (placeholder)','A1 animation (placeholder)'], sources:[SRC.RB], verify:['A1 mechanism wording with the cardiologist'], script:'L1 page 4', added:['V1 and A1 placeholder blocks']}, blocks:[
   {k:'flip',front:'"The automatic BP machine didn\'t flag anything, so the rhythm is fine." True or false?',back:'<p><strong>False.</strong> AF can be missed when automatic blood pressure machines are used. Feel the pulse or listen to the heart.</p><p class="srcl"><span class="srctag">Source</span> Red Book 2024 · Australian</p>'},
   {k:'media',id:'V1',kind:'Video',len:'90 s',title:'The 30-second pulse check: radial palpation and auscultation in an Australian consult room, first-person view',desc:'Followed by: replay and spot the error (counting only 10 seconds; relying on the BP machine).'},
   {k:'media',id:'A1',kind:'Animation',len:'60 s',title:'Why an automatic BP machine can miss AF',desc:'Predict before watching; one-line explanation after. [VERIFY: mechanism wording with the cardiologist]'}
 ]},
 { id:'L1.5', title:'Symptoms and triggers to listen for', meta:{lo:'A-LO1', sources:[SRC.RB], script:'L1 page 5'}, blocks:[
   {k:'accordion',items:[{t:'AF can present as…',html:'<p>TIA or stroke · breathlessness · reduced exercise capacity · palpitations · syncope or dizziness · fatigue · weakness · chest discomfort · <strong>or no symptoms at all</strong>.</p><p class="srcl"><span class="srctag">Source</span> Red Book 2024 · Australian</p>'}]}
 ]},
 { id:'L1.6', title:'Case 1: "Just here for scripts"', meta:{lo:'A-LO1', matrix:'D – branching virtual patient (C1)', interaction:'Branching decisions with consequences; clickable ECG at decision 2', assets:['C1 patient-actor opener (placeholder)','E01 real AF strip (PTB-XL 8215)'], sources:[SRC.RB], script:'L1 page 6', added:['Real ECG (E01) shown and clickable after decision 2','C1 placeholder']}, blocks:[
   {k:'media',id:'C1',kind:'Video',len:'30 s',title:'Case 1 opener: Mr Thompson arrives "just for scripts" (patient actor)',desc:'The decisions below become video branch points.'},
   {k:'branch',scene:'Mr Ray Thompson, 71, retired electrician, treated hypertension. He\'s here for repeat scripts and is in a hurry. Your nurse\'s automatic BP reading: 132/80, HR 78, no flag.',decisions:[
     {q:'What do you do?',options:[
       {t:'Write the scripts; BP is controlled.',cons:'He leaves. Eight months later he is admitted with a stroke and is found to be in AF.',fb:'He was 71 and due for an opportunistic rhythm check. The machine can miss AF. <em>Try again.</em>'},
       {t:'Feel his radial pulse for 30 seconds while you chat about his scripts.',ok:true,cons:'The pulse is irregularly irregular.',fb:'This takes seconds and is a strong Australian recommendation for anyone aged 65 and over.'},
       {t:'Ask him to buy a smartwatch.',fb:'A wearable is not a diagnostic test, and you already have a better test in your hands. <em>Try again.</em>'}]},
     {q:'His pulse is irregular. What next?',options:[
       {t:'Diagnose AF and start the work-up.',fb:'An irregular pulse is a finding, not a diagnosis. AF must be confirmed on an ECG.'},
       {t:'Record a 12-lead ECG today (or a handheld single-lead rhythm strip if a 12-lead isn\'t available).',ok:true,cons:'The ECG shows AF. Tap the strip to explore it.',fb:'Correct. The Red Book recommends following an irregular pulse with an ECG or handheld rhythm strip.',strip:'E01',stripLabel:'Mr Thompson\'s ECG (E01)'},
       {t:'Refer to cardiology without an ECG.',fb:'You can confirm this yourself today. Referral may follow, but the ECG comes first.'}]},
     {q:'The machine report says "Atrial fibrillation". Do you accept it?',options:[
       {t:'Yes, the computer is usually right.',fb:'Always review the trace yourself. Computer interpretations can mislabel artefact or other rhythms. You\'ll practise this in Lesson 2.'},
       {t:'Review the trace yourself using a systematic method, then decide.',ok:true,fb:'Correct. The diagnosis rests on a doctor\'s reading of the trace.'}]}]},
   {k:'reflect',q:'What usually stops you checking the pulse in a routine script visit? What one thing would make it automatic?'}
 ]}
]},

/* ================= L2 ================= */
{ id:'L2', title:'ECG mastery lab: AF or not?', screens:[
 { id:'L2.1', title:'How this lab works', meta:{lo:'A-LO2', matrix:'A – perceptual pattern', sources:['Oh et al. 2022, Acad Med 97(4):593 · International research'], verify:['Confirm the effect sizes before adding them'], script:'L2 page 1'}, blocks:[
   {k:'p',html:'<p>You\'ll learn one method, then use it on every strip. For each strip: read the vignette, commit to a rhythm, rate your confidence, then see the expert reading. You move on when you get 8 of the 10 strips in the final set right.</p>'},
   {k:'callout',tone:'evidence',title:'Evidence (international research, labelled):',html:'Teaching a systematic method, giving plenty of practice, and spacing practice over time all improve ECG interpretation in health professionals (systematic review and meta-analysis, 2022). [VERIFY: confirm the effect sizes before adding them]'},
   {k:'callout',tone:'info',title:'How the strips work.',html:'Every strip in this lab is a real ECG. Tap any part of the trace and you get feedback on what that pattern is and what it means. Tap the ruler under the strip to measure RR intervals. Keyboard: Tab into a strip, then use the arrow keys and Enter.'}
 ]},
 { id:'L2.2', title:'The rhythm check method', meta:{lo:'A-LO2', matrix:'A – systematic method', interaction:'Step-by-step reveal', sources:[SRC.CUR, SRC.ESC+' · consensus definition (step 5)'], script:'L2 page 2', added:['Steps revealed one at a time (prediction before reveal)']}, blocks:[
   {k:'process',prompt:'Before each step appears, say to yourself what you would check next.',steps:[
     {t:'1. Rate:',html:'what is the ventricular rate?'},{t:'2. Regularity:',html:'are the RR intervals regular, regularly irregular, or irregularly irregular?'},
     {t:'3. Atrial activity:',html:'are there P waves before every QRS? Are they the same shape? Or are there fibrillatory (f) waves, flutter waves, or nothing?'},
     {t:'4. QRS:',html:'narrow or broad?'},{t:'5. Duration:',html:'on a single-lead or rhythm strip, is the rhythm shown for 30 seconds or more?'},
     {t:'6. Source and reviewer:',html:'what device recorded it, and has a doctor reviewed the trace, not just the computer\'s label?'}],
    after:'<p class="srcl"><span class="srctag">Source</span> RACGP Curriculum 2026 (conduct and interpret an ECG) · Australian. Step 5: ESC 2024 · International · consensus definition.</p>'}
 ]},
 { id:'L2.3', title:'What AF looks like: find the features yourself', meta:{lo:'A-LO2', matrix:'A – real labelled image, hotspot marking (I1); C – animation (A2)', interaction:'Scored 5-step guided hotspot task with wrong-tap feedback; RR ruler; contrast strip; commit with confidence', assets:['I1 clickable strips (built): E01 PTB-XL 8215, SR PTB-XL 215','A2 animation (placeholder)'], sources:[SRC.ESC+' (diagnostic criteria)', SRC.NHFA], verify:['Confirm the NHFA wording on ECG criteria','Cardiologist: confirm E01 and SR labels and the tap-area boundaries','Cardiologist: all guided-task feedback wording'], script:'L2 page 3 (replaces the static labelled E01 image)', added:['Guided 5-step task and all its feedback text','Fictional vignette not used here; strip shown without a patient story']}, blocks:[
   {k:'ecgGuided',strip:'E01',compare:'SR'},
   {k:'h',t:'The three features'},
   {k:'list',items:['No repeating P waves','Irregular fibrillatory (f) waves, or a flat, irregular baseline','Irregularly irregular RR intervals']},
   {k:'src',t:'ESC 2024 · International (diagnostic criteria); NHFA/CSANZ 2018 · Australian [VERIFY: confirm the NHFA wording on ECG criteria]'},
   {k:'media',id:'A2',kind:'Animation',len:'90 s',title:'What happens in the atria in AF, with the ECG drawn in sync (P waves disappear, f waves appear, RR intervals become irregular)',desc:'From a cardiologist storyboard. Followed by: mark the three features on a new strip.'}
 ]},
 { id:'L2.4', title:'The mimics', meta:{lo:'A-LO2', matrix:'A – contrast examples; B – artefact reduction (V2)', interaction:'Open each mimic and explore the real strip', assets:['E05, E06 flutter; E08 PACs; E09 sinus arrhythmia; E10 artefact candidate (real strips)','E07 MAT candidate (MGH/MF Waveform Database mgh012)','V2 video (placeholder)'], sources:[SRC.CUR], verify:['Cardiologist: every mimic description and strip','E10 is a candidate artefact strip – confirm suitability'], script:'L2 page 4', added:['Real strips in each panel (placeholders E05–E11 replaced where available)','V2 placeholder']}, blocks:[
   {k:'p',html:'<p>Open each panel. Each one has a real strip you can tap.</p>'},
   {k:'accordion',items:[
     {t:'<strong>Atrial flutter [E05, E06].</strong>',html:'<p>Regular saw-tooth flutter waves. With variable block, the ventricular rhythm can look irregular: look for the organised atrial waves. [VERIFY: cardiologist]</p><p class="small">Below: E06, flutter with variable block. E05 (2:1 block) appears in practice set 1.</p>',strip:'E06',stripLabel:'E06 – atrial flutter, variable block'},
     {t:'<strong>Multifocal atrial tachycardia [E07].</strong>',html:'<p>Irregular rhythm, but with distinct P waves of at least three different shapes. [VERIFY: cardiologist]</p><p class="small">Below: a candidate recording (low voltage, ICU patient). The database labels the whole recording as MAT, not this exact segment. [VERIFY: cardiologist to confirm or replace]</p>',strip:'E07',stripLabel:'E07 – MAT (candidate)'},
     {t:'<strong>Sinus rhythm with frequent premature atrial complexes [E08].</strong>',html:'<p>Early beats with their own P waves, on a background of normal sinus P waves. [VERIFY: cardiologist]</p>',strip:'E08',stripLabel:'E08 – sinus rhythm with PACs'},
     {t:'<strong>Sinus arrhythmia [E09].</strong>',html:'<p>Normal P waves before each QRS; the rate rises and falls with breathing. [VERIFY: cardiologist]</p>',strip:'E09',stripLabel:'E09 – sinus arrhythmia'},
     {t:'<strong>Artefact [E10, E11].</strong>',html:'<p>Tremor or movement can mimic f waves and fool the computer. Check whether the QRS complexes underneath are regular, and whether there are P waves. [VERIFY: cardiologist]</p>',strip:'E10',stripLabel:'E10 – artefact (candidate)'}]},
   {k:'p',html:'<p class="small">The curriculum expects GPs to diagnose palpitations and incidental findings due to AF, atrial flutter, SVT, and atrial and ventricular ectopic beats.</p>'},
   {k:'src',t:'RACGP Curriculum 2026 · Australian'},
   {k:'media',id:'V2',kind:'Video',len:'60 s',title:'Reducing artefact: limb support, electrode contact, positioning for a handheld recording',desc:'Followed by: order the steps.'}
 ]},
 { id:'L2.5', title:'Side-by-side contrast', meta:{lo:'A-LO2', matrix:'A – contrast pairs', interaction:'Match each real strip to its rhythm; feedback names the deciding feature', assets:['E01, E06, E08, E10 real strips; E07 MAT candidate (MGH/MF mgh012)'], verify:['Cardiologist: the one-sentence deciding feature for each strip (only the flutter sentence is in the script)'], script:'L2 page 5', added:['Deciding-feature sentences for AF, MAT, PACs and artefact (draft)']}, blocks:[
   {k:'match',prompt:'Match each strip to its rhythm. Tap a strip to see it in full size if you need to.',choices:['AF','Flutter with variable block','MAT','Frequent PACs','Tremor artefact'],items:[
     {t:'<strong>Strip 1</strong>',strip:'E01',label:'Strip 1',answer:'AF',fb:'Irregularly irregular RR intervals with no consistent P waves = AF.'},
     {t:'<strong>Strip 2</strong>',strip:'E06',label:'Strip 2',answer:'Flutter with variable block',fb:'Organised saw-tooth waves = flutter, even though the RR intervals vary.'},
     {t:'<strong>Strip 3</strong>',strip:'E08',label:'Strip 3',answer:'Frequent PACs',fb:'Early beats with their own P waves on a regular sinus background = PACs.'},
     {t:'<strong>Strip 4</strong>',strip:'E10',label:'Strip 4',answer:'Tremor artefact',fb:'Regular QRS complexes underneath a noisy baseline = artefact, not AF.'},
     {t:'<strong>Strip 5</strong>',strip:'E07',label:'Strip 5',answer:'MAT',fb:'Distinct P waves of varying shape before each beat = MAT. (Candidate strip; cardiologist to confirm.)'}]}
 ]},
 { id:'L2.6', title:'Practice set 1', meta:{lo:'A-LO2', matrix:'A – commit, then reveal, with confidence; worked example (S1)', interaction:'Choose rhythm + confidence, then expert reading, then explore the strip with feature labels', assets:['S1 think-aloud (placeholder)','E02 AFDB single-lead, E08, E10, E05, E03 (real strips)'], verify:['Cardiologist to select E05','Cardiologist: confirm each strip matches its vignette and reading'], script:'L2 page 6', added:['Real strips in place of placeholders; vignettes unchanged']}, blocks:[
   {k:'media',id:'S1',kind:'Screencast',len:'3 × 60 s',title:'Think-aloud: {{CARDIOLOGIST_NAME}} reads 3 strips with the 6-step method (AF, flutter with variable block, tremor artefact)',desc:'Then the learner does the strips below alone with the same steps (faded example).'},
   {k:'ecgPractice',choices:RHYTHMS,items:[
     {code:'E02',strip:'E02',vignette:'76-year-old, breathless on stairs, single-lead strip from the practice handheld device, 35 seconds.',answer:'AF',reading:'<strong>AF (rapid ventricular rate).</strong> Irregularly irregular, no P waves, 35 seconds, reviewed by you.'},
     {code:'E08',strip:'E08',vignette:'49-year-old, "skipped beats" after coffee.',answer:'Sinus with PACs',reading:'<strong>Sinus rhythm with frequent PACs.</strong> Early beats with P waves; sinus P waves otherwise.'},
     {code:'E10',strip:'E10',vignette:'82-year-old with Parkinson\'s disease; the computer reads "AF".',answer:'Artefact',reading:'<strong>Artefact (tremor).</strong> Regular QRS complexes underneath, P waves visible in calmer sections. Don\'t accept the machine\'s label.',verify:'E10 is a candidate noisy recording from PTB-XL, not a confirmed Parkinson\'s tremor recording'},
     {code:'E05',strip:'E05',vignette:'69-year-old, palpitations, HR 150 regular.',answer:'Atrial flutter',reading:'<strong>Atrial flutter with 2:1 block.</strong>',verify:'cardiologist to select'},
     {code:'E03',strip:'E03',vignette:'72-year-old, no symptoms, 12-lead ECG at a routine visit.',answer:'AF',reading:'<strong>AF (controlled rate).</strong>'}]}
 ]},
 { id:'L2.7', title:'Practice set 2: final check (sample)', meta:{lo:'A-LO2', matrix:'A – mastery set', interaction:'Commit + confidence; mastery 8/10 with repeat set', assets:['Sample of 6 available real strips; 4 to be added from the bank'], verify:['Final selection of 10 strips and their vignettes (ECG bank specification, 40–60 strips)'], script:'L2 page 7', added:['Sample set of 6 strips with new two-line vignettes (fictional, for review)']}, blocks:[
   {k:'callout',tone:'draft',title:'Review build:',html:'The final set will have 10 strips drawn from a bank of 40–60, each with a two-line vignette. This sample uses the 6 real strips available so far, with draft vignettes. If the learner scores under 8/10, they repeat a different set of 10.'},
   {k:'ecgPractice',choices:RHYTHMS,mastery:8,items:[
     {code:'Final 1',strip:'E06',vignette:'73-year-old, palpitations for two days, pulse irregular.',answer:'Atrial flutter',reading:'<strong>Atrial flutter with variable block.</strong> Organised saw-tooth atrial waves; the RR intervals vary because the block varies.'},
     {code:'Final 2',strip:'E09',vignette:'Healthy 30-something, routine ECG; pulse seems to speed up and slow down.',answer:'Sinus arrhythmia',reading:'<strong>Sinus arrhythmia.</strong> The same P wave precedes every QRS; the RR intervals change gradually.',verify:'patient age in the vignette to match the recording'},
     {code:'Final 3',strip:'D02',vignette:'58-year-old cyclist shows you a 30-second watch ECG.',answer:'AF',reading:'<strong>AF.</strong> Irregularly irregular, no P waves, 30 seconds or more, now reviewed by you.'},
     {code:'Final 4',strip:'SR',vignette:'Pre-operative ECG, no symptoms.',answer:'Sinus rhythm',reading:'<strong>Sinus rhythm.</strong> Upright P wave before every QRS, constant PR interval, regular RR intervals.'},
     {code:'Final 5',strip:'E01',vignette:'71-year-old with an irregular pulse at a script visit.',answer:'AF',reading:'<strong>AF (controlled rate).</strong> Irregularly irregular, no P waves, fibrillatory baseline.'},
     {code:'Final 6',strip:'E05',vignette:'Palpitations, regular pulse of 150.',answer:'Atrial flutter',reading:'<strong>Atrial flutter with 2:1 block.</strong> Look for the second flutter wave hidden near the T wave.'}]}
 ]},
 { id:'L2.8', title:'Lab debrief', meta:{lo:'A-LO2', matrix:'I – reflection', script:'L2 page 8'}, blocks:[
   {k:'p',html:'<p>Two habits from this lab: use the same six steps every time, and never let the computer\'s label replace your own reading.</p>'},
   {k:'reflect',q:'Which mimic catches you out most often in your own practice, and what will you look for next time?'}
 ]}
]},

/* ================= L3 ================= */
{ id:'L3', title:'Watches, handheld ECGs and device reports', screens:[
 { id:'L3.1', title:'Patients are bringing you data', meta:{lo:'A-LO3', script:'L3 page 1'}, blocks:[
   {k:'p',html:'<p>Patients increasingly arrive with a watch notification, a 30-second watch ECG, or a letter from the pacemaker clinic. Your job is to decide: is this <strong>diagnostic</strong>, does it <strong>need confirmation</strong>, or is it <strong>not diagnostic</strong>?</p>'},
   {k:'callout',tone:'evolving',title:'Evolving evidence.',html:'No Australian guideline yet addresses consumer wearables directly. Where this lesson uses international guidance, it is labelled.'}
 ]},
 { id:'L3.2', title:'Three kinds of device', meta:{lo:'A-LO3', matrix:'C – animation (A3)', assets:['A3 animation (placeholder)'], sources:[SRC.ESC, SRC.NHFA], script:'L3 page 2', added:['A3 placeholder']}, blocks:[
   {k:'media',id:'A3',kind:'Animation',len:'60 s',title:'Optical (PPG) vs ECG: what each sensor actually measures',desc:'Followed by the device triage on screen L3.4.'},
   {k:'accordion',items:[
     {t:'<strong>Optical (PPG) alerts.</strong>',html:'<p>A watch or ring senses pulse waves with light and flags an "irregular rhythm". <strong>Not diagnostic on its own:</strong> AF needs ECG confirmation.</p><p class="srcl"><span class="srctag">Source</span> ESC 2024 · International</p>'},
     {t:'<strong>Single-lead ECG (watch, phone or handheld).</strong>',html:'<p>Records a real ECG trace. <strong>Diagnostic if</strong> it shows AF for 30 seconds or more <strong>and a doctor has reviewed the trace</strong>.</p><p class="srcl"><span class="srctag">Source</span> ESC 2024 · International · Class I (ECG documentation, Level A; physician review, Level B); 30-second threshold by consensus</p>'},
     {t:'<strong>Implanted devices (pacemakers, defibrillators, loop recorders).</strong>',html:'<p>Report atrial high-rate episodes (AHRE). <strong>Need confirmation</strong> on the stored electrogram that the episode is AF.</p><p class="srcl"><span class="srctag">Source</span> NHFA/CSANZ 2018 · Australian · Moderate quality, strong recommendation</p>'}]}
 ]},
 { id:'L3.3', title:'What Australian screening found', meta:{lo:'A-LO3', matrix:'H – data reveal', interaction:'Predict, then reveal', sources:[SRC.SMART], script:'L3 page 3', added:['Predict-then-reveal format and distractor options']}, blocks:[
   {k:'p',html:'<p>In the Australian AF-SMART study in Sydney general practice, single-lead screening gave… Estimate first.</p>'},
   {k:'predict',items:[
     {q:'What share of recordings were "possible AF"?',options:['0.5%','3.7%','15%'],answer:'3.7%',v:'3.7%',label:'"possible AF"',src:SRC.SMART},
     {q:'What share were "unclassified"?',options:['1%','9.7%','25%'],answer:'9.7%',v:'9.7%',label:'"unclassified"',src:SRC.SMART},
     {q:'What share of people screened had new AF confirmed?',options:['1.1%','5%','10%'],answer:'1.1%',v:'1.1%',label:'of people screened had new AF confirmed',src:SRC.SMART}]},
   {k:'p',html:'<p>"Unclassified" is common. It means the device couldn\'t decide, not that the rhythm is normal. Look at the trace yourself, repeat the recording, or record a 12-lead ECG.</p>'}
 ]},
 { id:'L3.4', title:'Device triage', meta:{lo:'A-LO3', matrix:'E – classification', interaction:'Sort each result into a bin; real single-lead traces for D02 and D08', assets:['D02, D08 real single-lead AF traces (MIT-BIH AFDB)','I3 real de-identified watch exports (cardiologist to supply)'], sources:[SRC.ESC], verify:['D02/D08 are Holter-derived single-lead traces standing in for watch or handheld exports; replace with real device exports (I3) when supplied'], script:'L3 page 4', added:['Clickable traces for D02 and D08']}, blocks:[
   {k:'sort',prompt:'Sort each result: Diagnostic · Needs confirmation · Not diagnostic.',bins:['Diagnostic','Needs confirmation','Not diagnostic'],items:[
     {id:'D01',t:'Watch PPG "irregular rhythm" notification, no trace',bin:'Needs confirmation',fb:'An optical alert prompts an ECG; it isn\'t a diagnosis'},
     {id:'D02',t:'Watch single-lead ECG, 32 seconds, AF, which you\'ve reviewed',bin:'Diagnostic',fb:'ECG trace, 30 seconds or more, reviewed by a doctor',strip:'D02'},
     {id:'D03',t:'Watch single-lead ECG, 32 seconds, labelled "AF" by the app, not yet reviewed',bin:'Needs confirmation',fb:'The app\'s label isn\'t a doctor\'s reading. Review the trace'},
     {id:'D04',t:'Handheld ECG "unclassified", 30 seconds',bin:'Needs confirmation',fb:'Review the trace; repeat, or record a 12-lead ECG'},
     {id:'D05',t:'Pacemaker report: "AHRE, longest 9 hours", no electrogram reviewed',bin:'Needs confirmation',fb:'Confirm on the electrogram that the episode is AF'},
     {id:'D06',t:'Patient feels "fluttering" at night; no recording',bin:'Not diagnostic',fb:'Symptoms prompt testing; they don\'t confirm AF'},
     {id:'D07',t:'12-lead ECG showing AF, which you\'ve reviewed',bin:'Diagnostic',fb:'The reference standard in general practice'},
     {id:'D08',t:'Single-lead ECG showing AF for 12 seconds only',bin:'Needs confirmation',fb:'Under the 30-second consensus threshold for a single-lead device. Repeat or record a 12-lead [ESC 2024 · International]',strip:'D08'}]}
 ]},
 { id:'L3.5', title:'Case 2: The smartwatch alert', meta:{lo:'A-LO3', matrix:'D – branching', interaction:'Branching; real 30-second single-lead trace at decision 2', assets:['D02 real single-lead trace'], sources:[SRC.ESC], verify:['Current MBS eligibility for ambulatory ECG items'], script:'L3 page 5', added:['Real trace (D02) in place of the D02-style placeholder']}, blocks:[
   {k:'branch',scene:'Ms Priya Nair, 58, a keen cyclist with no medical history, shows you a watch notification ("possible AF") from last week and a 30-second watch ECG recorded at the time. She feels fine today.',decisions:[
     {q:'Is the notification alone a diagnosis?',options:[{t:'Yes.',fb:'An optical alert is a prompt, not a diagnosis.'},{t:'No. Look at the watch ECG trace itself.',ok:true,fb:'Correct. Open the trace in the next decision.'}]},
     {q:'The 30-second trace shows an irregularly irregular rhythm with no P waves. Read it, then decide what you do.',strip:'D02',stripLabel:'Ms Nair\'s watch-style trace (D02)',options:[
       {t:'Review it with the six-step method. If you\'re confident it is AF for 30 seconds or more, document AF as diagnosed and proceed to the first diagnostic consultation.',ok:true,fb:'A doctor-reviewed single-lead ECG of 30 seconds or more can confirm AF (ESC 2024 · International).'},
       {t:'Ignore it, because watches are unreliable.',fb:'A single-lead ECG is a real trace. Review it.'},
       {t:'Ask the cardiologist to report it, and wait.',fb:'That\'s reasonable if you\'re unsure, but you can read it. Use the method from Lesson 2.'}]},
     {q:'Today\'s 12-lead ECG is in sinus rhythm. Does that exclude AF?',options:[
       {t:'Yes.',fb:'No. AF can be paroxysmal. A normal ECG today doesn\'t undo a confirmed trace.'},
       {t:'No. If the watch trace is diagnostic, she has paroxysmal AF. If the trace is unclear, arrange further recording (repeat single-lead recordings when symptomatic, or ambulatory monitoring).',ok:true,fb:'Correct. Ambulatory monitoring is generally arranged through a cardiology service. [VERIFY: current MBS eligibility for ambulatory ECG items]'}]}]},
   {k:'reflect',q:'When a patient shows you a watch ECG, do you look at the trace or the label? What will you do differently?'}
 ]},
 { id:'L3.6', title:'Case 6: The pacemaker report', meta:{lo:'A-LO3', matrix:'D – branching; G – expert dialogue (D1)', assets:['D1 grey-areas dialogue (placeholder)'], sources:[SRC.NHFA, SRC.ESC+' · Evolving evidence'], script:'L3 page 6', added:['D1 placeholder with poll-before / justify-after']}, blocks:[
   {k:'branch',scene:'Mrs Edith Clarke, 81, dual-chamber pacemaker for heart block. The device clinic letter reports "AHRE detected, longest episode 9 hours". She has hypertension and type 2 diabetes. No symptoms.',facts:[
     {t:'What is an AHRE?',html:'<p>Generally an episode longer than 5 minutes with an atrial rate of 170 bpm or more, detected by the device. False positives occur, so the stored electrogram must be checked.</p><p class="srcl"><span class="srctag">Source</span> ESC 2024 · International</p>'},
     {t:'Australian guidance',html:'<p>Interrogate devices regularly for AHRE and confirm them as AF on the electrogram. In asymptomatic patients with atrial-lead pacemakers, consider anticoagulation for device-detected, electrogram-confirmed AF lasting <strong>24 hours or more</strong> with a CHA₂DS₂-VA score of <strong>2 or more</strong>.</p><p class="srcl"><span class="srctag">Source</span> NHFA/CSANZ 2018 · Australian · Moderate quality, strong recommendation</p>'},
     {t:'International alternative',html:'<p>ESC 2024 says a DOAC <strong>may be considered</strong> for device-detected subclinical AF in patients at high stroke risk without high bleeding risk (Class IIb), based on two newer trials.</p><p class="srcl"><span class="srctag">Source</span> ESC 2024 · International · Evolving evidence</p>'},
     {t:'What happens next?',html:'<p>Device-detected AF progresses to clinical AF in about 6–9% of patients a year.</p><p class="srcl"><span class="srctag">Source</span> ESC 2024 · International</p>'}],
    decisions:[
     {q:'Is this AF?',options:[{t:'Yes. The report says AHRE.',fb:'Not yet. It needs electrogram confirmation.'},{t:'Ask the device clinic whether the electrogram confirms AF.',ok:true,fb:'Correct.'}]},
     {q:'The clinic confirms AF on the electrogram; the longest episode was 9 hours. Under the Australian guideline, which threshold applies?',options:[
       {t:'Anticoagulation is recommended because the score is 2 or more',fb:'The Australian guideline links "consider anticoagulation" to episodes of 24 hours or more. This episode was 9 hours.'},
       {t:'The episode is under the 24-hour Australian threshold. Calculate CHA₂DS₂-VA, discuss with the cardiology team, and make a shared decision. Explain to her what device-detected AF means and the chance it becomes clinical AF.',ok:true,fb:'Correct. This is an area of evolving evidence, and international guidance differs. Shared decision-making and specialist input are appropriate. (Treatment choice is outside this course.)'}]}]},
   {k:'media',id:'D1',kind:'Expert dialogue video',len:'3 min',title:'Grey areas: cardiologist and GP on watch ECGs and AHRE, including the Australian 24-hour rule vs ESC 2024',desc:'Poll before; justify after.'},
   {k:'reflect',q:'How do you currently handle device-clinic letters that mention AHRE?'}
 ]}
]},

/* ================= L4 ================= */
{ id:'L4', title:'Higher-risk groups: after TIA, and First Nations patients', screens:[
 { id:'L4.1', title:'After TIA: a normal ECG doesn\'t exclude AF', meta:{lo:'A-LO1', sources:[SRC.SF, SRC.NHFA], script:'L4 page 1'}, blocks:[
   {k:'p',html:'<p>All patients with TIA should be investigated for AF with an ECG at initial assessment, and referred for possible prolonged cardiac monitoring as required.</p>'},
   {k:'src',t:'Stroke Foundation 2025 · Australian · Strong recommendation'},
   {k:'p',html:'<p>For embolic stroke of undetermined source (ESUS), longer-term external or implantable ECG monitoring should be used.</p>'},
   {k:'src',t:'NHFA/CSANZ 2018 · Australian · Moderate quality, strong recommendation'}
 ]},
 { id:'L4.2', title:'Case 5: The TIA patient', meta:{lo:'A-LO1', matrix:'D – branching', assets:['SR real strip (PTB-XL 215) as the clinic ECG'], sources:[SRC.SF], verify:['FRACGP to confirm local referral wording'], script:'L4 page 2', added:['Real sinus-rhythm strip shown at decision 1']}, blocks:[
   {k:'branch',scene:'Mr George Papadopoulos, 74, had 20 minutes of right arm weakness yesterday that has fully resolved. Your clinic ECG shows sinus rhythm.',decisions:[
     {q:'AF has been excluded. True or false?',strip:'SR',stripLabel:'Clinic ECG (sinus rhythm)',options:[{t:'True.',fb:'A single ECG captures seconds. Paroxysmal AF can be missed.'},{t:'False. Paroxysmal AF is still possible.',ok:true,fb:'Correct.'}]},
     {q:'What is your priority?',options:[
       {t:'Book a routine review in 3 months.',fb:'TIA needs urgent assessment through the local TIA or stroke pathway.'},
       {t:'Arrange urgent assessment through the local TIA or stroke pathway, and make sure prolonged cardiac monitoring is part of the work-up.',ok:true,fb:'Correct, per the Stroke Foundation. Work with the stroke team; they will often arrange the monitoring. [VERIFY: FRACGP to confirm local referral wording]'}]}]},
   {k:'reflect',q:'In your area, who arranges prolonged cardiac monitoring after TIA, and how would you check it happened?'}
 ]},
 { id:'L4.3', title:'Aboriginal and Torres Strait Islander patients: why earlier', meta:{lo:'A-LO1', matrix:'H – data reveal', interaction:'Predict, then reveal', sources:[SRC.AIHW, SRC.CHR], script:'L4 page 3', added:['Predict-then-reveal format and distractor options']}, blocks:[
   {k:'predict',items:[
     {q:'AF hospitalisation rates for First Nations people, compared with the non-Indigenous rate (age-adjusted, 2021–22):',options:['About the same','1.8 times','4 times'],answer:'1.8 times',v:'1.8 times',label:'the non-Indigenous AF hospitalisation rate (age-adjusted, 2021–22).',src:SRC.AIHW},
     {q:'AF death rates (age-standardised, 2020–22):',options:['About the same','1.8 times as high','3 times as high'],answer:'1.8 times as high',v:'1.8 times as high',label:'AF death rates (age-standardised, 2020–22).',src:SRC.AIHW},
     {q:'How much younger, on average, were Indigenous Australians with AF?',options:['About 5 years','About 10 years','About 16 years'],answer:'About 16 years',v:'15.9 years younger',label:'on average than non-Indigenous Australians with AF (95% CI 11.5–20.4).',src:SRC.CHR}]}
 ]},
 { id:'L4.4', title:'What to do, and what is changing', meta:{lo:'A-LO1', matrix:'G – evolving evidence', sources:[SRC.NG, SRC.CHR+' · Evolving evidence'], verify:['FRACGP to confirm the National Guide wording on a lower threshold for younger people with rheumatic heart disease'], script:'L4 page 4'}, blocks:[
   {k:'compare',cols:[{h:'Current Australian default',html:'<p>Pulse palpation, then a full ECG or handheld rhythm strip when indicated, opportunistically and <strong>annually from over 50</strong>, for example at the annual health check. Good practice point.</p><p class="srcl"><span class="srctag">Source</span> National Guide 2024 · Australian</p>'},{h:'Newer evidence (evolving)',html:'<p>An expert panel recommended opportunistic AF screening for Indigenous Australians <strong>from 55</strong>, or earlier if CHA₂DS₂-VASc is 2 or more.</p><p class="srcl"><span class="srctag">Source</span> Christie 2026 · Australian · Evolving evidence</p>'}]},
   {k:'p',html:'<p>For now, follow the National Guide (over 50). It is the lower age, and it fits the annual health check.</p><p class="verify">[VERIFY: FRACGP to confirm the National Guide wording on a lower threshold for younger people with rheumatic heart disease]</p>'}
 ]},
 { id:'L4.5', title:'Culturally safe case finding', meta:{lo:'A-LO1', matrix:'F – co-designed modelled conversation (V3)', assets:['V3 (placeholder; dependent on co-design)'], script:'L4 page 5', verify:['Co-design with {{ABORIGINAL_CODESIGNER_NAME}} and an ACCHO before release']}, blocks:[
   {k:'quote',html:'"Cultural safety is determined by Aboriginal and Torres Strait Islander individuals, families and communities. Culturally safe practice is the ongoing critical reflection of health practitioner knowledge, skills, attitudes, practising behaviours and power differentials in delivering safe, accessible and responsive healthcare free of racism."',cite:'Ahpra definition, adopted by the RACGP'},
   {k:'h',t:'In practice'},
   {k:'list',items:['Work with Aboriginal health workers and Aboriginal and Torres Strait Islander health practitioners. They are often the first to find an irregular pulse.','Explain what the check is for, and what happens if it is irregular, in plain language and on the patient\'s terms.','Ask about family history and rheumatic heart disease.']},
   {k:'media',id:'V3',kind:'Video',len:'2–3 min',title:'Culturally safe annual health check: Aboriginal health practitioner and GP',desc:'Co-designed with {{ABORIGINAL_CODESIGNER_NAME}} and an ACCHO; consent and cultural authorisation. Followed by: choose the next line; reflection.'},
   {k:'callout',tone:'draft',title:'Cultural sensitivity:',html:'this lesson includes a scenario involving an Aboriginal patient. It will be finalised with {{ABORIGINAL_CODESIGNER_NAME}} before release.'}
 ]},
 { id:'L4.6', title:'Case 4: Annual health check (co-design pending)', meta:{lo:'A-LO1', matrix:'D – branching', sources:[SRC.NHFA], verify:['Name, community, setting and forms of address to be confirmed through co-design'], script:'L4 page 6'}, blocks:[
   {k:'branch',notice:'CO-DESIGN PENDING. [Name, community, setting and forms of address to be confirmed through co-design]',scene:'Ms Margaret Collins, 52, an Aboriginal woman, attends her annual health check at an Aboriginal community-controlled health service in a regional town. She has a history of rheumatic heart disease. The Aboriginal health practitioner, Shane, tells you her pulse felt irregular.',decisions:[
     {q:'Shane has found an irregular pulse. What do you do?',options:[
       {t:'Recheck the pulse yourself and record a 12-lead ECG today (or a handheld rhythm strip if a 12-lead isn\'t available), explaining to Ms Collins what you\'re checking and why.',ok:true,fb:'Correct. It also recognises Shane\'s finding and keeps him in the team.'},
       {t:'Book an ECG at the hospital next month.',fb:'Confirm it today if you can; delay risks losing the finding.'}]},
     {q:'The ECG confirms AF. What makes her echocardiogram especially important?',options:[
       {t:'Her rheumatic heart disease: the echo looks for mitral stenosis, which changes anticoagulant options, and for left ventricular function.',ok:true,fb:'Correct. Moderate to severe mitral stenosis is a contraindication to NOACs/DOACs. <em>Source: NHFA/CSANZ 2018 · Australian</em> (Treatment choice is outside this course; the echo result shapes it.)'},
       {t:'It isn\'t important; she\'s under 65.',fb:'An echo is recommended for everyone with newly diagnosed AF, and her history makes it essential.'}]}]},
   {k:'reflect',q:'Who in your practice could find an irregular pulse first? How do you make sure their finding reaches you?'}
 ]}
]},

/* ================= L5 ================= */
{ id:'L5', title:'The first diagnostic consultation', screens:[
 { id:'L5.1', title:'Name it: classification', meta:{lo:'A-LO4', matrix:'E – classification', interaction:'Matching', sources:[SRC.NHFA, '"First-diagnosed": '+SRC.ESC], script:'L5 page 1'}, blocks:[
   {k:'match',prompt:'Match each definition to its type.',choices:['First-diagnosed','Paroxysmal','Persistent','Long-standing persistent','Permanent'],items:[
     {t:'AF not diagnosed before, whatever the symptoms, pattern or duration',answer:'First-diagnosed'},
     {t:'Ends on its own or with treatment within 7 days',answer:'Paroxysmal'},
     {t:'Lasts more than 7 days, including episodes cardioverted after 7 days',answer:'Persistent'},
     {t:'Continuous for 12 months or more, where rhythm control is being pursued',answer:'Long-standing persistent'},
     {t:'A shared decision has been made to stop trying to restore sinus rhythm (a clinical choice, not a disease state)',answer:'Permanent'}]},
   {k:'src',t:'NHFA/CSANZ 2018 · Australian; "First-diagnosed": ESC 2024 · International'}
 ]},
 { id:'L5.2', title:'The first consultation checklist', meta:{lo:'A-LO4', matrix:'E – rules; D – modelled consultation (V4)', interaction:'Step-by-step reveal', assets:['V4 (placeholder)'], sources:[SRC.NHFA, SRC.ESC+' (addition)'], verify:['Whether to include the ESC 2024 additions'], script:'L5 page 2', added:['Step reveal; V4 placeholder']}, blocks:[
   {k:'process',prompt:'Before each step appears, name what comes next.',steps:[
     {t:'1. Stable?',html:'Check haemodynamic stability and severe symptoms first. If unstable, arrange emergency care.'},{t:'2. Triggers?',html:'Look for sepsis, recent surgery, thyrotoxicosis and electrolyte imbalance.'},
     {t:'3. 12-lead ECG',html:'for everyone (strong).'},{t:'4. Transthoracic echo',html:'for all newly diagnosed AF (low quality, strong). It looks for mitral stenosis and left ventricular dysfunction.'},
     {t:'5. TSH',html:'for new AF, but delay it in acutely ill patients (moderate quality, strong).'},{t:'6. Risk factors:',html:'hypertension, diabetes, heart failure, valve disease, alcohol, obesity, sleep apnoea.'},
     {t:'7. Stroke risk:',html:'CHA₂DS₂-VA.'},{t:'8. Bleeding risk:',html:'correct the modifiable factors.'}],
    after:'<p class="srcl"><span class="srctag">Source</span> NHFA/CSANZ 2018 · Australian.</p><p><strong>International addition (ESC 2024):</strong> also consider full blood count, kidney and liver function, electrolytes, and glucose or HbA1c, and don\'t let waiting for an echo delay a decision on anticoagulation. <span class="verify">[VERIFY: whether to include]</span></p>'},
   {k:'media',id:'V4',kind:'Video',len:'3 × 60 s',title:'Modelled first consultation (patient actor, 3 segments with pause points: "what do you order next?")',desc:'Choose at each pause.'}
 ]},
 { id:'L5.3', title:'Commit, then reveal: which test waits?', meta:{lo:'A-LO4', sources:[SRC.NHFA], script:'L5 page 3', added:['Feedback for options A, C and D (draft)']}, blocks:[
   {k:'mcq',q:'Mr Singh, 66, presents unwell with pneumonia and new AF. Which test does the Australian guideline say to delay until he\'s recovered?',options:[
     {t:'12-lead ECG',fb:'The ECG is recommended for everyone with AF and is needed now.'},
     {t:'TSH',ok:true,fb:'"TSH should be delayed in acutely ill patients." NHFA/CSANZ 2018 · Australian'},
     {t:'Echocardiogram',fb:'The echo is recommended for all newly diagnosed AF; the guideline does not single it out to delay in acute illness.'},
     {t:'Electrolytes',fb:'Electrolyte imbalance is a trigger to look for now, not later.'}]}
 ]},
 { id:'L5.4', title:'CHA₂DS₂-VA: Australia\'s score', meta:{lo:'A-LO5', matrix:'E – interactive calculator (I4)', interaction:'Calculator with VA/VASc comparison', assets:['I4 calculator (built)'], sources:[SRC.NHFA], verify:['ESC 2024 class for CHA₂DS₂-VA'], script:'L5 page 4', added:['Interactive calculator replaces the static table (table kept)']}, blocks:[
   {k:'table',head:['Letter','Risk factor','Points'],rows:[['C','Congestive heart failure','1'],['H','Hypertension','1'],['A₂','Age 75 or over','2'],['D','Diabetes','1'],['S₂','Prior stroke, TIA or thromboembolism','2'],['V','Vascular disease','1'],['A','Age 65–74','1']]},
   {k:'p',html:'<p>Score 2 or more: anticoagulation is recommended. Score 1: consider it. Score 0: it is not recommended. Re-check the score every year in low-risk patients who aren\'t anticoagulated.</p>'},
   {k:'src',t:'NHFA/CSANZ 2018 · Australian · Moderate quality, strong (score); low quality, strong (yearly re-check)'},
   {k:'calc'},
   {k:'callout',tone:'info',title:'VA or VASc?',html:'Australia recommended CHA₂DS₂-VA, the score without sex, from 2018. ESC adopted it in 2024. You\'ll still see CHA₂DS₂-VASc (which adds 1 point for female sex) in older tools, and the RACGP curriculum lists "CHADsVASC2". In Australia, use <strong>CHA₂DS₂-VA</strong>. <span class="verify">[VERIFY: ESC 2024 class]</span>'}
 ]},
 { id:'L5.5', title:'Calculator practice', meta:{lo:'A-LO5', matrix:'E – calculate', interaction:'Commit a score, then reveal', script:'L5 page 5'}, blocks:[
   {k:'calcPractice',items:[
     {t:'<strong>Mrs Walsh, 77, hypertension.</strong>',score:3,fb:'<strong>3</strong> (age 75+ = 2, hypertension = 1). Anticoagulation recommended.'},
     {t:'<strong>Mr Lee, 68, type 2 diabetes.</strong>',score:2,fb:'<strong>2</strong> (age 65–74 = 1, diabetes = 1). Anticoagulation recommended.'},
     {t:'<strong>Ms Ferreira, 70, no other conditions.</strong>',score:1,fb:'<strong>1</strong> (age 65–74). Consider anticoagulation. (Under CHA₂DS₂-VASc she would score 2. This is why the score matters.)'},
     {t:'<strong>Mr O\'Brien, 59, previous TIA, hypertension.</strong>',score:3,fb:'<strong>3</strong> (stroke or TIA = 2, hypertension = 1). Anticoagulation recommended.'},
     {t:'<strong>Ms Tran, 52, no risk factors.</strong>',score:0,fb:'<strong>0</strong>. Not recommended; re-check yearly.'}]}
 ]},
 { id:'L5.6', title:'Bleeding risk: what you can change', meta:{lo:'A-LO5', sources:[SRC.NHFA], verify:['Confirm the exact thresholds in the guideline'], script:'L5 page 6'}, blocks:[
   {k:'multi',q:'Which of these are modifiable bleeding risk factors to address at the first consultation? (Select all that apply.)',options:[
     {t:'Uncontrolled hypertension (systolic over 160 mmHg)',ok:true},{t:'Labile INR in a patient already on warfarin',ok:true},{t:'Taking NSAIDs or antiplatelet medicines',ok:true},{t:'Alcohol over 8 standard drinks a week',ok:true},{t:'Age 75 or over',fb:'(a risk factor, but not modifiable)'}],
    explain:'Source: NHFA/CSANZ 2018 · Australian <span class="verify">[VERIFY: confirm the exact thresholds in the guideline]</span>'},
   {k:'p',html:'<p>Australian guidance focuses on correcting reversible bleeding risks rather than on a bleeding score alone. The RACGP curriculum still lists HAS-BLED, an international tool, which you may see in practice.</p>'}
 ]},
 { id:'L5.7', title:'Pulling it together: Case 1 continued', meta:{lo:'A-LO4, A-LO5', matrix:'D – case', interaction:'Ordering; MCQs', assets:['E01 (Mr Thompson\'s ECG)'], script:'L5 page 7', added:['Feedback for distractors (draft)','E01 shown for continuity']}, blocks:[
   {k:'p',html:'<p><strong>Scene:</strong> Back to Mr Ray Thompson, 71, hypertension, now with AF confirmed on his ECG. He\'s well, BP 132/80, HR 84 in AF.</p>'},
   {k:'ecg',strip:'E01',label:'Mr Thompson\'s ECG (E01)'},
   {k:'order',prompt:'Put the first-consultation steps in order.',items:['stability','triggers','ECG (done)','echo and TSH','risk factors','CHA₂DS₂-VA','bleeding risks','explanation and shared decision-making']},
   {k:'mcq',q:'His CHA₂DS₂-VA score is:',options:[{t:'1',fb:'Count both his age (65–74 = 1) and his hypertension (1).'},{t:'2',ok:true,fb:'(age 65–74 = 1, hypertension = 1) → Anticoagulation is recommended. The choice of agent is a separate conversation, outside this course.'},{t:'3',fb:'Age 75 or over scores 2; he is 71, so age scores 1.'}]},
   {k:'mcq',q:'How would you classify his AF today?',options:[{t:'Paroxysmal',fb:'You don\'t yet know whether it will end within 7 days.'},{t:'First-diagnosed',ok:true,fb:'The pattern (paroxysmal, persistent) becomes clear over time.'},{t:'Permanent',fb:'Permanent describes a shared decision to stop pursuing sinus rhythm, not a new finding.'}]},
   {k:'reflect',q:'Which step on the checklist do you most often leave out of a first AF consultation?'}
 ]}
]},

/* ================= L6 ================= */
{ id:'L6', title:'Post-test, action plan and evaluation', screens:[
 { id:'L6.1', title:'Post-test (12 case-based questions)', meta:{lo:'All', matrix:'Assessment', interaction:'Case-based MCQs with explanations; real strips for Q5 and Q6', assets:['E10 (Q5), E06 (Q6); E07 MAT candidate stands in for E12 (Q4)'], verify:['Q4: cardiologist','Pass mark 9 of 12 (faculty to confirm)','Post-test strips must differ from practice strips in the final build'], script:'L6 page 1', added:['Real strips attached to Q5 and Q6 (review build reuses practice strips)']}, blocks:[
   {k:'mcq',id:'Q1',q:'(A-LO1) Mrs Kowalski, 79, attends for a skin check. She has never had a rhythm check documented. The automatic BP machine shows no flag. Best next step?',options:[{t:'No action'},{t:'Palpate the pulse or auscultate the heart',ok:true},{t:'Refer for systematic screening with a 14-day patch'},{t:'Recheck the BP with a different machine'}],explain:'Opportunistic palpation or auscultation is a strong recommendation for people aged 65 and over, and automatic BP machines can miss AF (Red Book 2024 · Australian).'},
   {k:'mcq',id:'Q2',q:'(A-LO1) Which patient has the strongest Australian recommendation for an opportunistic rhythm check today?',options:[{t:'55-year-old non-Indigenous man, no symptoms'},{t:'53-year-old Torres Strait Islander man at his annual health check',ok:true},{t:'40-year-old woman with anxiety'},{t:'60-year-old man with a normal ECG last year'}],explain:'The National Guide recommends annual opportunistic palpation from over 50 for Aboriginal and Torres Strait Islander people (good practice point). Systematic screening of asymptomatic people aged 50 and over has insufficient evidence (Red Book 2024).'},
   {k:'mcq',id:'Q3',q:'(A-LO1) A 70-year-old with a TIA yesterday has sinus rhythm on today\'s ECG. What\'s correct?',options:[{t:'AF is excluded'},{t:'Prolonged cardiac monitoring should be considered as part of the TIA work-up',ok:true},{t:'Repeat the ECG in 12 months'},{t:'Only a stroke, not a TIA, needs monitoring'}],explain:'Stroke Foundation 2025 (strong): ECG at initial assessment and referral for possible prolonged cardiac monitoring.'},
   {k:'mcq',id:'Q4',strip:'E07',stripLabel:'Q4 strip (MAT candidate; E12 to be supplied)',q:'(A-LO2) Strip [E12]: irregular rhythm, with P waves of at least three different shapes, rate 115. Most likely:',options:[{t:'AF'},{t:'Multifocal atrial tachycardia',ok:true},{t:'Atrial flutter'},{t:'Sinus tachycardia'}],explain:'Distinct, varying P waves argue against AF. [VERIFY: cardiologist]'},
   {k:'mcq',id:'Q5',q:'(A-LO2) The 12-lead computer report reads "AF". The patient has a marked tremor, and the QRS complexes are regular. Next step?',strip:'E10',stripLabel:'Q5 strip (candidate)',options:[{t:'Diagnose AF'},{t:'Review the trace, suspect artefact, and repeat the recording with the limbs supported',ok:true},{t:'Start the AF work-up'},{t:'Refer urgently'}],explain:'Regular QRS complexes argue against AF. Review the trace yourself; computer labels can be wrong.'},
   {k:'mcq',id:'Q6',q:'(A-LO2) Strip E06: organised saw-tooth atrial waves with varying RR intervals. Most likely:',strip:'E06',stripLabel:'Q6 strip (E06)',options:[{t:'AF'},{t:'Atrial flutter with variable block',ok:true},{t:'Sinus arrhythmia'},{t:'Frequent PACs'}],explain:'Organised atrial waves mean flutter, even with an irregular ventricular rhythm.'},
   {k:'mcq',id:'Q7',q:'(A-LO3) A watch PPG alert says "irregular rhythm". No ECG trace is available. This result is:',options:[{t:'Diagnostic'},{t:'Needs confirmation with an ECG',ok:true},{t:'Not relevant'}],explain:'Optical alerts are not diagnostic on their own (ESC 2024 · International).'},
   {k:'mcq',id:'Q8',q:'(A-LO3) A single-lead handheld result is "unclassified". Best next step?',options:[{t:'Reassure: no AF'},{t:'Review the trace yourself and repeat, or record a 12-lead ECG',ok:true},{t:'Diagnose AF'}],explain:'In AF-SMART, 9.7% of tracings were unclassified (Australian). "Unclassified" isn\'t "normal".'},
   {k:'mcq',id:'Q9',q:'(A-LO3) A pacemaker report shows electrogram-confirmed AF of 30 hours. CHA₂DS₂-VA is 3. Under the Australian guideline:',options:[{t:'No action, because it is device-detected'},{t:'Anticoagulation should be considered',ok:true},{t:'Anticoagulation is contraindicated'}],explain:'NHFA/CSANZ 2018: consider anticoagulation for electrogram-confirmed AF of 24 hours or more with CHA₂DS₂-VA of 2 or more.'},
   {k:'mcq',id:'Q10',q:'(A-LO4) Which is recommended for every patient with newly diagnosed AF?',options:[{t:'Holter monitor'},{t:'Transthoracic echocardiogram',ok:true},{t:'CT pulmonary angiogram'},{t:'Exercise test'}],explain:'NHFA/CSANZ 2018: TTE for all newly diagnosed AF (low quality, strong).'},
   {k:'mcq',id:'Q11',q:'(A-LO4) AF that ended on its own after 2 days is:',options:[{t:'Persistent'},{t:'Paroxysmal',ok:true},{t:'Permanent'},{t:'Long-standing persistent'}],explain:'Paroxysmal AF ends on its own or with treatment within 7 days.'},
   {k:'mcq',id:'Q12',q:'(A-LO5) A 72-year-old woman with heart failure and new AF. CHA₂DS₂-VA?',options:[{t:'1'},{t:'2',ok:true},{t:'3'},{t:'4'}],explain:'Age 65–74 = 1, heart failure = 1. Sex is not counted in CHA₂DS₂-VA.'},
   {k:'callout',tone:'info',title:'Pass mark (proposed):',html:'9 of 12 (75%). [Faculty to confirm]'}
 ]},
 { id:'L6.2', title:'Your action plan', meta:{lo:'Transfer', matrix:'I – commitment to change', script:'L6 page 2'}, blocks:[
   {k:'reflect',id:1,required:true,q:'Write one specific change you\'ll make in the next 4 weeks. Name the behaviour, when you\'ll do it, and how you\'ll know it\'s happened.',example:'<em>Example: "From Monday, I\'ll feel the pulse of every patient aged 65 and over at their script or chronic-disease visits, and record \'pulse regular/irregular\' in the notes."</em>'},
   {k:'reflect',id:2,q:'What might get in the way, and how will you handle it?'}
 ]},
 { id:'L6.3', title:'Next steps in the pathway', meta:{assets:['J1 job aid (placeholder)'], script:'L6 page 3', verify:['Heart Foundation patient information link to be confirmed']}, blocks:[
   {k:'list',items:['<strong>Part 2 – live virtual workshop (Reviewing performance):</strong> bring your own data from 10 of your patients and one uncertain ECG or device result.','<strong>Part 3 – practice audit (Measuring outcomes):</strong> measure your case finding using your own de-identified data, and test a change over two PDSA cycles.']},
   {k:'media',id:'J1',kind:'Download',title:'One-page AF diagnosis pathway [to be designed]',desc:'Plus Heart Foundation patient information on AF [link to be confirmed].'}
 ]},
 { id:'L6.4', title:'Evaluation', meta:{matrix:'Evaluation', script:'L6 page 4', verify:['Four RACGP mandatory questions are word for word']}, blocks:[
   {k:'eval',items:[
     {q:'Please rate to what degree the learning outcomes of the program were met.',opts:['Not met','Partially met','Entirely met']},
     {q:'Please rate to what degree this CPD activity met your expectation about content; delivery; for live presentations – presenters/facilitators; or for eLearning – learning management systems.',opts:['Not met','Partially met','Entirely met']},
     {q:'Would you likely recommend this CPD activity to a colleague?',opts:['Yes','No'],free:'Why?'},
     {q:'Would you likely change anything in your practice as a result of this CPD activity?',opts:['Yes','No'],free:'Why?'},
     {q:'What one specific change will you make, and by when?',free:'Your answer'},
     {q:'Was any content biased or commercially influenced?',opts:['Yes','No'],free:'Details'},
     {q:'Accessibility: did anything stop you using the course?',free:'Your answer'}]},
   {k:'p',html:'<p class="small"><strong>Note:</strong> Your certificate does not depend on completing this evaluation.</p>'}
 ]}
]},

/* ================= L7 ================= */
{ id:'L7', title:'Booster questions (weeks 1–3)', screens:[
 { id:'L7.1', title:'Week 1', meta:{lo:'A-LO2, A-LO5', matrix:'A – spaced image-based practice (B1)', assets:['E06 stands in for E13 (cardiologist to select)'], verify:['Cardiologist to select E13'], script:'L7', added:['Real strip in place of E13 placeholder; vignette added']}, blocks:[
   {k:'p',html:'<p>Two quick questions a week for three weeks. Any you miss come back the following week.</p>'},
   {k:'ecgPractice',choices:['AF','Atrial flutter'],items:[{code:'B1 (E13)',strip:'E06',vignette:'Commit, then reveal: AF or flutter?',answer:'Atrial flutter',reading:'<strong>Atrial flutter (variable block).</strong> The ventricular rhythm is irregular, but the atrial waves are organised and regular.',verify:'cardiologist to select'}]},
   {k:'calcPractice',items:[{t:'<strong>B2.</strong> An 80-year-old with diabetes: CHA₂DS₂-VA?',score:3,fb:'<strong>3</strong> (age 75+ = 2, diabetes = 1)'}]}
 ]},
 { id:'L7.2', title:'Week 2', meta:{lo:'A-LO3, A-LO2', matrix:'A – spaced practice', assets:['D08-style trace for B3; E10 stands in for E14'], sources:[SRC.ESC], verify:['Cardiologist to select E14'], script:'L7', added:['Real strips in place of placeholders']}, blocks:[
   {k:'mcq',id:'B3',q:'A watch ECG shows AF for 20 seconds, which you\'ve reviewed. Diagnostic?',options:[{t:'Diagnostic',fb:'Under the 30-second consensus threshold for a single-lead device.'},{t:'Needs confirmation',ok:true,fb:'Under the 30-second consensus threshold (ESC 2024 · International).'}]},
   {k:'ecgPractice',choices:['AF','Artefact'],items:[{code:'B4 (E14)',strip:'E10',vignette:'Commit, then reveal: AF or artefact?',answer:'Artefact',reading:'<strong>Artefact.</strong> The QRS complexes underneath the noise are regular.',verify:'cardiologist to select'}]}
 ]},
 { id:'L7.3', title:'Week 3', meta:{lo:'A-LO1, A-LO4', script:'L7', added:['Distractor options for B5 and B6']}, blocks:[
   {k:'mcq',id:'B5',q:'From what age do Australian guidelines recommend opportunistic pulse checks for everyone?',options:[{t:'50',fb:'50 is the National Guide age for Aboriginal and Torres Strait Islander people; for everyone it is 65.'},{t:'65',ok:true,fb:'65 and over (Red Book 2024 · Australian).'},{t:'75',fb:'Earlier than that: 65 and over.'}]},
   {k:'mcq',id:'B6',q:'Which test is delayed in acutely ill patients with new AF?',options:[{t:'12-lead ECG',fb:'Needed for everyone, now.'},{t:'TSH',ok:true,fb:'TSH (NHFA/CSANZ 2018 · Australian).'},{t:'Echocardiogram',fb:'Recommended for all newly diagnosed AF.'}]}
 ]}
]}
]};
})();
