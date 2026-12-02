import audit from './api/audit.mjs';
import http from 'node:http';
import scribeToken from './api/scribe-token.mjs';
import {readFile} from 'node:fs/promises';
import check from './api/check.mjs';import transcribe from './api/transcribe.mjs';import status from './api/status.mjs';
import slide from './api/slide.mjs';
const routes={'/api/slide':slide,'/api/audit':audit,'/api/scribe-token':scribeToken,'/api/check':check,'/api/transcribe':transcribe,'/api/status':status};
http.createServer(async(req,res)=>{
 res.status=n=>{res.statusCode=n;return res;};res.json=b=>res.end(JSON.stringify(b));
 const path=new URL(req.url,'http://localhost').pathname;
 if(routes[path]){res.setHeader('Content-Type','application/json');let data='';for await(const chunk of req){data+=chunk;if(data.length>3000000){res.statusCode=413;res.end();return;}}try{req.body=data?JSON.parse(data):{};await routes[path](req,res);}catch{res.status(400).json({error:'Invalid request'});}return;}
 const staticPages={'/margin-claim.wav':'margin-claim.wav','/slides.html':'slides.html','/vision-results.json':'vision-results.json',...Object.fromEntries([4,5,8,11].map(page=>['/vision/slide-'+page+'.jpg','vision/slide-'+page+'.jpg'])),'/record-claim.js':'record-claim.js','/review.css':'review.css','/live.html':'live.html','/claim-auditor-pitch.pdf':'claim-auditor-pitch.pdf','/slide.js':'slide.js','/jury-slide.png':'jury-slide.png','/jury-claim.wav':'jury-claim.wav','/jury-slide.json':'jury-slide.json','/eval':'eval.html','/eval.js':'eval.js','/eval-results.json':'eval-results.json','/practice.html':'practice.html','/demo':'demo.html','/demo.js':'demo.js','/demo-cache.json':'demo-cache.json'};
 if(!Object.hasOwn(staticPages,path)&&path!=='/'&&path!=='/app.js'&&path!=='/style.css'&&path!=='/pcm-worklet.js'&&path!=='/queue.js'){res.statusCode=404;res.end();return;}
 const file=path==='/'?'index.html':staticPages[path]??path.slice(1);res.setHeader('Content-Type',file.endsWith('.jpg')?'image/jpeg':file.endsWith('.pdf')?'application/pdf':file.endsWith('.png')?'image/png':file.endsWith('.wav')?'audio/wav':file.endsWith('js')?'text/javascript':file.endsWith('css')?'text/css' :file.endsWith('.json')?'application/json':'text/html');res.end(await readFile(new URL('./public/'+file,import.meta.url)));
}).listen(Number(process.argv[2]||process.env.PORT)||3018,'127.0.0.1',()=>console.log(`Local preview: http://127.0.0.1:${Number(process.argv[2]||process.env.PORT)||3018}`));
