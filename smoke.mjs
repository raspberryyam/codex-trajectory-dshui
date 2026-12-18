import {spawn} from 'node:child_process';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {setTimeout as sleep} from 'node:timers/promises';
import assert from 'node:assert/strict';
const chrome=spawn(process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+mkdtempSync(tmpdir()+'/studio-')],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let id=0,buffer='',sessionId;
const contexts=[];
const pending=new Map();
chrome.stdio[4].setEncoding('utf8').on('data',chunk=>{
 const parts=(buffer+chunk).split('\0');
 buffer=parts.pop();
 for(const part of parts){
  const msg=JSON.parse(part);
  if(msg.method==='Runtime.executionContextCreated')contexts.push(msg.params.context);
  pending.get(msg.id)?.(msg);
  pending.delete(msg.id);
 }
});
function call(method,params={}){
 return new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(Error(method)),10000);
  pending.set(++id,msg=>{clearTimeout(timer);msg.error?reject(Error(msg.error.message)):resolve(msg.result)});
  chrome.stdio[3].write(JSON.stringify({id,method,params,sessionId})+'\0');
 });
}
try{
 const {targetId}=await call('Target.createTarget',{url:'about:blank'});
 ({sessionId}=await call('Target.attachToTarget',{targetId,flatten:true}));
 await call('Emulation.setDeviceMetricsOverride',{width:1150,height:730,deviceScaleFactor:1,mobile:false});
 await call('Page.navigate',{url:new URL('Demo.html',import.meta.url).href});
 await sleep(1600);
 async function shot(){
  writeFileSync(tmpdir()+'/studio-view.png',Buffer.from((await call('Page.captureScreenshot')).data,'base64'));
 }
 const targets=(await call('Target.getTargets')).targetInfos;
 const frame=targets.find(t=>t.type==='iframe');
 if(frame)({sessionId}=await call('Target.attachToTarget',{targetId:frame.targetId,flatten:true}));
 await call('Runtime.enable');
 const context=contexts.find(c=>c.auxData?.isDefault&&(frame||c.origin==='://'||c.origin==='null'))||contexts.at(-1);
 async function run(expression){
  const res=await call('Runtime.evaluate',{contextId:context.id,expression,returnByValue:true});
  if(res.exceptionDetails)throw Error(res.exceptionDetails.exception?.description||expression);
  return res.result.value;
 }
 const click=s=>run('document.querySelector('+JSON.stringify(s)+').click()');
 const read=s=>run('document.querySelector('+JSON.stringify(s)+').textContent');
 assert.equal(await run('document.querySelectorAll(".ev").length'),9);
 await click('#failuresOnly');
 assert.equal(await run('document.querySelectorAll(".ev").length'),1);
 await click('#failuresOnly');
 await click('[data-row="3"]');
 await run('document.querySelector(".ev[aria-pressed=true]").dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowDown",bubbles:true}))');
 assert.equal(await run('document.querySelector(".ev[aria-pressed=true]").dataset.row'),'4');
 await click('[data-row="3"]');
 assert.doesNotMatch(await read('#inspect'),/uv run pytest/);
 await click('[data-row="1"]');
 await click('[data-tab="6"]');
 assert.doesNotMatch(await read('#inspect article'),/pytest/);
 await click('#loadFull');
 await click('#confirmFull');
 await sleep(500);
 await click('[data-row="1"]');
 await click('[data-tab="5"]');
 assert.equal(await read('.message-preview code'),'pytest');
 assert.equal(await run('document.querySelectorAll(".message-preview img").length'),0);
 await click('[data-tab="6"]');
 assert.match(await read('#inspect pre'),/<img src=x/);
 await click('[data-tab="7"]');
 assert.match(await read('#inspect article'),/Recorded input/);
 await click('[data-tab="0"]');
 await sleep(200);
 const messageSession=sessionId;
 if(frame)({sessionId}=await call('Target.attachToTarget',{targetId,flatten:true}));
 writeFileSync(tmpdir()+'/studio-message.png',Buffer.from((await call('Page.captureScreenshot')).data,'base64'));
 sessionId=messageSession;
 await click('[data-row="3"]');
 await click('[data-tab="1"]');
 assert.match(await read('#inspect article'),/uv run pytest/);
 await click('[data-tab="2"]');
 assert.match(await read('#inspect article'),/29 passed/);
 await click('#switchView');await click('#switchView');
 await click('[data-tab="0"]');
 await click('#events .ev[data-row="3"]');
 const viewerSession=sessionId;
 if(frame)({sessionId}=await call('Target.attachToTarget',{targetId,flatten:true}));
 await sleep(200);
 await shot();
 console.log(tmpdir()+'/studio-view.png');
 const hostSession=sessionId;
 for(const width of [390,320,760]){
  sessionId=hostSession;
  await call('Emulation.setDeviceMetricsOverride',{width,height:780,deviceScaleFactor:1,mobile:false});
  await sleep(150);
  sessionId=viewerSession;
  assert.equal(await run('innerWidth'),width);
  assert.equal(await run('document.querySelector(".ev").offsetHeight'),30);
  assert.equal(await run('getComputedStyle(document.querySelector(".ev")).fontSize'),'12px');
  assert.equal(await run('getComputedStyle(document.querySelector("#inspect article")).fontSize'),'13px');
  assert.ok(await run('document.querySelector("#inspect nav").scrollWidth <= document.querySelector("#inspect nav").clientWidth'));
  assert.ok(await run('document.querySelector("#search").offsetWidth')>=90);
  assert.equal(await run('document.querySelector(".studio").scrollWidth'),width);
  const dimension=width<=680?'offsetHeight':'offsetWidth';
  const size=()=>run('document.querySelector("#events").'+dimension);
  const before=await size();
  await run('document.querySelector("#grip").dispatchEvent(new KeyboardEvent("keydown",{key:innerWidth<=680?"ArrowDown":"ArrowRight"}))');
  assert.ok(await size()>before);
  if(width===390){
   sessionId=hostSession;
   writeFileSync(tmpdir()+'/studio-panel.png',Buffer.from((await call('Page.captureScreenshot')).data,'base64'));
   sessionId=viewerSession;
  }
  await click('#inspect header button');
  assert.equal(await run('document.querySelector("#grip").offsetWidth'),0);
  await click('[data-row="3"]');
 }
 console.log('Responsive checks passed');
}finally{chrome.kill()}
