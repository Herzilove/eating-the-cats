import {readFile,writeFile,rename} from 'node:fs/promises';
import {audit,lightning,superModel,baseline} from '../lib/audit.mjs';
const dataset=JSON.parse(await readFile(new URL('./claims.json',import.meta.url)));
const prices={[lightning]:[0.06,0.03,0.24],[superModel]:[0.30,0.06,0.90],[baseline]:[0.15,0.10,0.60]};
const run={started:new Date().toISOString(),prices,priceSources:Object.keys(prices).map(id=>'https://nebius.com/models/'+id),rows:[]};
const queue=dataset.flatMap((item,i)=>(i%2?[baseline,lightning]:[lightning,baseline]).map(model=>({...item,model})));
const file=new URL('../public/eval-results.json',import.meta.url);
let saving=Promise.resolve();
async function worker() {
  while(queue.length) {
    const row=queue.shift(), usage=[];
    const start=performance.now();
    try {
      const result=await audit({text:row.text,model:row.model,usage,signal:AbortSignal.timeout(180000)});
      row.claims=result.claims;
      row.actual=result.claims.length===1?result.claims[0].urteil:null;
      row.validCitation=result.claims.length===1&&result.sources[0].content.replace(/\s+/gu,' ').includes(result.claims[0].quote.replace(/\s+/gu,' '));
    } catch(e) {row.error=e.status?'Provider HTTP '+e.status:e.message.slice(0,120);row.validCitation=false;}
    row.latencyMs=Math.round(performance.now()-start);
    row.correct=row.actual===row.expected;
    row.usage=usage;
    row.usd=usage.length&&usage.every(x=>Number.isFinite(x.usage?.prompt_tokens)&&Number.isFinite(x.usage?.completion_tokens))?usage.reduce((sum,{model,usage:u})=>{
      const [input,cached,output]=prices[model], hits=u.prompt_tokens_details?.cached_tokens||0;
      return sum+((u.prompt_tokens-hits)*input+hits*cached+u.completion_tokens*output)/1e6;
    },0):null;
    run.rows.push(row);
    console.log(run.rows.length,row.model,row.actual||row.error||'no single claim',row.latencyMs);
    const snapshot=JSON.stringify(run,null,2);
    saving=saving.then(async()=>{const tmp=new URL(file+'.tmp');await writeFile(tmp,snapshot);await rename(tmp,file);});
    await saving;
  }
}
await Promise.all(Array.from({length:4},worker));
