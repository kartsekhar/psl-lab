/* PSL LAB experimental geometry scoring engine. Deterministic; not population-calibrated. */
(function(root){
  const TIERS = [
    {max:1.0,label:'Incel',long:'Satirical bottom-band label'},
    {max:2.9,label:'Sub-3',long:'Below 3 on this entertainment scale'},
    {max:3.9,label:'LTN',long:'Low-tier normie'},
    {max:4.9,label:'MTN',long:'Mid-tier normie'},
    {max:5.9,label:'HTN',long:'High-tier normie'},
    {max:6.9,label:'Chadlite / Stacylite',long:'Chadlite / Stacylite'},
    {max:7.9,label:'Chad / Stacy',long:'Chad / Stacy'},
    {max:8.0,label:'True Adam / True Eve',long:'Idealized top label'}
  ];
  function clamp(v,min,max){return Math.max(min,Math.min(max,v));}
  function displayedScore(v){return Math.round(clamp(Number(v)||0,0,8)*10)/10;}
  function tierFor(v){const s=displayedScore(v);return (TIERS.find(t=>s<=t.max)||TIERS[TIERS.length-1]).label;}
  function scoreGeometry(features){
    const valid=features.filter(f=>Number.isFinite(f.score)&&f.confidence!=='unavailable');
    if(valid.length<3) return {score:null,confidence:'very low',coverage:valid.length,weights:[],components:[],limitations:['Fewer than three usable geometric measurements; no score generated.']};
    const base={harmony:.30,jaw:.26,eye:.22,definition:.22};
    const total=valid.reduce((s,f)=>s+(base[f.key]||0),0);
    const weights=valid.map(f=>({key:f.key,weight:(base[f.key]||0)/total}));
    const mean=valid.reduce((s,f)=>s+f.score*(base[f.key]||0),0)/total;
    const weakest=Math.min(...valid.map(f=>f.score));
    const consistencyPenalty=Math.max(0,5.5-weakest)*.18;
    // Conservative ceiling: four rough geometry signals cannot justify 7–8 claims.
    const coverageCap=valid.length===4?6.2:5.8;
    const HARSHNESS=2.0; // points removed from every rating; raise for harsher scores
    const score=displayedScore(clamp(mean*.80-consistencyPenalty,0,coverageCap)-HARSHNESS);
    return {score,confidence:'low',coverage:valid.length,weights,components:valid.map(f=>({key:f.key,raw:f.raw??null,normalizedScore:Math.round(Math.max(0,f.score-HARSHNESS)*10)/10,confidence:f.confidence||'low'})),mean:Math.round(mean*100)/100,consistencyPenalty:Math.round(consistencyPenalty*100)/100,coverageCap,limitations:['Experimental geometry heuristic; not calibrated to a representative population.','Only available landmark-derived geometry contributes. Skin, contrast, grooming, and real-world presentation are not measured.','The current four-measurement pipeline caps the score at 6.2 to avoid unsupported elite-tier claims.']};
  }
  function ceilingFor(current, prefs){
    if(current==null)return {score:null,gain:null,areas:[],fixed:['Underlying bone structure','Natural eye spacing','Fundamental facial proportions','Genetic characteristics'],note:'A ceiling cannot be estimated without a current geometry score.'};
    const p=prefs||{};const areas=[];let gain=0;
    function add(name,level,amount,reason){areas.push({name,level,opportunity:amount,reason});gain+=amount;}
    if(p.hair==='yes')add('Haircut / hairstyle','Moderate',.18,'User requested haircut guidance; presentation change only.');
    if(p.grooming==='needs-work')add('Grooming','Moderate',.16,'User self-reported grooming as an improvement goal.');
    if(p.skin==='concern')add('Skincare presentation','Limited',.12,'User selected a skin concern; no photo-based skin diagnosis.');
    if(p.photo==='poor')add('Photo presentation','Moderate',.12,'Lighting or angle was self-reported as improvable.');
    if(!areas.length)add('Actionable factors','Unknown',0,'No actionable presentation opportunities were identified from the optional inputs.');
    const ceiling=displayedScore(Math.min(6.8,current+gain));
    return {score:ceiling,gain:displayedScore(ceiling-current),areas,fixed:[ 'Underlying bone structure','Natural eye spacing','Fundamental facial proportions','Genetic characteristics' ],note:'Experimental scenario estimate, not a forecast or guarantee. Improvements are presentation-oriented and may not change the geometric score.'};
  }
  function priority(opportunity,confidence,actionability,relevance){return +(clamp(opportunity,0,1)*clamp(confidence,0,1)*clamp(actionability,0,1)*clamp(relevance,0,1)).toFixed(3);}
  function compareToProfiles(metrics,profiles){
    const keys=['widthHeight','eyeRatio','jawRatio','lowerRatio','midfaceRatio'];
    return profiles.map(p=>{let d=0,n=0;keys.forEach(k=>{if(Number.isFinite(metrics[k])&&Number.isFinite(p.center[k])){const range=p.spread[k]||.1;d+=Math.pow((metrics[k]-p.center[k])/range,2);n++;}});return {id:p.id,label:p.label,distance:n?Math.sqrt(d/n):null,matched:n};}).filter(x=>x.distance!==null).sort((a,b)=>a.distance-b.distance);
  }
  function buildRecommendations(input){
    const p=input.preferences||{};const rows=[];
    const add=(id,title,detail,opportunity,confidence,actionability,relevance,cost='free')=>rows.push({id,title,detail,cost,priority:priority(opportunity,confidence,actionability,relevance)});
    const fs=input.featureScores||[];const weak=fs.filter(f=>Number.isFinite(f.normalizedScore)).sort((a,b)=>a.normalizedScore-b.normalizedScore)[0];
    if(weak){const context={jaw:['Jawline / chin geometry is a low-confidence estimate','Jaw shape is largely anatomical. Skip jaw trainers and bone-growth claims; focus on haircut framing and consistent photo angle.'],eye:['Eye-area spacing estimate is the lowest measured signal','This is spacing geometry, not eye attractiveness. If you want a reversible styling option, try subtle brow grooming or hair framing—no product changes eye shape.'],harmony:['Facial-harmony estimate is the lowest measured signal','This combines rough proportions and symmetry landmarks. Recheck with a straight-on photo; do not treat the result as a diagnosis or a feature to physically change.'],definition:['Facial-definition estimate is the lowest measured signal','This is not a body-fat estimate. Do not infer that you should lose weight; use consistent photo conditions and presentation choices.']};const c=context[weak.key];if(c)add('scan-'+weak.key,c[0],c[1],.55,.35,.75,.8);}
    if(p.hair==='yes')add('hair','Review haircut framing','Ask a barber for a cut that works with your hair texture, face-framing preference, and maintenance time.',.75,.85,.9,.95);
    if(p.grooming==='needs-work')add('groom','Pick one grooming upgrade','Choose one manageable detail—haircut maintenance, facial-hair edges, or subtle brow tidying—and keep it consistent.',.65,.8,.9,.9);
    if(p.skin==='concern')add('skin','Clarify your skin concern first','Use products you already tolerate; add only one evidence-based product at a time and follow its label. A photo does not diagnose skin conditions.',.45,.45,.65,.9,p.budget==='free'?'free':'optional');
    if(p.photo==='poor')add('photo','Improve photo conditions','Use even natural light, a straight-on camera at eye level, and a neutral expression before comparing scans.',.65,.9,1,.9);
    if(!rows.length)add('preferences','Add optional preferences','Select your grooming, skin, and photo goals to receive more specific recommendations. No purchase is needed.',.25,.4,1,.55);
    return rows.sort((a,b)=>b.priority-a.priority).slice(0,2);
  }
  function filterFoods(foods,diet,exclude=[]){return foods.filter(f=>(f.dietary||[]).includes(diet||'omnivore')&&!exclude.some(x=>[f.name,...(f.tags||[]),...(f.allergens||[])].join(' ').toLowerCase().includes(x.toLowerCase())));}
  const api={tierFor,displayedScore,scoreGeometry,ceilingFor,priority,compareToProfiles,buildRecommendations,filterFoods};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  root.PSLEngine=api;
})(typeof globalThis!=='undefined'?globalThis:this);
