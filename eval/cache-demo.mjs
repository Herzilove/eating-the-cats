import {readFile,writeFile} from 'node:fs/promises';
import {lightning} from '../lib/audit.mjs';
const {started,rows}=JSON.parse(await readFile(new URL('../public/eval-results.json',import.meta.url)));
const demo=['wahr','falsch','unbelegt'].map(expected=>{
  const choices=rows.filter(r=>r.model===lightning&&r.expected===expected&&r.correct&&r.validCitation);
  const row=choices.find(r=>/nasa\.gov|britannica\.com|claymath\.org|olympics\.com|esa\.int|un\.org/.test(new URL(r.claims[0].url).hostname))??choices[0];
  if(!row)throw Error('Missing verified run for '+expected);
  return {text:row.text,...row.claims[0],latencyMs:row.latencyMs};
});
await writeFile(new URL('../public/demo-cache.json',import.meta.url),JSON.stringify({started,demo},null,2)+'\n');
