'use strict';
const el=id=>document.getElementById(id), form=el('plan'), btn=document.querySelector('.primary'), val=id=>el(id).value.trim(), n=id=>Number(val(id)), txt=id=>el(id).selectedOptions[0].textContent, money=v=>v.toLocaleString('en-US',{style:'currency',currency:'USD'}),on=id=>el(id).checked;
const toggle=el('toggle');
function menu(show){toggle.setAttribute('aria-expanded',show);el('nav').classList.toggle('open',show)}
toggle.onclick=()=>menu(toggle.getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{if(!toggle.contains(e.target))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){menu(false);toggle.focus()}});
function localDay(offset=0){
 let parts=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',year:'numeric',month:'numeric',day:'numeric'}).formatToParts().map(t=>[t.type,t.value]));
 return new Date(Date.UTC(+parts.year,parts.month-1,+parts.day+offset)).toISOString().slice(0,10)
}
function pretty(ymd){return new Date(ymd+'T12:00:00Z').toLocaleDateString('en-US',{timeZone:'UTC',weekday:'short',month:'short',day:'numeric',year:'numeric'})}
if(el('date'))el('date').min=localDay();
let summaryText='', active;
function plan(head,lines,desc,options={}){
 el('receipt-title').textContent=options.title||'Your estimate';
 el('total').textContent=head;
 el('mini').textContent=head;el('save').disabled=!!options.invalid;
 el('summary').replaceChildren(...lines.map(t=>{let item=document.createElement('div');item.textContent=t;return item}));
 el('advice').textContent=desc;
 summaryText=options.copy||[head,...lines,desc].join('\n');
 btn.hidden=!!options.hide;
 if(options.href) btn.href=options.href;
 if(options.email) btn.href='mailto:'+options.email+'?subject='+encodeURIComponent(options.subject)+'&body='+encodeURIComponent(summaryText);
 if(options.label)btn.textContent=options.label;
 el('copy').disabled=!!options.invalid;
 el('manual').hidden=true;
 el('feedback').textContent='';
}
function invalid(message){plan('Check your choices',[],message,{title:'One more step',hide:true,invalid:true})}
function bind(render,configure=()=>{}){
 active=()=>{configure();if(!form.checkValidity()){let invalidField=form.querySelector(':invalid');invalid((invalidField?.closest('label')?.childNodes[0].textContent||'Selection')+' — '+(invalidField?.validationMessage||'Check this value.'));return} render()};
 form.addEventListener('input',active);
 form.addEventListener('change',active);
 form.addEventListener('reset',()=>requestAnimationFrame(active));
 form.addEventListener('submit',e=>{e.preventDefault();active()});
 active();
}
function visible(id,show){let wrap=el(id);wrap.hidden=!show;wrap.querySelectorAll('input,select').forEach(t=>t.disabled=!show)}
el('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(summaryText);el('feedback').textContent='Copied to your clipboard.'}
 catch{el('manual').hidden=false;el('manual').value=summaryText;el('manual').select();el('feedback').textContent='Select and copy the text below.'}
};
function preset(id,index){el(id).selectedIndex=index;active()}

el('save').onclick=()=>{
 const a=document.createElement('a');
 const u=URL.createObjectURL(new Blob([document.title+'\n\n'+summaryText+'\n\nIndependent concept. Confirm details with the business.'],{type:'text/plain;charset=utf-8'}));
 a.href=u;a.download=document.body.className+'-plan.txt';a.click();setTimeout(()=>URL.revokeObjectURL(u),1500);
 el('feedback').textContent='Plan prepared for download.';
};
function applyCampaign(){
 const feature=new URLSearchParams(location.search).get('feature');
 if(!feature)return;
 const features={ruff:{packages:()=>{el('type').selectedIndex=0; preset('visits',2)},boarding:()=>preset('type',2)},klamm:{bouquets:()=>preset('type',2),events:()=>preset('type',4)},quentins:{buffet:()=>{el('guests').value=40;active()}},moon:{shooters:()=>document.querySelectorAll('.tabs button')[1].click()},donovans:{repair:()=>preset('type',1)}};
 const options=features[document.body.className];
 if(options&&Object.hasOwn(options,feature))options[feature]();
}
window.addEventListener('DOMContentLoaded',applyCampaign);
