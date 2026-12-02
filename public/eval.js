const verdicts={wahr:'Supported',falsch:'Contradicted',unbelegt:'Unverified'};
const short=model=>model.startsWith('nvidia/')?'Lightning + Nemotron 3.5 Super VL':'GPT-OSS 120B';
function row(id,values) {
  const tr=document.querySelector('#'+id+' tbody').insertRow();
  for(const value of values){const td=tr.insertCell();if(value instanceof Node)td.append(value);else td.textContent=value;}
}
try {
  const response=await fetch('/eval-results.json');
  if(!response.ok)throw Error();
  const {rows,started}=await response.json();
  document.querySelector('#status').textContent=rows.length+' recorded runs · '+new Date(started).toLocaleDateString('en-US');
  for(const model of new Set(rows.map(r=>r.model))) {
    const group=rows.filter(r=>r.model===model), times=group.map(r=>r.latencyMs).sort((a,b)=>a-b);
    const median=(times[Math.floor((times.length-1)/2)]+times[Math.floor(times.length/2)])/2000;
    row('summary',[short(model),group.filter(r=>r.correct).length+'/'+group.length,group.filter(r=>r.validCitation).length+'/'+group.length,median.toFixed(2)+' s',group.every(r=>r.usd!=null)?group.reduce((sum,r)=>sum+r.usd,0).toFixed(5):'Incomplete usage']);
  }
  for(const r of rows.sort((a,b)=>a.text.localeCompare(b.text)||a.model.localeCompare(b.model))) {
    const c=r.claims?.[0], a=document.createElement('a');
    if(c&&/^https?:\/\//i.test(c.url)){a.href=c.url;a.textContent=c.quote;a.rel='noopener noreferrer';}
    row('details',[r.text,short(r.model),verdicts[r.expected]??r.expected,verdicts[r.actual]||r.actual||r.error||'No single verdict',a.textContent?a:'—',(r.latencyMs/1000).toFixed(1),r.usd?.toFixed(6)??'Unknown']);
  }
} catch {document.querySelector('#status').textContent='Measurements unavailable.';}
