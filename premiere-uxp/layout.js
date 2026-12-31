// Pure geometry/raster layer. No Adobe dependency, no external assets.
'use strict';
const PALETTE={gold:'#E7B96F',cyan:'#53D6DE',white:'#F3F3F0',rose:'#F16A78',green:'#84D8AD'};
const PLATFORMS={
  instagram:{name:'Instagram Reels · ad reference',m:[14,35,6,6]},
  facebook:{name:'Facebook Reels · ad reference',m:[14,35,6,6]},
  tiktok:{name:'TikTok · estimate',m:[12,28,6,18]},
  shorts:{name:'YouTube Shorts · estimate',m:[12,25,6,18]}
};
const RATIOS={'9:16':9/16,'16:9':16/9,'1:1':1,'4:5':4/5,'3:4':3/4,'4:3':4/3,'2:3':2/3,'3:2':3/2,'5:4':5/4,'21:9':21/9,'2.39:1':2.39};
function clamp(x,min,max){return Math.min(max,Math.max(min,x))}
function parseColor(hex){if(!/^#[0-9a-f]{6}$/i.test(hex))throw Error('Invalid color');return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))}
function makeLayout(w,h,o){
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<32||h<32||w>4096||h>4096||w*h>16777216)throw Error('Unsupported sequence resolution (32–4096 px).');
 const shapes=[], colors=Object.values(PALETTE),color=o.color||PALETTE.gold,alpha=clamp(Number(o.opacity??90),0,100)/100;
 if(!Number.isFinite(alpha))throw Error('Invalid opacity');
 const lineWidth=clamp(Math.round((o.lineWidth||3)*w/1080),1,24);
 const line=(x1,y1,x2,y2,c=color,a=alpha)=>shapes.push({type:'line',x1,y1,x2,y2,color:c,alpha:a,width:lineWidth});
 const fill=(x,y,width,height,c=color,a=alpha)=>shapes.push({type:'fill',x,y,width,height,color:c,alpha:a});
 const box=(x,y,width,height,c=color,a=alpha)=>{line(x,y,x+width,y,c,a);line(x+width,y,x+width,y+height,c,a);line(x+width,y+height,x,y+height,c,a);line(x,y+height,x,y,c,a)};
 if(o.mode==='platform'){
   const p=PLATFORMS[o.platform]; if(!p)throw Error('Choose a platform');
   const [t,b,l,r]=p.m.map(n=>n/100), x=w*l,y=h*t, x2=w*(1-r),y2=h*(1-b);
   if(o.mask){fill(0,0,w,y,PALETTE.rose,.20);fill(0,y2,w,h-y2,PALETTE.rose,.20);fill(0,y,x,y2-y,PALETTE.rose,.20);fill(x2,y,w-x2,y2-y,PALETTE.rose,.20)}
   box(x,y,x2-x,y2-y);
   if(o.icons){
     // Neutral obstruction markers rather than copied logos or platform artwork.
     const cx=w*.91,radius=w*.024;
     for(let i=0;i<4;i++){
       const cy=h*(.44+i*.075);
       for(let j=0;j<40;j++){const a=j*Math.PI/20,d=(j+1)*Math.PI/20;line(cx+Math.cos(a)*radius,cy+Math.sin(a)*radius,cx+Math.cos(d)*radius,cy+Math.sin(d)*radius,PALETTE.white,.82)}
     }
     fill(w*.07,h*.765,w*.42,h*.009,PALETTE.white,.72);
     fill(w*.07,h*.792,w*.58,h*.007,PALETTE.white,.5);
     fill(w*.07,h*.817,w*.38,h*.007,PALETTE.white,.5);
     fill(w*.07,h*.065,w*.24,h*.008,PALETTE.white,.6);
   }
 }else if(o.mode==='composition'){
   const v=x=>line(x,0,x,h), hz=y=>line(0,y,w,y);
   switch(o.composition){
    case 'thirds': v(w/3);v(2*w/3);hz(h/3);hz(2*h/3);break;
    case 'center':v(w/2);hz(h/2);break;
    case 'golden':v(w*.382);v(w*.618);hz(h*.382);hz(h*.618);break;
    case 'diagonal':line(0,0,w,h);line(w,0,0,h);break;
    case 'triangle':{
      const p=(w*w)/(w*w+h*h), q=(h*h)/(w*w+h*h);
      const points=[[0,0,w,h],[w,0,w*p,h*p],[0,h,w*q,h*q]];
      for(const [a,b,c,d] of points)line(o.mirror?w-a:a,b,o.mirror?w-c:c,d);break;
    }
    case 'spiral':{
      // A fitted logarithmic golden spiral, each quarter-turn expands by phi.
      const phi=(1+Math.sqrt(5))/2,pts=[];
      for(let i=0;i<=240;i++){const t=i/240*Math.PI*3.5,r=Math.pow(phi,t/(Math.PI/2));pts.push([r*Math.cos(t),r*Math.sin(t)])}
      const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
      const k=.90*Math.min(w/(maxX-minX),h/(maxY-minY));
      const coords=pts.map(([x,y])=>{const xx=(x-(minX+maxX)/2)*k+w/2;return [o.mirror?w-xx:xx,(y-(minY+maxY)/2)*k+h/2]});
      for(let i=1;i<coords.length;i++)line(...coords[i-1],...coords[i]);break;
    }
    default:throw Error('Choose a composition');
   }
 }else if(o.mode==='framing'){
   if(!o.ratios?.length)throw Error('Select at least one aspect ratio');
   o.ratios.forEach((name,i)=>{
     const ratio=RATIOS[name];if(!ratio)throw Error('Invalid aspect ratio');
     const bw=Math.min(w,h*ratio),bh=bw/ratio;
     box((w-bw)/2,(h-bh)/2,bw,bh,colors[i%colors.length],alpha);
   })
 }else if(o.mode==='custom'){
   const rows=Number(o.rows),cols=Number(o.cols),margin=Number(o.margin),gutter=Number(o.gutter);
   if(![rows,cols].every(n=>Number.isInteger(n)&&n>=1&&n<=20)||![margin,gutter].every(n=>Number.isFinite(n)&&n>=0&&n<50))throw Error('Rows/columns: 1–20; margins/gutters: 0–49%.');
   const x=w*margin/100,y=h*margin/100,iw=w-2*x,ih=h-2*y,gx=w*gutter/100,gy=h*gutter/100,cw=(iw-gx*(cols-1))/cols,ch=(ih-gy*(rows-1))/rows;
   if(cw<1||ch<1)throw Error('Margins and gutters leave no grid cells.');
   for(let row=0;row<rows;row++)for(let col=0;col<cols;col++)box(x+col*(cw+gx),y+row*(ch+gy),cw,ch)
 }else throw Error('Unknown guide mode');
 return {w,h,shapes};
}
function raster(layout){
 const {w,h,shapes}=layout,rgba=new Uint8Array(w*h*4);
 function block(x,y,bw,bh,color,a){
  const [r,g,b]=parseColor(color),al=Math.round(a*255);
  const x0=clamp(Math.floor(x),0,w),x1=clamp(Math.ceil(x+bw),0,w),y0=clamp(Math.floor(y),0,h),y1=clamp(Math.ceil(y+bh),0,h);
  for(let yy=y0;yy<y1;yy++)for(let xx=x0;xx<x1;xx++){
    const i=(yy*w+xx)*4;rgba[i]=r;rgba[i+1]=g;rgba[i+2]=b;rgba[i+3]=al;
  }
 }
 for(const s of shapes){
  if(s.type==='fill'){block(s.x,s.y,s.width,s.height,s.color,s.alpha);continue}
  const dx=s.x2-s.x1,dy=s.y2-s.y1,n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
  if(Math.abs(dx)<.001){block(s.x1-s.width/2,Math.min(s.y1,s.y2),s.width,Math.abs(dy)+1,s.color,s.alpha);continue;}
  if(Math.abs(dy)<.001){block(Math.min(s.x1,s.x2),s.y1-s.width/2,Math.abs(dx)+1,s.width,s.color,s.alpha);continue;}
  for(let k=0;k<=n;k++)block(s.x1+dx*k/n-s.width/2,s.y1+dy*k/n-s.width/2,s.width,s.width,s.color,s.alpha);
 }
 return rgba;
}
function tga(layout){
 const {w,h}=layout,rgba=raster(layout),data=new Uint8Array(18+rgba.length);
 data[2]=2;data[12]=w&255;data[13]=w>>8;data[14]=h&255;data[15]=h>>8;data[16]=32;data[17]=0x28;
 for(let i=0;i<rgba.length;i+=4){data[18+i]=rgba[i+2];data[19+i]=rgba[i+1];data[20+i]=rgba[i];data[21+i]=rgba[i+3]}
 return data;
}
module.exports={PALETTE,PLATFORMS,RATIOS,makeLayout,raster,tga};
