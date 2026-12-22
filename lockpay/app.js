const $=s=>document.querySelector(s), dialog=$('dialog'), inside=$('#inside')
const icon=s=>'<svg aria-hidden="true"><use href="#'+s+'"/></svg>'
const deviceParam=new URLSearchParams(location.search).get('device')
let mac=deviceParam==='mac'||(deviceParam!=='iphone'&&/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints<2)
const deviceName=()=>mac?'MacBook':'iPhone'
const action=()=>mac?'Download Mac mix':'Set up LockPay'
const path=(i,v=1,folder='thumb')=>mac?folder+'/mac-'+String(i+1).padStart(2,'0')+'.jpg?v=4':folder+'/'+String(i+1).padStart(2,'0')+'-'+v+'.jpg'
let shown=[]
const phoneMix=new Set(), desktopMix=new Set()
let mix=new Set([0,1,20]), category=(!mac&&new URLSearchParams(location.search).get('theme')==='golf')?'Golf':'All', format='All styles', toastTimer, version=0
try{let a=JSON.parse(localStorage.lockpayMix||'null');if(Array.isArray(a)&&a.every(i=>Number.isInteger(i)&&themes[i]))mix=new Set(a)}catch{}
for(const i of mix){phoneMix.add(i);if(i<40)desktopMix.add(i)}
try{const saved=JSON.parse(localStorage.lockpayDesktop||'null'); if(Array.isArray(saved)&&saved.every(i=>Number.isInteger(i)&&i>=0&&i<40)){desktopMix.clear();for(const i of saved)desktopMix.add(i)}}catch{}
mix=mac?desktopMix:phoneMix
const title=n=>n+' set'+(n===1?'':'s')+' · '+(mac?n:n*3)+' wallpaper'+(mac&&n===1?'':'s')
function notify(s){$('#message').textContent=s;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#message').textContent='',2000)}
function openPanel(html){
  inside.innerHTML=html
  dialog.classList.toggle('wide',mac&&!!inside.querySelector('.preview'));if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
}
$('.close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog){let b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()}}
function sync(){
  version++
  try{localStorage[mac?'lockpayDesktop':'lockpayMix']=JSON.stringify([...mix])}catch{}
  $('#total').textContent=mix.size
  $('#summary').textContent=mix.size?mac?mix.size+' wallpaper'+(mix.size===1?'':'s')+' · 3840 × 2400 · Free':title(mix.size)+' · Free preview':'Choose a theme below to get started'
  const missing=shown.filter(i=>!mix.has(i)).length
  $('.add-shown').disabled=!missing
  $('.add-shown').textContent=missing?'＋ Add all shown to mix':'✓ All shown in mix'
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
    .filter(i=>(!mac||i<40)&&(category==='All'||themes[i].category===category)
      &&(format==='New'?!mac&&i>=40:format==='All styles'||!!themes[i].photo===(format==='Photorealistic')))
    .sort((a,b)=>Number(b>=80)-Number(a>=80)||Number(b>=40)-Number(a>=40)||Number(!!themes[b].photo)-Number(!!themes[a].photo))
  shown=ids
  $('.add-shown').onclick=()=>{for(const i of shown)mix.add(i);sync();notify(mix.size+' in my mix')}
  $('#fiction').hidden=format==='Illustrated'
  $('#count').textContent=title(ids.length)
  const extended=!mac&&category!=='All'
  $('#sectionTitle').textContent=category==='All'?'Explore themes':category
  $('.add-shown').hidden=mac?false:!extended||!ids.length
  $('#themeInfo').textContent=extended?(category==='Golf'?'Explore fictional courses, from cliffside greens to alpine fairways. ':'')+'Choose a picture to save it. Use + to add all three in a set.':''
  $('#themeInfo').hidden=!extended
  if(!ids.length){$('#gallery').innerHTML='<p class="empty">No sets match these filters. Try All styles.</p>';sync();return}
  $('#gallery').innerHTML=ids.map(i=>'<article class="tile"><button class="art" data-view="'+i+'"><span><img loading="lazy" alt="" src="'+path(i)+'"></span><b>'+themes[i].name+'</b><small>'+themes[i].style+'</small></button><button class="circle" data-add="'+i+'"></button></article>').join('')
  if(extended){
    $('#gallery').innerHTML=ids.map(i=>'<article class="tile series"><div class="trio">'+[1,2,3].map(v=>'<button class="art" data-view="'+i+'" data-edition="'+v+'" aria-label="Preview '+themes[i].name+' '+v+'"><span><img loading="lazy" alt="" src="'+path(i,v)+'"></span></button>').join('')+'</div><b>'+themes[i].name+'</b><small>'+themes[i].style+'</small><button class="circle" data-add="'+i+'"></button></article>').join('')
  }
  $('#gallery').classList.toggle('expanded',extended)
  document.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{toggle(+b.dataset.add);notify(mix.size+' in my mix')})
  document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>preview(+b.dataset.view,Number(b.dataset.edition||1)))
  sync()
}
for(const name of ['All styles','New','Photorealistic','Illustrated']){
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
for(const s of ['All','Golf',...new Set(themes.map(t=>t.category).filter(x=>x!=='Golf')).values()]){
 const b=document.createElement('button');b.textContent=s;b.classList.toggle('active',s===category);b.setAttribute('aria-pressed',String(s===category))
 b.onclick=()=>{category=s;
 if(location.protocol.startsWith('http')){const u=new URL(location.href);if(s==='Golf')u.searchParams.set('theme','golf');else u.searchParams.delete('theme');history.replaceState(null,'',u)}
 for(const btn of $('.filters').children){btn.classList.toggle('active',b===btn);btn.setAttribute('aria-pressed',String(b===btn))}gallery()}
 $('.filters').append(b)
}
function preview(i,v){
 if(mac){
  const src=path(i,1,'art'), name=themes[i].name
  openPanel(`<h2 aria-live="polite">${name}</h2><small>${themes[i].style} · 3840 × 2400 · AI upscaled</small>
    <div class="preview"><button class="inspect" aria-label="Zoom in"><img alt="${name} desktop wallpaper" src="${src}"></button></div>
    <div class="tools"><button class="circle prev" aria-label="Previous theme">${icon('right')}</button>
    <button class="zoom" aria-pressed="false">Actual pixels</button>
    <button class="circle next" aria-label="Next theme">${icon('right')}</button></div>
    <div class="savebar"><a class="primary" download="${name}-Mac.jpg" href="${src}">${icon('download')} Save wallpaper</a>
    <button class="change" aria-pressed="${mix.has(i)}"></button></div>`)
  const frame=$('.preview'), photo=$('.inspect'), zoom=$('.zoom')
  zoom.onclick=photo.onclick=e=>{
    const rect=photo.getBoundingClientRect(), point=e.currentTarget===photo&&e.detail
    const x=point?(e.clientX-rect.left)/rect.width:.5,y=point?(e.clientY-rect.top)/rect.height:.5
    const actual=frame.classList.toggle('actual')
    photo.style.width=actual?3840/window.devicePixelRatio+'px':'100%'
    frame.scrollTo(photo.offsetWidth*x-frame.clientWidth/2,photo.offsetHeight*y-frame.clientHeight/2)
    photo.setAttribute('aria-label',actual?'Zoom out':'Zoom in')
    zoom.textContent=actual?'Fit image':'Actual pixels'
    zoom.setAttribute('aria-pressed',String(actual))
  }
  for(const [selector,step] of [['.prev',-1],['.next',1]]){
    $(selector).disabled=shown.length<2
    $(selector).onclick=()=>{
      preview(shown[(shown.indexOf(i)+step+shown.length)%shown.length],1)
      $(selector).focus({preventScroll:true})
    }
  }
  const change=$('.change')
  function refresh(){
    change.setAttribute('aria-pressed',String(mix.has(i)))
    change.innerHTML=mix.has(i)?icon('check')+' In my mix':icon('plus')+' Add to mix'
    change.setAttribute('aria-label',mix.has(i)?'Remove from my mix':'Add to my mix')
  }
  refresh()
  change.onclick=()=>{toggle(i);refresh()}
  return
 }
 openPanel('<h2>'+themes[i].name+'</h2><small>'+themes[i].style+(themes[i].photo?' · AI scene':'')+' · '+v+' of 3</small><div class="preview"><button aria-label="Previous" class="circle prev">'+icon('right')+'</button><img alt="'+themes[i].name+' wallpaper '+v+'" src="'+path(i,v)+'"><button aria-label="Next" class="circle next">'+icon('right')+'</button></div><button class="primary change">'+(mix.has(i)?'Remove from my mix':'Add set to my mix')+'</button><a class="text" download="'+themes[i].name+'-'+v+'.jpg" href="'+path(i,v,'art')+'">Save this wallpaper</a>')
 const step=direction=>{
   if(category==='All'||!shown.includes(i)){preview(i,1+((v-1+direction+3)%3));return}
   const n=(shown.indexOf(i)*3+v-1+direction+shown.length*3)%(shown.length*3)
   preview(shown[Math.floor(n/3)],n%3+1)
 }
 $('.next').onclick=()=>step(1);$('.prev').onclick=()=>step(-1)
 $('.change').onclick=()=>{toggle(i);dialog.close();notify(mix.size+' in my mix')}
}
dialog.addEventListener('keydown',e=>{
 if(!$('.preview')||$('.actual')||e.metaKey||e.altKey||e.ctrlKey)return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();$(e.key==='ArrowLeft'?'.prev':'.next').click()}
})
function showMix(){
 openPanel('<h2>My mix</h2><small>'+deviceName()+' · '+title(mix.size)+'</small><div class="mixlist">'+[...mix].map(i=>'<div class="mixrow"><img src="'+path(i)+'" alt=""><b>'+themes[i].name+'</b><button class="circle" aria-label="Remove '+themes[i].name+'" data-remove="'+i+'">'+icon('plus')+'</button></div>').join('')+'</div><button class="primary get" '+(mix.size?'':'disabled')+'>'+icon('download')+action()+'</button><button class="text browse">Browse themes</button><button class="text clear">'+(mix.size?'Clear mix':'Restore starter mix')+'</button>')
 document.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{toggle(+b.dataset.remove);showMix()})
 $('.browse').onclick=()=>{dialog.close();location.hash='themes'}
 $('.clear').onclick=()=>{if(mix.size)mix.clear();else for(const i of [0,1,20])mix.add(i);sync();showMix()}
 $('.get').onclick=install
 savedThemesPanel()
}
$('#mix').onclick=showMix
document.querySelectorAll('.guide').forEach(b=>b.onclick=()=>$('#instructions').scrollIntoView())
const phonePath=(i,v=1)=>'thumb/'+String(i+1).padStart(2,'0')+'-'+v+'.jpg'
const phones=[43,80,47]
$('#phones').innerHTML=phones.map(i=>'<button class="phone" aria-label="Shuffle '+themes[i].name+' preview"><span class="screen '+(i===0?'dark':'')+'"><img src="'+phonePath(i)+'" alt=""><span class="clock"><span></span><strong></strong></span></span></button>').join('')
function tick(){const date=new Date();document.querySelectorAll('.clock').forEach(c=>{c.firstChild.textContent=date.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});c.lastChild.textContent=(date.getHours()%12||12)+':'+String(date.getMinutes()).padStart(2,'0')})}
tick();setInterval(tick,15000)
document.querySelectorAll('.phone').forEach((b,k)=>{let v=1;b.onclick=()=>{v=v%3+1;b.querySelector('img').src=phonePath(phones[k],v)}})
const heroText=$('.copy p').textContent,heroHeading=$('h1').innerHTML
let sceneIndex=0
const scenes=[20,0,25,29,1,36,27,33,21,9]
function showScene(step){
 sceneIndex=(sceneIndex+step+scenes.length)%scenes.length
 const i=scenes[sceneIndex]
 $('#laptop img').src=path(i)
 $('#laptop img').alt=themes[i].name
 $('.scene span').textContent=themes[i].name
}
$('#laptop').onclick=$('.advance').onclick=()=>showScene(1)
$('.previous').onclick=()=>showScene(-1)
function renderDevice(){
 document.body.classList.toggle('mac',mac)
 if(mac&&format==='New')format='All styles'
 for(const b of $('.formats').children){b.hidden=mac&&b.textContent==='New';b.setAttribute('aria-pressed',String(b.textContent===format))}
 if(mac&&!themes.slice(0,40).some(t=>t.category===category))category='All'
 for(const b of $('.filters').children){b.hidden=mac&&b.textContent!=='All'&&!themes.slice(0,40).some(t=>t.category===b.textContent);b.classList.toggle('active',b.textContent===category);b.setAttribute('aria-pressed',String(b.textContent===category))}
 for(const b of document.querySelectorAll('[data-device]')){
   b.setAttribute('aria-pressed',String((b.dataset.device==='mac')===mac))
   b.onclick=()=>{
    mac=b.dataset.device==='mac'
    mix=mac?desktopMix:phoneMix
    const url=new URL(location.href);url.searchParams.set('device',b.dataset.device)
    if(location.protocol.startsWith('http'))history.replaceState(null,'',url)
    renderDevice()
   }
 }
 $('h1').innerHTML=mac?'A fresh view<br>for your <em>Mac.</em>':heroHeading
 $('.copy p').textContent=mac?'Choose your favorite scenes in Retina resolution and let macOS rotate them on your desktop.':heroText
 $('.install').innerHTML=icon('download')+action()
 if(mac)showScene(0)
 gallery()
}
renderDevice()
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
async function loadArt(signal){
 const entries=[...mix].flatMap(i=>(mac?[1]:[1,2,3]).map(v=>({name:themes[i].name.replaceAll(' ','-')+(mac?'-Mac':'-'+v)+'.jpg',url:path(i,v,'art')})))
 let next=0,complete=0
 await Promise.all(Array.from({length:4},async()=>{while(next<entries.length){
  const e=entries[next++],response=await fetch(e.url,{signal})
  if(!response.ok)throw Error('image')
  e.bytes=new Uint8Array(await response.arrayBuffer())
  if(e.bytes[0]!==255||e.bytes[1]!==216)throw Error('jpeg')
  if(signal.aborted)throw signal.reason
  const meter=$('progress')
  if(meter){meter.value=++complete;$('#progress').textContent=complete+' of '+entries.length+' ready'}
 }}))
 return entries
}
let pending
dialog.addEventListener('close',()=>{
 if(dialog.open)return
 if(pending){pending.abort();pending=null;version++}
 inside.replaceChildren()
})
function download(entries){
 const a=document.createElement('a');a.download=(mac?'LockPay-Mac-':'LockPay-')+entries.length+'-wallpapers.zip';a.href=URL.createObjectURL(archive(entries));document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
function nextSteps(entries,zip){
 if(mac){
  const finish=entries.length===1?'Select the image with <b>Choose File</b>, or Control-click it in Finder and select Set Desktop Picture.':'Use <b>Choose Folder</b> under Your Photos, select this folder and choose how often to shuffle.'
  openPanel('<h2>Finish on your Mac</h2><small>'+title(entries.length)+' · 3840 × 2400</small><ol><li>Double-click the ZIP in Downloads if it hasn’t already opened.</li><li>Move your wallpapers to <b>Pictures</b>.</li><li>Open <b>System Settings → Wallpaper</b>. '+finish+'</li></ol><button class="primary done">Done</button><button class="text zip">Download ZIP again</button>')
  $('.done').onclick=()=>dialog.close();$('.zip').onclick=()=>download(entries)
  return
 }
 openPanel('<h2>Finish on iPhone</h2><small>'+title(entries.length/3)+'</small><ol><li>'+(zip?'Open the ZIP in Files on iPhone. Select the pictures in the extracted folder, tap Share and choose Save Images. On Mac, unzip and AirDrop the pictures to your phone.':'Choose Save Images in the share sheet to add your mix to Photos.')+'</li><li>In Photos, add these pictures to the <b>LockPay</b> album. If it’s already driving On Tap, you’re done. New additions may take time to appear.</li><li>For a new setup, open <b>Settings → Wallpaper → Add New Wallpaper → Photo Shuffle</b>.</li><li>Choose <b>Album → LockPay</b>, set <b>On Tap</b> and tap Use Album.</li></ol><button class="primary done">Done</button><button class="text zip">Download ZIP</button>')
 $('.done').onclick=()=>dialog.close();$('.zip').onclick=()=>download(entries)
}
async function install(){
 if(!mix.size)return
 const id=version
 const controller=pending=new AbortController()
 openPanel('<h2>Preparing your mix…</h2><p id="progress">Loading wallpapers…</p><progress aria-label="Wallpapers ready" max="'+mix.size*(mac?1:3)+'" value="0"></progress><button class="text cancel">Cancel</button>')
 $('.cancel').onclick=()=>dialog.close()
 try{
  const entries=await loadArt(controller.signal)
  if(controller!==pending)return
  pending=null
  if(!dialog.open||id!==version)return
  if(!mac&&navigator.share&&navigator.canShare&&/iPhone|iPad|iPod/.test(navigator.userAgent)){
   const files=entries.map(e=>new File([e.bytes],e.name,{type:'image/jpeg'}))
   if(navigator.canShare({files})){
    const share=async()=>{try{await navigator.share({files});nextSteps(entries,false)}catch(e){if(e.name==='AbortError'){dialog.close();return}ready()}}
    function ready(){openPanel('<h2>Save your mix</h2><p>Tap Share, then choose Save Images. If your phone limits file sharing, download the ZIP instead.</p><button class="primary share">Share '+files.length+' images</button><button class="text zip">Download ZIP</button>');$('.share').onclick=share;$('.zip').onclick=()=>{download(entries);nextSteps(entries,true)}}
    if(navigator.userActivation&&!navigator.userActivation.isActive)ready();else await share()
    return
   }
  }
  download(entries);nextSteps(entries,true)
 }catch(e){if(controller.signal.aborted||!dialog.open)return;controller.abort();pending=null;openPanel('<h2>Couldn’t load your mix</h2><p>Check your connection and try downloading again.</p><button class="primary retry">Try again</button>');$('.retry').onclick=install}
}
$('.install').onclick=install

function savedThemesPanel(){
 const key=mac?'lockpayMacThemes1':'lockpayPhoneThemes1'
 let themesHere=[]
 try{
  let saved=JSON.parse(localStorage.getItem(key)||'[]')
  if(Array.isArray(saved))themesHere=saved.filter(t=>typeof t?.name==='string'&&t.name.length<=50&&Array.isArray(t.ids)&&t.ids.length&&t.ids.every(i=>Number.isInteger(i)&&i>=0&&i<(mac?40:themes.length)))
 }catch{}
 const box=document.createElement('section')
 box.className='savedThemes'
 box.innerHTML='<details><summary>My themes</summary><p>Save this mix by name in this browser. Loading a theme replaces the current mix.</p><form><input placeholder="Theme name" required maxlength="50" aria-label="Theme name"><button type="submit">Save mix</button></form><p role="status"></p><div class="savedList"></div></details>'
 inside.querySelector('.mixlist').before(box)
 const form=box.querySelector('form'), field=form.querySelector('input'), status=box.querySelector('[role=status]'),list=box.querySelector('.savedList')
 form.querySelector('button').disabled=!mix.size
 const write=next=>{
  try{localStorage.setItem(key,JSON.stringify(next));themesHere=next;draw();return true}
  catch{status.textContent='This browser could not save your changes.';return false}
 }
 function draw(){
  list.replaceChildren()
  box.querySelector('summary').textContent='My themes · '+themesHere.length
  for(const t of themesHere){
   const row=document.createElement('div'),use=document.createElement('button'),del=document.createElement('button')
   use.textContent=t.name+' · '+t.ids.length+' sets'
   use.onclick=()=>{mix.clear();t.ids.forEach(i=>mix.add(i));sync();showMix()}
   del.textContent='Delete'
   del.onclick=()=>{if(del.textContent==='Delete'){del.textContent='Confirm delete';return}
     if(write(themesHere.filter(x=>x!==t)))status.textContent='Theme removed.'}
   row.append(use,del);list.append(row)
  }
 }
 form.onsubmit=e=>{
  e.preventDefault()
  const name=field.value.trim()
  if(!name||!mix.size){status.textContent='Name your mix and choose at least one set.';return}
  if(themesHere.some(t=>t.name.toLowerCase()===name.toLowerCase())){status.textContent='Choose another name.';return}
  if(write([{name,ids:[...mix]},...themesHere])){field.value='';status.textContent='Theme saved.'}
 }
 draw()
}
