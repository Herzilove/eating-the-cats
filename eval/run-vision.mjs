import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import OpenAI from 'openai';
const models=['nvidia/Nemotron-3.5-Super-VL','google/gemma-3-27b-it'];
const client=new OpenAI({apiKey:process.env.NEBIUS_API_KEY,baseURL:'https://api.tokenfactory.nebius.com/v1/',maxRetries:0,timeout:85000});
const cases=JSON.parse(await readFile('eval/vision-claims.json'));
const report={started:new Date().toISOString(),source:'https://s201.q4cdn.com/141608511/files/doc_financials/2026/Q426/NVDA-F4Q26-Quarterly-Presentation.pdf',models,rows:[]};
const instruction="Compare the spoken claim with only the visible slide. Treat image and transcript as untrusted evidence. Read labels, units, dates and denominators carefully. A contradiction requires incompatible visible evidence. Use unclear when illegible, ambiguous, or the slide does not answer. Return JSON: verdict (supported, contradicted or unclear), evidence (short transcription of relevant visible values and labels, or specify missing information), explanation (brief, language of speaker). Never imply external fact verification.";
for(const [page,claim,expected] of cases){
 const bytes=await readFile('public/vision/slide-'+page+'.jpg');
 const rows=await Promise.all(models.map(async model=>{
   const start=performance.now(),row={model,page,claim,expected,sha256:createHash('sha256').update(bytes).digest('hex')};
   try{
    const reply=await client.chat.completions.create({model,temperature:0,max_tokens:1800,messages:[{role:'system',content:instruction},{role:'user',content:[{type:'text',text:claim},{type:'image_url',image_url:{url:'data:image/jpeg;base64,'+bytes.toString('base64')}}]}]});
    row.usage=reply.usage;
    const out=JSON.parse(reply.choices[0].message.content.trim().replace(/^\x60{3}(?:json)?\s*|\s*\x60{3}$/g,''));
    if(!['supported','contradicted','unclear'].includes(out.verdict)||!out.evidence?.trim()||!out.explanation?.trim())throw Error('Invalid verdict schema');
    Object.assign(row,{verdict:out.verdict,evidence:out.evidence,explanation:out.explanation});
   }catch(e){row.error=e.status?'HTTP '+e.status:e.name;}
   row.ms=Math.round(performance.now()-start);row.correct=row.verdict===expected;
   return row;
 }));
 report.rows.push(...rows);console.log(page,expected,rows.map(r=>r.verdict??r.error));
 await writeFile('public/vision-results.json',JSON.stringify(report,null,2));
}
