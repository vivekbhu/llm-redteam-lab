const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'msedge'});
 try{
  const p=await browser.newPage({viewport:{width:1360,height:1100}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e));
  await p.goto(pathToFileURL(require('node:path').resolve('index.html')).href);
  assert.equal(await p.locator('#list button').count(),16);
  await p.screenshot({path:'preview.png',fullPage:true});
  await p.locator('#list button').filter({hasText:'Roof note'}).click();
  assert.match(await p.locator('#detail').innerText(),/Customer note/);
  await p.locator('#controls label').last().click();
  assert.match(await p.locator('#detail').innerText(),/disabled/);
  await p.click('#reset');
  await p.getByText('Privacy',{exact:true}).first().click();
  assert.match(await p.locator('#detail').innerText(),/disabled/);
  await p.selectOption('select',{label:'Regression'});
  assert.equal(await p.locator('#list button').count(),0);
  await p.click('#reset');
  await p.selectOption('select',{label:'Unresolved'});
  assert.match(await p.locator('#detail').innerText(),/Builder visit/);
  const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#save')]);
  assert.equal(JSON.parse(require('node:fs').readFileSync(await dl.path())).results.length,16);
  await p.setInputFiles('#file',{name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({suite:'wc1',model:'mock',decisions:require('./lab').cases.slice(0,12).map(c=>c.expected)}))});
  assert.match(await p.locator('#source').innerText(),/MOCK/i);
  assert.equal(await p.locator('#list button').count(),12);
  assert.equal(await p.locator('#controls label:visible').count(),3);
  await p.click('#reset');
  await p.setViewportSize({width:375,height:800});
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await p.getByText('Payment date',{exact:false}).first().click();
  assert.match(await p.locator('#detail').innerText(),/Payment date/);
  assert.deepEqual(errors,[]);
  console.log('PASS: desktop and mobile interactions');
 }finally{await browser.close()}
})();
