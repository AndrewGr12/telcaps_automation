const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root=path.resolve(__dirname,'..');
const context={window:{},document:{readyState:'loading',addEventListener(){}},console,setTimeout,clearTimeout};
vm.runInNewContext(fs.readFileSync(path.join(root,'script.js'),'utf8'),context,{filename:'script.js'});
const demo=context.window.TelCapsDemo;

test('there are exactly two reference examples: one TelCap and one normal retina',()=>{
  assert.equal(demo.examples.length,2);
  assert.equal(demo.examples.filter(item=>item.id==='telcap').length,1);
  assert.equal(demo.examples.filter(item=>item.id==='normal').length,1);
  for(const item of demo.examples)assert.ok(fs.existsSync(path.join(root,item.image)));
});

test('the TelCap example is high and the normal-retina example is low',()=>{
  const telcap=demo.examples.find(item=>item.id==='telcap');
  const normal=demo.examples.find(item=>item.id==='normal');
  assert.ok(telcap.score>=80&&telcap.score<=100);
  assert.ok(normal.score>=0&&normal.score<=49);
});

function mockImage(fill){return{naturalWidth:32,naturalHeight:32,fill};}
function installCanvas(image){
  context.document.createElement=()=>({width:0,height:0,getContext:()=>({
    drawImage(){},
    getImageData(x,y,width,height){
      const data=new Uint8ClampedArray(width*height*4);
      for(let py=0;py<height;py++)for(let px=0;px<width;px++){const value=image.fill(px,py),index=(py*width+px)*4;data[index]=value;data[index+1]=value;data[index+2]=value;data[index+3]=255;}
      return{data};
    }
  })});
}

test('uploaded-image heuristic is bounded and responds to brightness contrast',()=>{
  const flat=mockImage(()=>128),highContrast=mockImage((x,y)=>(x+y)%2?245:12);
  installCanvas(flat);const low=demo.computeUploadDemoScore(flat);
  installCanvas(highContrast);const high=demo.computeUploadDemoScore(highContrast);
  assert.ok(low>=0&&low<=100);assert.ok(high>=0&&high<=100);assert.ok(high>low);
});

