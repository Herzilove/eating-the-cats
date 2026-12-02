const get=id=>document.getElementById(id);
const form=get('slide-form'),file=get('slide-file'),claim=get('slide-claim'),preview=get('slide-preview');
const status=get('slide-status'),result=get('slide-result'),submit=get('slide-submit');
let marginExample=null;
let selected=null, previewURL=null, editing=0;
function resetResult(){
  editing++;
  result.hidden=true;
  status.textContent='';
}
function choose(blob) {
  resetResult();
  if(previewURL)URL.revokeObjectURL(previewURL);
  preview.hidden=true;
  selected=null;
  if(!blob)return;
  if(!['image/png','image/jpeg'].includes(blob.type)||blob.size>2000000){
    status.textContent='Choose a PNG or JPEG up to 2 MB.';
    return;
  }
  selected=blob;
  previewURL=URL.createObjectURL(blob);
  preview.src=previewURL;
  preview.alt='Selected presentation slide';
  preview.hidden=false;
}
file.addEventListener('change',()=>{
  if(!file.files[0])return;
  choose(file.files[0]);
  const caption=get('image-info');
  if(caption)caption.textContent=selected?file.files[0].name:'Select another file';
});
claim.addEventListener('input',()=>{resetResult();if(get('sample-audio')){get('sample-audio').querySelector('audio').pause();get('sample-audio').hidden=true;}});
function dataURL(blob){
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(reader.result);
    reader.onerror=()=>reject(Error('Could not read the image.'));
    reader.readAsDataURL(blob);
  });
}
form.addEventListener('submit',async event=>{
  event.preventDefault();
  if(!selected||!claim.value.trim()){status.textContent='Select a slide and enter a spoken claim.';return;}
  const revision=editing, text=claim.value.trim(),blob=selected;
  submit.disabled=true;
  result.hidden=true;
  status.textContent='Nemotron 3.5 Super VL is reading the slide…';
  try {
    const response=await fetch('/api/slide',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({claim:text,image:await dataURL(blob)})});
    const record=await response.json();
    if(!response.ok)throw Error(record.error||'Comparison failed.');
    if(revision!==editing)return;
    result.replaceChildren();
    const sections=[['small','Statement checked'],['blockquote',text],['h3',labels[record.verdict]],['small','Evidence read from the slide'],['blockquote',record.evidence],['p',record.explanation]];
    if(marginExample?.blob===blob&&marginExample.claim===text){
      sections.push(['small','Reference calculation · non-GAAP gross margin'],['p','75.2% − 73.5% = 1.7 percentage points']);
    }
    sections.push(['small','Live result · '+record.model]);
    for(const [tag,value] of sections) {
      const node=document.createElement(tag);node.textContent=value;result.append(node);
    }
    result.dataset.verdict=record.verdict;
    result.hidden=false;
    result.focus({preventScroll:true});
    result.scrollIntoView({block:'nearest'});
    status.textContent='Compared against the uploaded slide.';
  }catch(error){if(revision===editing)status.textContent=error.message;}
  finally{submit.disabled=false;}
});
const labels={supported:'Slide supports the claim',contradicted:'Slide contradicts the claim',unclear:'Slide does not settle the claim'};
if(new URLSearchParams(location.search).get('slide')==='margin'&&get('sample-audio'))get('sample-audio').hidden=true;
if(get('record-claim')||new URLSearchParams(location.search).get('slide')==='demo'){
  get('slide-check').open=true;
  try {
    const margin=new URLSearchParams(location.search).get('slide')==='margin';
    const [image,record]=await Promise.all([fetch(margin?'/vision/slide-5.jpg':'/jury-slide.png'),fetch(margin?'/vision-results.json':'/jury-slide.json')]);
    if(!image.ok||!record.ok)throw Error();
    const [blob,saved]=await Promise.all([image.blob(),record.json()]);
    if(!editing){choose(blob);claim.value=margin?saved.rows.find(row=>row.page===5&&row.claim.startsWith('Non-GAAP')).claim:saved.claim;if(margin){marginExample={blob,claim:claim.value};get('sample-audio').querySelector('audio').src='/margin-claim.wav';get('replay-margin').hidden=false;get('sample-audio').hidden=false;get('image-info').textContent='NVIDIA Q4 FY26 quarterly presentation · slide 5';preview.alt='NVIDIA quarterly gross margin comparison';}status.textContent='';}
  }catch{status.textContent='Example unavailable. Choose a slide to continue.';}
}
