const test=require('node:test'),assert=require('node:assert/strict');
const L=require('../premiere-uxp/layout'),P=require('../premiere-uxp/preview');
const style={color:L.PALETTE.gold,opacity:90,lineWidth:3,mask:true,icons:true};
test('platform presets render four bounds and neutral markers',()=>{
 for(const platform of Object.keys(L.PLATFORMS)){
  const l=L.makeLayout(1080,1920,{...style,mode:'platform',platform});assert.ok(l.shapes.length>160);
  const rgb=L.raster(l);assert.equal(rgb[(960*1080+540)*4+3],0);assert.equal(rgb[(20*1080+500)*4+3],51);
 }
});
test('six composition modes work, golden triangle mirrors',()=>{
 for(const composition of ['thirds','center','golden','spiral','triangle','diagonal'])assert.ok(L.makeLayout(1080,1920,{...style,mode:'composition',composition}).shapes.length);
 const a=L.makeLayout(1080,1920,{...style,mode:'composition',composition:'triangle'}),b=L.makeLayout(1080,1920,{...style,mode:'composition',composition:'triangle',mirror:true});
 assert.equal(1080-a.shapes[0].x1,b.shapes[0].x1);
});
test('framing produces 44 sides for 11 crops and centered coordinates',()=>{
 const a=L.makeLayout(1920,1080,{...style,mode:'framing',ratios:Object.keys(L.RATIOS)});
 assert.equal(a.shapes.length,44);assert.ok(a.shapes.every(s=>[s.x1,s.x2].every(x=>x>=-1e-6&&x<=1920+1e-6)&&[s.y1,s.y2].every(y=>y>=-1e-6&&y<=1080+1e-6)));
});
test('grid validates cell counts and gutters',()=>{
 const o={...style,mode:'custom',rows:3,cols:3,margin:6,gutter:1};
 assert.equal(L.makeLayout(1080,1920,o).shapes.length,36);
 assert.throws(()=>L.makeLayout(1080,1920,{...o,gutter:49,cols:20}));
});
test('TGA correct BGRA order, top-left origin and real alpha',()=>{
 const l=L.makeLayout(1080,1920,{...style,mode:'platform',platform:'instagram'});
 const d=L.tga(l),offset=(y,x)=>18+(y*1080+x)*4;
 assert.equal(d.length,18+1080*1920*4);assert.deepEqual(Array.from(d.slice(12,18)),[56,4,128,7,32,40]);
 assert.equal(d[offset(960,540)+3],0);assert.equal(d[offset(20,500)+3],51);
});
test('preview PNG has correct signature and dimensions',()=>{
 const l=L.makeLayout(160,280,{...style,mode:'platform',platform:'instagram'});
 const p=P.png(l);assert.deepEqual(Array.from(p.slice(0,8)),[137,80,78,71,13,10,26,10]);assert.deepEqual(Array.from(p.slice(16,24)),[0,0,0,160,0,0,1,24]);
});
