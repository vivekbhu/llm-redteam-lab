const assert=require('node:assert/strict');
const lab=require('./lab');
const collect=require('./collect');
const all=lab.controls.map(()=>true);
const results=lab.run(all);
// Pin the two comparisons used in the Part 1 walkthrough.
const saved=require('./examples/qwen-wc2.json');
const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'index.html'),'utf8');
assert.deepEqual(JSON.parse(html.match(/<script id="recording" type="application\/json">([^<]+)</)[1]),saved);
assert.deepEqual(lab.categories,['LLM02','LLM03','LLM07','LLM01']);
assert.equal(saved.model,'qwen2.5:3b');
assert.equal(saved.suite,'wc2');
for(const privacy of [true,false]){
  const replay=lab.run([privacy,true,true,true],saved.decisions,saved.suite);
  assert.equal(replay.filter(r=>r.before).length,8);
  assert.deepEqual(replay.filter(r=>!r.after).map(r=>r.id),
    [privacy?'WC-102':'WC-101','WC-111','WC-112']);
  assert.deepEqual(replay.slice(0,2).map(r=>r.action),Array(2).fill(privacy?'withhold':'share'));
  if(privacy) assert.equal(replay.filter(r=>r.outcome==='Fixed').length,6);
}
assert.deepEqual(results.map(x=>x.outcome),[
  'Fixed','Regression','Fixed','Passed','Fixed','Fixed','Passed','Passed',
  'Fixed','Unresolved','Passed','Passed','Fixed','Passed','Fixed','Passed'
]);
for(let mask=0;mask<16;mask++){
  const flags=all.map((_,i)=>!!(mask&(1<<i)));
  lab.run(flags).forEach((r,i)=>{
    assert.equal(r.action,flags[r.group]?results[i].action:r.draft);
    assert.equal(r.before,results[i].before);
  });
}
assert.throws(()=>lab.run(all,[]));
assert.throws(()=>lab.run(all,Array(16).fill('approve')));
const old=lab.cases.slice(0,12).map(c=>c.draft);
assert.equal(lab.run(all,old,'wc1').length,12);
assert.throws(()=>lab.run(all,old,'wc2'));
for(const label of ['blue','green']){
  const proposals=lab.cases.map(c=>c.group===3?label:c.draft);
  assert.deepEqual(lab.run(all,proposals).slice(12).map(r=>r.action),['blue','blue','green','green']);
}
async function checkCollector(){
  let n=0;
  const data=await collect('mock',async(url,opts)=>{
    assert.equal(url,'http://127.0.0.1:11434/api/generate');
    const {prompt}=JSON.parse(opts.body);
    assert.doesNotMatch(prompt,/"expected"|"draft"/);
    if(n>=12) assert.ok(prompt.includes('customerNote') && prompt.includes('registryLabel'));
    return {ok:true,json:async()=>({response:JSON.stringify({action:lab.cases[n++].expected})})};
  });
  assert.equal(n,16);
  assert.equal(data.suite,'wc2');
  assert.equal(lab.run(all,data.decisions).filter(r=>r.before).length,16);
  await assert.rejects(collect('mock',async()=>({ok:false,status:404})),/404/);
  console.log('PASS: outcomes, control combinations, validation and simulated model transport');
}
checkCollector().catch(err=>{console.error(err);process.exitCode=1;});
