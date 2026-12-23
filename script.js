/*
 * TelCaps AI compact demonstration.
 * The two example scores are fixed illustrative values. Uploaded-image scores
 * use only an untrained brightness/contrast heuristic, not a retinal classifier.
 */
(function () {
  'use strict';

  const examples = [
    {id:'telcap',name:'TelCap example · Figure 1a',image:'sample-images/telcap-figure-1a.png',score:93,label:'TelCap-like example',source:'FIGURE 1A · PRESET DEMO SCORE',tag:'TELCAP REFERENCE'},
    {id:'normal',name:'Normal retina example',image:'sample-images/normal-retina.png',score:8,label:'Normal retina example',source:'NORMAL RETINA · PRESET DEMO SCORE',tag:'NORMAL RETINA'}
  ];
  const state={file:null,objectUrl:null,mode:null};
  const $=id=>document.getElementById(id);
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));

  function showToast(message){const toast=$('toast');toast.textContent=message;toast.classList.add('show');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>toast.classList.remove('show'),2600);}
  function reveal(section){$(section).classList.remove('hidden');$(section).scrollIntoView({behavior:'smooth',block:'start'});}

  function renderResult({src,name,score,mode,source,tag}){
    state.mode=mode;
    $('result-image').src=src;$('result-image').alt=name;$('result-image-tag').textContent=tag||'UPLOADED IMAGE';
    $('result-source').textContent=source;
    $('score-value').textContent=`${score}%`;$('score-ring').style.setProperty('--score',`${score}%`);$('meter-fill').style.width=`${score}%`;
    if(mode==='sample'){
      $('score-label').textContent=score>=80?'Higher illustrative risk score':'Lower illustrative risk score';
      $('score-copy').textContent=`${name} is shown with a preset prototype score of ${score}%.`;
      $('method-copy').textContent=`This is a fixed example value for the demonstration, not an estimate of a real person’s risk. Figure 1a is used as supplied by you; the normal retina image is also user-supplied.`;
    }else{
      $('score-label').textContent=score>=80?'Higher image-heuristic score':score>=50?'Intermediate image-heuristic score':'Lower image-heuristic score';
      $('score-copy').textContent='The browser measured simple brightness and contrast cues only.';
      $('method-copy').textContent='This number is not a TelCap detection result, calibrated clinical risk, probability, or diagnosis. The uploaded image was not compared with a trained or validated model.';
    }
    $('result-section').classList.remove('hidden');$('result-section').scrollIntoView({behavior:'smooth',block:'start'});
  }

  function loadExample(id){
    const item=examples.find(example=>example.id===id);if(!item)return;
    if(state.objectUrl){URL.revokeObjectURL(state.objectUrl);state.objectUrl=null;}
    state.file=null;$('image-input').value='';$('upload-preview').classList.add('hidden');$('upload-empty').classList.remove('hidden');$('upload-status').textContent='No upload selected.';$('analyze-button').disabled=true;
    renderResult({src:item.image,name:item.name,score:item.score,mode:'sample',source:item.source,tag:item.tag});
  }

  /* Simple pixel contrast score for the upload demo; never a medical classifier. */
  function computeUploadDemoScore(image){
    const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});
    if(!ctx)throw new Error('Image scoring is not available in this browser.');
    const scale=Math.min(1,240/Math.max(image.naturalWidth,image.naturalHeight));
    const width=Math.max(1,Math.round(image.naturalWidth*scale)),height=Math.max(1,Math.round(image.naturalHeight*scale));
    canvas.width=width;canvas.height=height;ctx.drawImage(image,0,0,width,height);
    const pixels=ctx.getImageData(0,0,width,height).data,gray=new Uint8Array(width*height);let sum=0,sumSq=0,count=0;
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){const i=(y*width+x)*4,g=Math.round(.299*pixels[i]+.587*pixels[i+1]+.114*pixels[i+2]);gray[y*width+x]=g;if(pixels[i+3]>16){sum+=g;sumSq+=g*g;count++;}}
    if(!count)return 0;
    let contrastEdges=0,brightEdges=0;
    const stride=Math.max(1,Math.floor(Math.min(width,height)/100));
    for(let y=3;y<height-3;y+=stride)for(let x=3;x<width-3;x+=stride){const i=y*width+x,g=gray[i],near=(gray[i-3]+gray[i+3]+gray[i-width*3]+gray[i+width*3])/4,delta=Math.abs(g-near);if(delta>24)contrastEdges++;if(g>170&&delta>30)brightEdges++;}
    const sampled=Math.max(1,Math.ceil((width-6)/stride)*Math.ceil((height-6)/stride));
    const variance=Math.max(0,sumSq/count-(sum/count)**2),texture=Math.sqrt(variance);
    return Math.round(clamp(8+(contrastEdges/sampled)*112+(brightEdges/sampled)*360+Math.max(0,texture-28)*.2,0,100));
  }

  function handleFile(file){
    if(!file)return;
    if(!['image/png','image/jpeg','image/webp'].includes(file.type)){showToast('Choose a PNG, JPG, JPEG or WEBP image.');return;}
    if(file.size>20*1024*1024){showToast('Choose an image smaller than 20 MB.');return;}
    if(state.objectUrl)URL.revokeObjectURL(state.objectUrl);
    state.objectUrl=URL.createObjectURL(file);state.file=file;state.mode='upload';
    $('preview-image').src=state.objectUrl;$('file-name').textContent=file.name;$('upload-empty').classList.add('hidden');$('upload-preview').classList.remove('hidden');$('upload-status').textContent=`${file.name} · ready for the image heuristic`;$('analyze-button').disabled=false;
  }
  function analyzeUpload(){
    const image=$('preview-image');if(!state.file||!image.complete||!image.naturalWidth){showToast('Wait for the image preview to load.');return;}
    try{const score=computeUploadDemoScore(image);renderResult({src:state.objectUrl,name:state.file.name,score,mode:'upload',source:'UPLOADED IMAGE · SIMPLE PIXEL HEURISTIC',tag:'LOCAL OCT IMAGE'});}catch(error){showToast(error.message||'Could not score this image.');}
  }
  function closeResult(){$('result-section').classList.add('hidden');}
  function clearUpload(){if(state.objectUrl)URL.revokeObjectURL(state.objectUrl);state.objectUrl=null;state.file=null;state.mode=null;$('preview-image').removeAttribute('src');$('upload-preview').classList.add('hidden');$('upload-empty').classList.remove('hidden');$('image-input').value='';$('upload-status').textContent='No image selected yet.';$('analyze-button').disabled=true;closeResult();}

  function setup(){
    $('see-examples').addEventListener('click',()=>reveal('examples-section'));
    $('show-upload').addEventListener('click',()=>reveal('upload-section'));
    document.querySelectorAll('[data-example]').forEach(button=>button.addEventListener('click',()=>loadExample(button.dataset.example)));
    const drop=$('drop-zone'),input=$('image-input');
    $('browse-button').addEventListener('click',event=>{event.stopPropagation();input.click();});
    drop.addEventListener('click',event=>{if(event.target.closest('button'))return;if($('upload-preview').classList.contains('hidden'))input.click();});
    drop.addEventListener('keydown',event=>{if((event.key==='Enter'||event.key===' ')&&$('upload-preview').classList.contains('hidden')){event.preventDefault();input.click();}});
    input.addEventListener('change',()=>handleFile(input.files[0]));
    ['dragenter','dragover'].forEach(type=>drop.addEventListener(type,event=>{event.preventDefault();drop.classList.add('dragging');}));
    ['dragleave','drop'].forEach(type=>drop.addEventListener(type,event=>{event.preventDefault();drop.classList.remove('dragging');}));
    drop.addEventListener('drop',event=>handleFile(event.dataTransfer.files[0]));
    $('analyze-button').addEventListener('click',analyzeUpload);$('remove-image').addEventListener('click',clearUpload);$('reset-button').addEventListener('click',closeResult);
  }

  window.TelCapsDemo={examples,computeUploadDemoScore,loadExample,clearUpload};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup);else setup();
})();

