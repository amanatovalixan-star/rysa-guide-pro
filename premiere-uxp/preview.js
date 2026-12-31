// Minimal lossless PNG writer (stored DEFLATE blocks), only used for the small in-panel preview.
'use strict';
const {raster}=require('./layout');
function png(layout){
 const {w,h}=layout,rgba=raster(layout),raw=new Uint8Array(h*(w*4+1));
 for(let y=0;y<h;y++)raw.set(rgba.subarray(y*w*4,(y+1)*w*4),y*(w*4+1)+1);
 const be=n=>[(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255];
 const crc=data=>{let c=0xffffffff;for(const b of data){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0)}return (c^0xffffffff)>>>0};
 const chunk=(name,bytes)=>{const tag=Uint8Array.from(name.split('').map(x=>x.charCodeAt(0))),payload=new Uint8Array(4+bytes.length);payload.set(tag);payload.set(bytes,4);return [...be(bytes.length),...payload,...be(crc(payload))]};
 const z=[0x78,0x01];let a=1,b=0;
 for(let i=0;i<raw.length;i+=65535){
  const block=raw.subarray(i,i+65535),n=block.length;
  z.push(i+n===raw.length?1:0,n&255,n>>>8,(~n)&255,((~n)>>>8)&255);
  for(const x of block){z.push(x);a=(a+x)%65521;b=(b+a)%65521}
 }
 z.push(...be((b<<16)|a));
 return Uint8Array.from([137,80,78,71,13,10,26,10,...chunk('IHDR',Uint8Array.from([...be(w),...be(h),8,6,0,0,0])),...chunk('IDAT',Uint8Array.from(z)),...chunk('IEND',new Uint8Array())]);
}
module.exports={png};
