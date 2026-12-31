const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const G = require('../guide-core.js');
const reels=G.PRESETS.reels;
test('Full HD Meta Reels geometry', () => {
  assert.deepEqual(G.geometry(1080,1920,reels),{width:1080,height:1920,left:65,right:1015,top:269,bottom:1248,safeWidth:950,safeHeight:979});
});
test('4K geometry uses proportional margins', () => {
  const b=G.geometry(2160,3840,reels);assert.equal(b.top,538);assert.equal(b.bottom,2496);assert.equal(b.left,130);assert.equal(b.right,2030);
});
test('geometry rejects invalid sizes and collapsed safe rectangles', () => {
  for(const [w,h,m] of [[0,1920,reels],[1080,5000,reels],[1080,1920,{...reels,top:80}],[1080,1920,{...reels,left:-1}],[1080,1920,{...reels,left:NaN}],[32,32,{top:0,bottom:0,left:49.9,right:50}]]) assert.throws(()=>G.geometry(w,h,m));
});
test('existing guide schema and opposite-edge pinning are preserved', () => {
  const original=JSON.parse(fs.readFileSync(path.join(__dirname,'../presets/reels-ads-9x16.guides'),'utf8'));
  const made=G.createPremiereTemplate('RYSA - Reels 9x16 (Meta Ads)',reels);
  assert.equal(made.version,original.version);
  const stripColor = obj => obj.guideTemplates[0].guides.map(({orientationType,positionType,position,pinToOpposite})=>({orientationType,positionType,position,pinToOpposite}));
  assert.deepEqual(stripColor(made),stripColor(original));
  assert.throws(()=>G.createPremiereTemplate('x',reels,'bad'));
});
test('SVG uses native dimensions and a clear safe region', () => {
  const s=G.createSVG(G.geometry(1080,1920,reels));
  assert.match(s,/width="1080" height="1920"/);
  assert.match(s,/fill-rule="evenodd"/);
  assert.match(s,/x="65" y="269" width="950" height="979"/);
  assert.doesNotMatch(G.createSVG(G.geometry(1080,1920,reels),'#ffffff',0.25,false),/<path/);
});
test('Canvas draws exactly four disjoint unsafe strips, not the safe interior', () => {
  const calls=[];const ctx={clearRect(){},fillRect(...args){calls.push(args)},strokeRect(){}};
  G.drawOverlay(ctx,G.geometry(1080,1920,reels),'#ffffff',0.25,true);
  assert.deepEqual(calls,[[0,0,1080,269],[0,1248,1080,672],[0,269,65,979],[1015,269,65,979]]);
});
