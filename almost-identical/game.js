const $=s=>document.querySelector(s), photos=[...document.querySelectorAll('.photo')];
const points=[[[118,172]],[[448,548],[480,560]],[[259,269]],[[219,527]],[[571,317]],[[402,234]]];
const found=new Set();
function draw(clue=-1){
  $('#score').textContent=found.size===6?'All six found!':found.size+' of 6 found';
  $('.dots').innerHTML=points.map((_,i)=>found.has(i)?'<i class="yes"></i>':'<i></i>').join('');
  $('#hint').disabled=found.size===6;
  photos.forEach((photo,side)=>{
    photo.replaceChildren();
    points.forEach((positions,i)=>{
      if(!found.has(i)&&clue!==i)return;
      const [x,y]=positions[side]||positions[0],ring=document.createElement('i');
      ring.style.left=x/6.17+'%';ring.style.top=y/6.17+'%';
      if(i===clue)ring.className='clue';
      photo.append(ring);
    });
  });
}
photos.forEach(photo=>photo.onclick=e=>{
  const r=photo.getBoundingClientRect(),x=(e.clientX-r.left)*617/r.width,y=(e.clientY-r.top)*617/r.height;
  const i=points.findIndex(ps=>ps.some(([a,b])=>Math.hypot(x-a,y-b)<32));
  if(i>=0){found.add(i);draw()}
});
$('#reset').onclick=()=>{found.clear();draw()};
$('#hint').onclick=()=>draw(points.findIndex((_,i)=>!found.has(i)));
draw();
const modal=$('dialog'),video=$('video'),still=$('dialog img');
$('#watch').onclick=()=>{still.hidden=true;video.hidden=false;modal.showModal();video.play()};
document.querySelectorAll('.shots button').forEach(b=>b.onclick=()=>{
  video.hidden=true;still.hidden=false;still.src=b.firstChild.src;still.alt=b.firstChild.alt;modal.showModal();
});
modal.onclick=e=>{if(e.target===modal||e.target===$('dialog button'))modal.close()};
modal.onclose=()=>{video.pause();video.currentTime=0};
