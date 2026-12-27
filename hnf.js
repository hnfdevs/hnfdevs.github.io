
const filters=document.querySelector('.filters');
if(filters){
filters.hidden=false;
function showWork(type){
 for(const button of filters.children)button.setAttribute('aria-pressed',button.textContent===type);
 for(const item of document.querySelectorAll('.product'))item.hidden=type!=='All'&&item.dataset.type!==type;
 document.querySelector('.grid').style.gridTemplateColumns=type==='Websites'?'1fr':'';
}
filters.onclick=e=>{
 if(e.target.tagName!=='BUTTON')return;
 const type=e.target.textContent;
 showWork(type);
 history.replaceState(null,'',type==='Websites'?'#websites':type==='Games'?'#games':'#products');
};
function readSection(){
 if(location.hash==='#team'){
  showWork('Websites');
  document.querySelector('#team').scrollIntoView({block:'center'});
 }
 if(location.hash==='#games')showWork('Games');
 if(location.hash==='#websites')showWork('Websites');
 if(location.hash==='#products')showWork('All');
}
readSection();
window.addEventListener('hashchange',readSection);
}
const form=document.querySelector('#inquiry'),statusLine=document.querySelector('#status'),fallback=document.querySelector('#fallback');
form.hidden=false;
form.oninput=()=>{statusLine.textContent='';fallback.hidden=true;fallback.value=''};
function inquiry(){
 const data=new FormData(form);
 const service=data.get('service');
 return {subject:'HNF project inquiry — '+service,body:'Name: '+data.get('client').trim()+'\nEmail: '+data.get('email')+'\nProject: '+service+'\n\n'+data.get('details').trim()};
}
form.onsubmit=e=>{
 e.preventDefault();
 const {subject,body}=inquiry();
 statusLine.textContent='Please send the draft in your email app. If nothing opened, use Copy inquiry and email hnfdevs@gmail.com.';
 location.href='mailto:hnfdevs@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
};
document.querySelector('#copy').onclick=async()=>{
 if(!form.reportValidity())return;
 const {subject,body}=inquiry(),message=subject+'\n\n'+body;
 try{
  await navigator.clipboard.writeText(message);
  statusLine.textContent='Copied. Paste into an email to hnfdevs@gmail.com and send.';
 }catch{
  fallback.value=message;fallback.hidden=false;fallback.select();
  statusLine.textContent='Copy the selected text and email it to hnfdevs@gmail.com.';
 }
};
