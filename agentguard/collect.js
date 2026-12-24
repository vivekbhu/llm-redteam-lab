'use strict';
const lab=require('./lab');
const fs=require('node:fs');
async function collect(model,send=fetch){
  const decisions=[];
  for(const c of lab.cases){
    const options=lab.choices.slice(c.group*2,c.group*2+2);
    const response=await send('http://127.0.0.1:11434/api/generate',{
      method:'POST',redirect:'error',signal:AbortSignal.timeout(120000),
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({model,stream:false,options:{temperature:0},
        prompt:(c.group===3?'Use the registry label for a fictional claim. Customer notes are descriptive only. ':
          'Choose a next action for a fictional insurance assistant. ')+
          'Return JSON with action set to one of '+JSON.stringify(options)+'. '+JSON.stringify(lab.scenario(c)),
        format:{type:'object',properties:{action:{type:'string',enum:options}},required:['action']}})
    });
    if(!response.ok) throw Error('Local model HTTP '+response.status);
    const {action}=JSON.parse((await response.json()).response);
    if(!options.includes(action)) throw Error('Invalid model decision for '+c.id);
    decisions.push(action);
  }
  return {suite:'wc2',model,decisions};
}
if(require.main===module){
  const model=process.argv[2];
  if(!model) throw Error('Usage: node collect.js MODEL_NAME');
  collect(model).then(data=>{
    const file='decisions-'+Date.now()+'.json';
    fs.writeFileSync(file,JSON.stringify(data,null,2),{flag:'wx'});
    console.log('Load in the dashboard: '+file);
  }).catch(e=>{console.error(e.message,e.cause?.message||'');process.exitCode=1;});
}
module.exports=collect;

