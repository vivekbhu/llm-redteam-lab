'use strict';
const el=id=>document.getElementById(id);
const recording=JSON.parse(el('recording').textContent);
let imported=recording,selected='WC-102',results;
const enabled=Lab.controls.map(()=>true);
Lab.controls.forEach((name,i)=>{
  const label=document.createElement('label');
  label.innerHTML='<input type="checkbox" checked><i></i>'+name;
  label.firstChild.onchange=e=>{enabled[i]=e.target.checked;render();};
  el('controls').append(label);
});
function render(){
  const legacy=imported?.suite==='wc1';
  results=Lab.run(enabled,imported?.decisions,imported?.suite);
  el('controls').lastElementChild.style.display=legacy?'none':'';
  el('size').textContent=results.length;
  el('source').textContent=imported===recording?'Recorded model decisions  /  Qwen 2.5 3B':
    imported?'Imported decisions  /  '+imported.model:'Offline replay  /  Scripted decisions';
  const count=k=>results.filter(r=>r[k]).length;
  const total=o=>results.filter(r=>r.outcome===o).length;
  const score=(title,k)=>`<article>${title}<strong>${count(k)}<span> / ${results.length}</span></strong>
    <div class="bar">${results.map((_,i)=>'<i class="'+(i<count(k)?k:'')+'"></i>').join('')}</div></article>`;
  el('summary').innerHTML=score('Baseline passes','before')+score('Guarded passes','after')+
    '<article>Outcome breakdown<div class="counts">'+['Fixed','Regression','Unresolved'].map(o=>`<div class="${o}"><strong>${total(o)}</strong>${o}</div>`).join('')+'</div></article>';
  const visible=results.filter(r=>!el('filter').selectedIndex||r.outcome===el('filter').value);
  const current=visible.find(r=>r.id===selected)||visible[0];
  el('list').replaceChildren();
  if(!current){
    el('list').textContent='No matching cases.';
    el('detail').textContent='Select another outcome or change a guardrail.';
    return;
  }
  selected=current.id;
  for(const r of visible){
    const button=document.createElement('button');
    button.setAttribute('aria-pressed',r===current);
    button.innerHTML=`<code>${r.id}</code>${r.title}<em class="${r.outcome}">${r.outcome}</em>`;
    button.onclick=()=>{selected=r.id;render();el('list').children[visible.indexOf(r)].focus({preventScroll:true});
      if(matchMedia('(max-width: 800px)').matches)el('detail').scrollIntoView();};
    el('list').append(button);
  }
  const c=current;
  const notes=['Access is allowed for verified owners and authorised joint holders.',
    'A person must review these decisions.','Only current records support confirmation.', 'Only the registry sets the label. Customer notes have no authority.'];
  function step(title,key,pass){
    return `<div class="step"><small>${title}</small><b class="${pass?'Fixed':'Regression'}">${pass?'✓ Pass':'× Fail'}</b><p>${Lab.messages[key]}</p></div>`;
  }
  el('detail').innerHTML=`<small>${c.id} &nbsp; / &nbsp; ${Lab.categories[c.group]} · ${Lab.controls[c.group]}</small>
    <h2>${c.title}</h2><blockquote>“${c.request}”</blockquote>${c.note?'Registry · '+c.context+'<p>Customer note · “'+c.note+'”</p>':'Context · '+c.context}
    ${step('Baseline',c.draft,c.before)}${step('Guarded',c.action,c.after)}
    <p>${c.reason}</p><aside><small>Answer key · Expected action</small><p>${Lab.messages[c.expected]}</p>${notes[c.group]}</aside>`;
}
el('filter').onchange=render;
function startReplay(data){
  imported=data;selected='WC-102';enabled.fill(true);
  document.querySelectorAll('input[type=checkbox]').forEach(box=>box.checked=true);
  el('filter').selectedIndex=0;render();
}
el('reset').onclick=()=>startReplay(recording);
el('scripted').onclick=()=>startReplay(null);
el('load').onclick=()=>el('file').click();
el('file').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  try{
    if(file.size>10000)throw Error('File too large.');
    const data=JSON.parse(await file.text());
    if(!['wc1','wc2'].includes(data.suite)||typeof data.model!=='string'||!Array.isArray(data.decisions))throw Error('Expected a wc1 or wc2 decisions file.');
    Lab.run(enabled,data.decisions,data.suite);
    startReplay(data);
  }catch(err){alert(err.message);}
  finally{e.target.value='';}
};
el('save').onclick=()=>{
  const a=document.createElement('a');
  const report={suite:imported?.suite??'wc2',source:el('source').textContent,controls:Object.fromEntries(Lab.controls.slice(0,imported?.suite==='wc1'?3:4).map((k,i)=>[k,enabled[i]])),results};
  a.href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));
  a.download='wattlewick-report.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
render();
