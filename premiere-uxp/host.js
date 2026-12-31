// Adobe adapter. Deliberately does not overwrite occupied tracks or touch source clips.
'use strict';
function createHost(ppro,storage){
 const fs=storage.localFileSystem;
 const ownedPrefix='RYSA_GUIDE_';
 const normalize=s=>String(s||'').replace(/\\/g,'/').toLowerCase();
 const trackClips=track=>track.getTrackItems(ppro.Constants.TrackItemType.CLIP,false);
 async function active(){
   const project=await ppro.Project.getActiveProject();
   if(!project)throw Error('Open a Premiere project.');
   const seq=await project.getActiveSequence();
   if(!seq)throw Error('Open a sequence.');
   const rect=await seq.getFrameSize();
   return {project,seq,w:Math.round(rect.width),h:Math.round(rect.height),count:await seq.getVideoTrackCount()};
 }
 function transaction(project,label,makeActions){
   let ok=false;
   project.lockedAccess(()=>{ok=project.executeTransaction(compound=>{for(const action of makeActions())compound.addAction(action)},label)});
   if(!ok)throw Error('Premiere rejected '+label+'. Check the timeline and Undo if needed.');
 }
 async function mediaPath(item){try{return normalize(await ppro.ClipProjectItem.cast(item).getMediaFilePath())}catch{return ''}}
 async function ownClips(a){
   const folder=await fs.getDataFolder(),prefix=normalize(folder.nativePath)+'/';
   const found=[];
   for(let i=0;i<a.count;i++){
     const track=await a.seq.getVideoTrack(i);
     for(const item of trackClips(track)){
       const projectItem=await item.getProjectItem(), path=await mediaPath(projectItem);
       if(path.startsWith(prefix+ownedPrefix.toLowerCase())&&path.endsWith('.tga'))found.push(item);
     }
   }
   return found;
 }
 async function setHidden(hidden){
   const a=await active(),clips=await ownClips(a);
   if(clips.length)transaction(a.project,hidden?'RYSA Hide Guides':'RYSA Show Guides',()=>clips.map(x=>x.createSetDisabledAction(hidden)));
   return clips.length;
 }
 async function remove(){
   const a=await active(),clips=await ownClips(a);
   if(!clips.length)return 0;
   const editor=ppro.SequenceEditor.getEditor(a.seq);
   let ok=false;
   a.project.lockedAccess(()=>{
     ok=ppro.TrackItemSelection.createEmptySelection(selection=>{
       for(const clip of clips)selection.addItem(clip,true);
       const result=a.project.executeTransaction(compound=>compound.addAction(editor.createRemoveItemsAction(selection,false,ppro.Constants.MediaType.VIDEO,false)),'RYSA Remove Guides');
       if(!result)throw Error('Could not remove RYSA guides.');
     })
   });
   if(!ok)throw Error('Premiere could not create guide selection.');
   return clips.length;
 }
 async function writeMedia(bytes,tag){
   const folder=await fs.getDataFolder();
   const file=await folder.createFile(ownedPrefix+Date.now()+'_'+tag.replace(/[^a-z0-9_-]/gi,'')+'.tga',{overwrite:false});
   await file.write(bytes.buffer,{format:storage.formats.binary});
   return file;
 }
 async function apply(bytes,tag,w,h){
   const a=await active();
   if(a.w!==w||a.h!==h)throw Error('Sequence changed. Refresh and apply again.');
   if(a.count<2)throw Error('Add an empty video track above your footage, then apply.');
   const top=await a.seq.getVideoTrack(a.count-1);
   if(trackClips(top).length||top.getTrackItems(ppro.Constants.TrackItemType.TRANSITION,false).length)throw Error('Top track must be empty. Remove old RYSA guides or add an empty video track.');
   if(await top.isMuted())throw Error('Enable the empty top track first.');
   const end=await a.seq.getEndTime();
   if(!(end.seconds>0))throw Error('Sequence is empty.');
   const file=await writeMedia(bytes,tag);
   const root=await a.project.getRootItem(),target=ppro.ProjectItem.cast(root);
   if(!await a.project.importFiles([file.nativePath],true,target,false))throw Error('Premiere could not import the guide image.');
   const list=await root.getItems();let imported=null;
   for(const item of list){if(await mediaPath(item)===normalize(file.nativePath)){imported=item;break}}
   if(!imported)throw Error('Guide was imported but could not be located. Find it in the Project panel.');
   const fresh=await active();
   if(String(fresh.project.guid)!==String(a.project.guid)||String(fresh.seq.guid)!==String(a.seq.guid)||fresh.w!==w||fresh.h!==h||fresh.count!==a.count)throw Error('Sequence changed. The guide is in the Project panel only.');
   // Recheck immediately before action. Never insert (ripple) or overwrite occupied tracks.
   const checked=await fresh.seq.getVideoTrack(fresh.count-1);
   if(trackClips(checked).length||checked.getTrackItems(ppro.Constants.TrackItemType.TRANSITION,false).length)throw Error('Top track is no longer empty. Guide was imported only.');
   const latestEnd=await fresh.seq.getEndTime();
   if(latestEnd.ticks!==end.ticks)throw Error('Timeline duration changed. Guide was imported only.');
   const editor=ppro.SequenceEditor.getEditor(fresh.seq),zero=ppro.TickTime.createWithSeconds(0);
   transaction(fresh.project,'RYSA Add Guide',()=>{
     if(trackClips(checked).length||checked.getTrackItems(ppro.Constants.TrackItemType.TRANSITION,false).length)throw Error('Top track is no longer empty.');
     return [editor.createOverwriteItemAction(imported,zero,fresh.count-1,-1)];
   });
   let placed=null;
   for(const clip of trackClips(await fresh.seq.getVideoTrack(fresh.count-1))){
     if(await mediaPath(await clip.getProjectItem())===normalize(file.nativePath)){placed=clip;break}
   }
   if(!placed)throw Error('Could not verify overlay. Check the top track; do not export yet.');
   try{
     transaction(fresh.project,'RYSA Match Duration',()=>[placed.createSetEndAction(end)]);
     const actualEnd=await placed.getEndTime();
     if(actualEnd.ticks!==end.ticks)throw Error('Guide duration did not match the sequence.');
   }catch(err){
     // Disable the specific generated clip on failure; user can remove it or undo.
     transaction(fresh.project,'RYSA Disable Incomplete Guide',()=>[placed.createSetDisabledAction(true)]);
     throw Error('Guide placed but disabled: '+err.message+' Remove it or Undo to restore duration.');
   }
   return {track:fresh.count,duration:end.seconds,file:file.nativePath};
 }
 async function saveTga(bytes,name){
   const file=await fs.getFileForSaving(name+'.tga',{types:['tga']});if(!file)return false;
   await file.write(bytes.buffer,{format:storage.formats.binary});return true;
 }
 return {active,apply,setHidden,remove,saveTga};
}
module.exports={createHost};
