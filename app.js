(function () {
  'use strict';
  const G = window.RysaGuides;
  const $ = id => document.getElementById(id);
  const keys = ['top','bottom','left','right'];
  let imageURL, current, base = 'reels';
  const buttons = ['export-png','export-svg','export-guides'];
  function margins() { return Object.fromEntries(keys.map(k => [k, $(k).valueAsNumber])); }
  function resetPreset() {
    base = $('preset').value;
    const p = G.PRESETS[base];
    for (const k of keys) $(k).value = p[k];
    render();
  }
  function render() {
    const m = margins(), w = $('width').valueAsNumber, h = $('height').valueAsNumber;
    const p = G.PRESETS[base];
    const altered = keys.some(k => m[k] !== p[k]);
    $('preset-note').textContent = base === 'reels' && !altered
      ? 'Meta Reels ads reference: 14% top, 35% bottom, 6% each side.'
      : 'Editable starting point. Verify actual placement and device; not an official safe-zone guarantee.';
    $('opacity-num').textContent = $('opacity').value + '%';
    try {
      const g = G.geometry(w,h,m);
      current = {g,m,color:$('color').value,opacity:Number($('opacity').value)/100,shade:$('shade').checked,name:altered ? p.name+' custom' : p.name};
      $('error').hidden = true;
      buttons.forEach(k => $(k).disabled=false);
      const c=$('overlay');
      c.width=w;c.height=h;
      G.drawOverlay(c.getContext('2d'),g,current.color,current.opacity,current.shade);
      $('phone').style.aspectRatio=w+'/'+h;
      $('phone').style.width='min(100%, '+Math.round(Math.min(410,455*w/h))+'px)';
      $('safe-size').textContent=g.safeWidth+' × '+g.safeHeight;
      $('coverage').textContent=(100*g.safeWidth*g.safeHeight/(w*h)).toFixed(1)+'%';
      $('bounds').textContent='x '+g.left+'–'+g.right+' · y '+g.top+'–'+g.bottom;
      $('badge').textContent=w+' × '+h;
    } catch(err) {
      current=null;$('error').hidden=false;$('error').textContent=err.message;
      buttons.forEach(k => $(k).disabled=true);
      for(const k of ['safe-size','coverage','bounds']) $(k).textContent='—';
      const c=$('overlay');c.getContext('2d').clearRect(0,0,c.width,c.height);
    }
  }
  function filename(ext) { return 'RYSA-'+base+(current.name.endsWith(' custom')?'-custom':'')+'-'+current.g.width+'x'+current.g.height+'.'+ext; }
  function save(blob, ext, fileName = filename(ext)) {
    const url=URL.createObjectURL(blob), link=document.createElement('a');
    link.href=url;link.download=fileName;document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1500);
    $('status').textContent='Downloaded '+link.download+'. No reference image is included.';
  }
  $('preset').addEventListener('change',resetPreset);
  $('reset').addEventListener('click',resetPreset);
  $('resolution').addEventListener('change',()=>{
    const value=$('resolution').value;
    $('dimensions').hidden=value!=='custom';
    if(value!=='custom') [$('width').value,$('height').value]=value.split('x');
    render();
  });
  for(const id of [...keys,'width','height','color','opacity','shade']) $(id).addEventListener('input',render);
  $('export-png').addEventListener('click',()=>{
    if(!current)return;
    const c=document.createElement('canvas');c.width=current.g.width;c.height=current.g.height;
    G.drawOverlay(c.getContext('2d'),current.g,current.color,current.opacity,current.shade);
    const fileName=filename('png');
    c.toBlob(b=>{if(b)save(b,'png',fileName);},'image/png');
  });
  $('export-svg').addEventListener('click',()=>{
    if(!current)return;
    save(new Blob([G.createSVG(current.g,current.color,current.opacity,current.shade)],{type:'image/svg+xml'}),'svg');
  });
  $('export-guides').addEventListener('click',()=>{
    if(!current)return;
    const template=G.createPremiereTemplate('RYSA - '+current.name,current.m,current.color);
    save(new Blob([JSON.stringify(template,null,2)+'\n'],{type:'application/json'}),'guides');
  });
  $('image-upload').addEventListener('change',()=>{
    const f=$('image-upload').files[0];
    if(!f)return;
    if(!f.type.startsWith('image/')||f.size>25*1024*1024){$('status').textContent='Choose an image file up to 25 MB.';return;}
    if(imageURL)URL.revokeObjectURL(imageURL);
    imageURL=URL.createObjectURL(f);
    $('reference').onload=()=>{$('reference').hidden=false;$('clear-image').disabled=false;$('status').textContent='Local reference loaded. Image is not included in downloads.'};
    $('reference').onerror=()=>{$('status').textContent='This image could not be opened.';$('reference').hidden=true;};
    $('reference').src=imageURL;
  });
  $('clear-image').addEventListener('click',()=>{
    if(imageURL)URL.revokeObjectURL(imageURL);
    imageURL=null;$('reference').removeAttribute('src');$('reference').hidden=true;
    $('image-upload').value='';$('clear-image').disabled=true;$('status').textContent='Preview only. Your image stays on this device.';
  });
  resetPreset();
})();
