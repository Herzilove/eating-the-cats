const status=document.querySelector('#status'),record=document.querySelector('#record');
try {
  const {started,demo}=await (await fetch('/demo-cache.json')).json();
  status.textContent='Cached from the '+new Date(started).toLocaleDateString('en-US')+' evaluation. Each example includes the original passage and model.';
  function show(item) {
    record.replaceChildren();
    for(const [tag,value] of [['h2',item.text],['strong',item.verdict],['p',item.explanationEnglish||item.explanation],['blockquote',item.quote],['p',item.model+' · '+(item.latencyMs/1000).toFixed(1)+' s in recorded run']]) {
      const el=document.createElement(tag);el.textContent=value;record.append(el);
    }
    const a=document.createElement('a');a.textContent=new URL(item.url).hostname;a.href=item.url;a.target='_blank';a.rel='noopener noreferrer';record.append(a);
  }
  for(const item of demo){const button=document.createElement('button');button.textContent=item.verdict;button.onclick=()=>show(item);document.querySelector('#choices').append(button);}
  show(demo[0]);
} catch {status.textContent='Recorded audits could not be loaded.';}
try {
  const response=await fetch('/jury-slide.json');
  if(!response.ok)throw Error();
  const run=await response.json();
  document.querySelector('#jury-spoken').textContent=run.claim;
  const target=document.querySelector('#jury-judgment');
  for(const [tag,value] of [['strong','Slide comparison · '+run.verdict],['p',run.explanation],['small','Recorded · '+run.model+' · '+(run.latencyMs/1000).toFixed(1)+' s']]){
    const el=document.createElement(tag);el.textContent=value;target.append(el);
  }
} catch {document.querySelector('#jury-judgment').textContent='Recorded comparison unavailable.';}
