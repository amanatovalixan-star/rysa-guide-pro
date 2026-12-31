const test=require('node:test'),assert=require('node:assert/strict');
const {createHost}=require('../premiere-uxp/host');
function fixture(paths){
 const log=[],items=paths.map(path=>({getProjectItem:async()=>({getMediaFilePath:async()=>path}),createSetDisabledAction:(v)=>({path,v})}));
 const tracks=[{getTrackItems:()=>[]},{getTrackItems:t=>t===1?items:[],isMuted:async()=>false}];
 const seq={guid:'s',name:'Test',getFrameSize:async()=>({width:1080,height:1920}),getVideoTrackCount:async()=>2,getVideoTrack:async i=>tracks[i],getEndTime:async()=>({seconds:30,ticks:'30'})};
 const project={guid:'p',getActiveSequence:async()=>seq,lockedAccess:f=>f(),executeTransaction:f=>{f({addAction:a=>log.push(a)});return true}};
 const ppro={Project:{getActiveProject:async()=>project},ClipProjectItem:{cast:x=>x},Constants:{TrackItemType:{CLIP:1,TRANSITION:2}}};
 const storage={localFileSystem:{getDataFolder:async()=>({nativePath:'D:/rysa'})}};
 return {host:createHost(ppro,storage),log};
}
test('refuses to overwrite an occupied top track',async()=>{
 const {host,log}=fixture(['D:/client/real.mp4']);
 await assert.rejects(host.apply(new Uint8Array(18),'test',1080,1920),/Top track must be empty/);assert.deepEqual(log,[]);
});
test('hide/show only generated media within plugin data folder',async()=>{
 const {host,log}=fixture(['D:/client/real.mp4','D:/client/RYSA_GUIDE_fake.tga','D:/rysa/RYSA_GUIDE_abc.tga']);
 assert.equal(await host.setHidden(true),1);assert.equal(await host.setHidden(false),1);
 assert.deepEqual(log,[{path:'D:/rysa/RYSA_GUIDE_abc.tga',v:true},{path:'D:/rysa/RYSA_GUIDE_abc.tga',v:false}]);
});
test('apply mismatched sequence size refuses before writing',async()=>{
 const {host,log}=fixture([]);await assert.rejects(host.apply(new Uint8Array(18),'test',1920,1080),/Sequence changed/);assert.deepEqual(log,[]);
});
test('successful apply imports still, overwrites empty top track only and matches duration',async()=>{
 const log=[],imported={getMediaFilePath:async()=>'/rysa/RYSA_GUIDE_new.tga'};
 let upper=[];
 const end={ticks:'10000',seconds:30};
 const clip={getProjectItem:async()=>imported,createSetEndAction:t=>({kind:'end',t}),getEndTime:async()=>end};
 const top={getTrackItems:t=>t===1?upper:[],isMuted:async()=>false};
 const seq={guid:'s',name:'test',getFrameSize:async()=>({width:1080,height:1920}),getVideoTrackCount:async()=>2,getVideoTrack:async i=>i===1?top:{getTrackItems:()=>[]},getEndTime:async()=>end};
 const project={guid:'p',getActiveSequence:async()=>seq,getRootItem:async()=>({getItems:async()=>[imported]}),importFiles:async()=>true,lockedAccess:f=>f(),executeTransaction:f=>{f({addAction:a=>{log.push(a);if(a.kind==='overwrite')upper=[clip]}});return true}};
 const ppro={Project:{getActiveProject:async()=>project},ProjectItem:{cast:x=>x},ClipProjectItem:{cast:x=>x},TickTime:{createWithSeconds:seconds=>({seconds})},SequenceEditor:{getEditor:()=>({createOverwriteItemAction:(item,time,video,audio)=>({kind:'overwrite',item,time,video,audio})})},Constants:{TrackItemType:{CLIP:1,TRANSITION:2}}};
 const folder={nativePath:'/rysa',createFile:async()=>({nativePath:'/rysa/RYSA_GUIDE_new.tga',write:async()=>{}})};
 const host=createHost(ppro,{localFileSystem:{getDataFolder:async()=>folder},formats:{binary:'binary'}});
 const answer=await host.apply(new Uint8Array(18),'test',1080,1920);
 assert.equal(answer.track,2);assert.equal(log[0].video,1);assert.equal(log[0].audio,-1);assert.equal(log[1].kind,'end');
});
