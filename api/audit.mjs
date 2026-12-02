import {audit} from '../lib/audit.mjs';
import {guard,reply} from '../lib/common.mjs';
export default async function handler(req,res) {
  if(!guard(req,res)) return;
  const {text,context='',selectedClaims}=req.body||{};
  if(typeof text!=='string'||!text.trim()||text.length>6000||typeof context!=='string'||context.length>6000||
    (selectedClaims!=null&&(!Array.isArray(selectedClaims)||selectedClaims.length>100||selectedClaims.some(c=>typeof c!=='string'||!c.trim()||c.length>1500)))) return reply(res,400,{error:'Invalid transcript or claim selection'});
  if(!process.env.NEBIUS_API_KEY||!process.env.TAVILY_API_KEY) return reply(res,503,{error:'Missing provider configuration'});
  const controller=new AbortController();
  const close=()=>controller.abort();
  res.on('close',close);
  res.setHeader('Content-Type','application/x-ndjson; charset=utf-8');
  res.setHeader('Cache-Control','no-store');
  const emit=(type,fields)=>{if(!res.destroyed)res.write(JSON.stringify({type,...fields})+'\n');};
  try {
    const data=await audit({live:true,deck:req.body?.deck,text,context,selectedClaims,emit,signal:AbortSignal.any([controller.signal,AbortSignal.timeout(285000)])});
    emit('result',{data});
  } catch {emit('error',{error:'Audit incomplete. Review completed claims and retry the remaining text.'});}
  finally {res.off('close',close);res.end();}
}
