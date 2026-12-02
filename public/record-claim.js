const button=document.querySelector('#record-claim');
const status=document.querySelector('#record-status');
const claim=document.querySelector('#slide-claim');
let recorder, timer, stream;
function release(){
  clearTimeout(timer);
  stream?.getTracks().forEach(track=>track.stop());
}
function asBase64(blob){
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(reader.result.split(',')[1]);
    reader.onerror=()=>reject(Error('Could not read the recording.'));
    reader.readAsDataURL(blob);
  });
}
button.onclick=async()=>{
  if(recorder?.state==='recording'){recorder.stop();return;}
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){status.textContent=' Microphone recording unavailable. Type the claim instead.';return;}
  button.disabled=true;
  const original=claim.value;
  try {
    stream=await navigator.mediaDevices.getUserMedia({audio:true});
    const mime=['audio/webm','audio/mp4','audio/ogg'].find(type=>MediaRecorder.isTypeSupported(type));
    if(!mime)throw Error('Unsupported recording format.');
    recorder=new MediaRecorder(stream,{mimeType:mime,audioBitsPerSecond:64000});
    const chunks=[];
    recorder.ondataavailable=event=>{if(event.data.size)chunks.push(event.data);};
    recorder.onstop=async()=>{
      release();
      button.disabled=true;
      button.textContent='Record my claim';
      status.textContent=' Transcribing…';
      try{
        const blob=new Blob(chunks,{type:mime});
        const response=await fetch('/api/transcribe',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mime,audio:await asBase64(blob)})});
        const data=await response.json();
        if(!response.ok||!data.text?.trim())throw Error('Transcription unavailable. Record again or type the claim.');
        if(claim.value!==original){status.textContent=' Your edited claim was kept.';return;}
        claim.value=data.text.slice(0,4000);
        claim.dispatchEvent(new Event('input'));
        status.textContent=' Transcript ready to check.';
      }catch(error){status.textContent=' '+error.message;}
      finally{button.disabled=false;}
    };
    recorder.start();
    timer=setTimeout(()=>{if(recorder.state==='recording')recorder.stop();},30000);
    status.textContent=' Recording · up to 30 seconds';
    button.textContent='Stop recording';
  }catch{release();status.textContent=' Microphone unavailable. Allow microphone access or type the claim.';}
  finally{button.disabled=false;}
};
window.addEventListener('pagehide',release);
