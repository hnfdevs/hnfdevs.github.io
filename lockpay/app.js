const $=s=>document.querySelector(s), dialog=$('dialog'), inside=$('#inside')
const icon=s=>'<svg aria-hidden="true"><use href="#'+s+'"/></svg>'
const path=(i,v=1,folder='thumb')=>folder+'/'+String(i+1).padStart(2,'0')+'-'+v+'.jpg'
let mix=new Set([0,1,20]), category='All', format='All styles', toastTimer, prepared, version=0
try{let a=JSON.parse(localStorage.lockpayMix||'null');if(Array.isArray(a)&&a.every(i=>Number.isInteger(i)&&themes[i]))mix=new Set(a)}catch{}
const title=n=>n+' theme'+(n===1?'':'s')+' · '+n*3+' wallpapers'
function notify(s){$('#message').textContent=s;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#message').textContent='',2000)}
function openPanel(html){
  inside.innerHTML=html
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
}
$('.close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog){let b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()}}
function sync(){
  version++;prepared=null
  try{localStorage.lockpayMix=JSON.stringify([...mix])}catch{}
  $('#total').textContent=mix.size
  $('#summary').textContent=mix.size?title(mix.size)+' · Free preview':'Choose a theme below to get started'
  $('.install').disabled=!mix.size
  document.querySelectorAll('[data-add]').forEach(b=>{
    const i=Number(b.dataset.add),selected=mix.has(i)
    b.innerHTML=icon(selected?'check':'plus')
    b.classList.toggle('chosen',selected)
    b.setAttribute('aria-label',(selected?'Remove ':'Add ')+themes[i].name+(selected?' from':' to')+' my mix')
    b.setAttribute('aria-pressed',String(selected))
  })
}
function toggle(i){if(mix.has(i))mix.delete(i);else mix.add(i);sync()}
function gallery(){
  const ids=themes.map((t,i)=>i)
    .filter(i=>(category==='All'||themes[i].category===category)
      &&(format==='All styles'||!!themes[i].photo===(format==='Photorealistic')))
    .sort((a,b)=>Number(!!themes[b].photo)-Number(!!themes[a].photo))
  $('#fiction').hidden=format==='Illustrated'
  $('#count').textContent=title(ids.length)
  $('#gallery').innerHTML=ids.map(i=>'<article class="tile"><button class="art" data-view="'+i+'"><span><img loading="lazy" alt="" src="'+path(i)+'"></span><b>'+themes[i].name+'</b><small>'+themes[i].style+'</small></button><button class="circle" data-add="'+i+'"></button></article>').join('')
  document.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{toggle(+b.dataset.add);notify(mix.size+' in my mix')})
  document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>preview(+b.dataset.view,1))
  sync()
}
for(const name of ['All styles','Photorealistic','Illustrated']){
 const b=document.createElement('button')
 b.textContent=name
 b.setAttribute('aria-pressed',String(name===format))
 b.onclick=()=>{
   format=name
   for(const btn of $('.formats').children)btn.setAttribute('aria-pressed',String(b===btn))
   gallery()
 }
 $('.formats').append(b)
}
for(const s of ['All','Nature','Bold','Abstract','Leisure','Space']){
 const b=document.createElement('button');b.textContent=s;b.classList.toggle('active',s===category);b.setAttribute('aria-pressed',String(s===category))
 b.onclick=()=>{category=s;for(const btn of $('.filters').children){btn.classList.toggle('active',b===btn);btn.setAttribute('aria-pressed',String(b===btn))}gallery()}
 $('.filters').append(b)
}
function preview(i,v){
 openPanel('<h2>'+themes[i].name+'</h2><small>'+themes[i].style+(themes[i].photo?' · AI scene':'')+' · '+v+' of 3</small><div class="preview"><button aria-label="Previous" class="circle prev">'+icon('right')+'</button><img alt="'+themes[i].name+' wallpaper '+v+'" src="'+path(i,v)+'"><button aria-label="Next" class="circle next">'+icon('right')+'</button></div><button class="primary change">'+(mix.has(i)?'Remove from my mix':'Add theme to my mix')+'</button><a class="text" download="'+themes[i].name+'-'+v+'.jpg" href="'+path(i,v,'art')+'">Save this wallpaper</a>')
 $('.next').onclick=()=>preview(i,v%3+1);$('.prev').onclick=()=>preview(i,(v+1)%3+1)
 $('.change').onclick=()=>{toggle(i);dialog.close();notify(mix.size+' in my mix')}
}
function showMix(){
 openPanel('<h2>My mix</h2><small>'+title(mix.size)+'</small><div class="mixlist">'+[...mix].map(i=>'<div class="mixrow"><img src="'+path(i)+'" alt=""><b>'+themes[i].name+'</b><button class="circle" aria-label="Remove '+themes[i].name+'" data-remove="'+i+'">'+icon('plus')+'</button></div>').join('')+'</div><button class="primary get" '+(mix.size?'':'disabled')+'>'+icon('download')+'Set up LockPay</button><button class="text browse">Browse themes</button><button class="text clear">'+(mix.size?'Clear mix':'Restore starter mix')+'</button>')
 document.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{toggle(+b.dataset.remove);showMix()})
 $('.browse').onclick=()=>{dialog.close();location.hash='themes'}
 $('.clear').onclick=()=>{mix=mix.size?new Set():new Set([0,1,20]);sync();showMix()}
 $('.get').onclick=install
}
$('#mix').onclick=showMix
document.querySelectorAll('.guide').forEach(b=>b.onclick=()=>$('#instructions').scrollIntoView())
const phones=[1,20,0]
$('#phones').innerHTML=phones.map(i=>'<button class="phone" aria-label="Shuffle '+themes[i].name+' preview"><span class="screen '+(i===0?'dark':'')+'"><img src="'+path(i)+'" alt=""><span class="clock"><span></span><strong></strong></span></span></button>').join('')
function tick(){const date=new Date();document.querySelectorAll('.clock').forEach(c=>{c.firstChild.textContent=date.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});c.lastChild.textContent=(date.getHours()%12||12)+':'+String(date.getMinutes()).padStart(2,'0')})}
tick();setInterval(tick,15000)
document.querySelectorAll('.phone').forEach((b,k)=>{let v=1;b.onclick=()=>{v=v%3+1;b.querySelector('img').src=path(phones[k],v)}})
gallery()
// Store JPEGs without a second compression pass. Keep the generated archive on device.
const table=Uint32Array.from({length:256},(_,n)=>{for(let j=0;j<8;j++)n=n&1?(n>>>1)^0xedb88320:n>>>1;return n})
function archive(entries){
 const local=[],directory=[];let cursor=0,dirSize=0
 function header(size,...values){let a=new DataView(new ArrayBuffer(size));for(let [at,x,w] of values)w===2?a.setUint16(at,x,true):a.setUint32(at,x,true);return a.buffer}
 for(const {name,bytes} of entries){
  const filename=new TextEncoder().encode(name);let crc=-1
  for(const x of bytes)crc=table[(crc^x)&255]^(crc>>>8)
  const common=[[4,20,2],[12,33,2],[14,~crc],[18,bytes.length],[22,bytes.length],[26,filename.length,2]]
  local.push(header(30,[0,0x04034b50],...common),filename,bytes)
  directory.push(header(46,[0,0x02014b50],[4,20,2],...common.map(([at,x,w])=>[at+2,x,w]),[42,cursor]),filename)
  cursor+=30+filename.length+bytes.length;dirSize+=46+filename.length
 }
 return new Blob([...local,...directory,header(22,[0,0x06054b50],[8,entries.length,2],[10,entries.length,2],[12,dirSize],[16,cursor])],{type:'application/zip'})
}
async function loadArt(){
 const entries=[...mix].flatMap(i=>[1,2,3].map(v=>({name:themes[i].name.replaceAll(' ','-')+'-'+v+'.jpg',url:path(i,v,'art')})))
 let next=0
 await Promise.all(Array.from({length:4},async()=>{while(next<entries.length){
  const e=entries[next++],response=await fetch(e.url)
  if(!response.ok)throw Error('image')
  e.bytes=new Uint8Array(await response.arrayBuffer())
  if(e.bytes[0]!==255||e.bytes[1]!==216)throw Error('jpeg')
 }}))
 return entries
}
function getPack(){if(!prepared)prepared=loadArt();return prepared}
function download(entries){
 const a=document.createElement('a');a.download='LockPay-'+entries.length+'-wallpapers.zip';a.href=URL.createObjectURL(archive(entries));document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
function nextSteps(entries,zip){
 openPanel('<h2>Finish on iPhone</h2><small>'+title(entries.length/3)+'</small><ol><li>'+(zip?'Open the ZIP in Files on iPhone. Select the pictures in the extracted folder, tap Share and choose Save Images. On Mac, unzip and AirDrop the pictures to your phone.':'Choose Save Images in the share sheet to add your mix to Photos.')+'</li><li>Go to <b>Settings → Wallpaper → Add New Wallpaper → Photo Shuffle</b>.</li><li>Choose <b>Select Photos Manually</b> and pick the new images. For a large mix, add them to an album in Photos and choose that album instead.</li><li>Set the frequency to <b>On Tap</b>, then tap Add.</li></ol><button class="primary done">Done</button><button class="text zip">Download ZIP</button>')
 $('.done').onclick=()=>dialog.close();$('.zip').onclick=()=>download(entries)
}
async function install(){
 if(!mix.size)return
 const id=version
 openPanel('<h2>Preparing your mix…</h2><p>'+title(mix.size)+'</p>')
 try{
  const entries=await getPack()
  if(!dialog.open||id!==version)return
  if(navigator.share&&navigator.canShare&&/iPhone|iPad|iPod/.test(navigator.userAgent)){
   const files=entries.map(e=>new File([e.bytes],e.name,{type:'image/jpeg'}))
   if(navigator.canShare({files})){
    const share=async()=>{try{await navigator.share({files});nextSteps(entries,false)}catch(e){if(e.name==='AbortError'){dialog.close();return}ready()}}
    function ready(){openPanel('<h2>Save your mix</h2><p>Tap Share, then choose Save Images. If your phone limits file sharing, download the ZIP instead.</p><button class="primary share">Share '+files.length+' images</button><button class="text zip">Download ZIP</button>');$('.share').onclick=share;$('.zip').onclick=()=>{download(entries);nextSteps(entries,true)}}
    if(navigator.userActivation&&!navigator.userActivation.isActive)ready();else await share()
    return
   }
  }
  download(entries);nextSteps(entries,true)
 }catch(e){prepared=null;openPanel('<h2>Couldn’t load your mix</h2><p>Check your connection and open the hosted LockPay site in Safari.</p><button class="primary retry">Try again</button>');$('.retry').onclick=install}
}
$('.install').onclick=install
