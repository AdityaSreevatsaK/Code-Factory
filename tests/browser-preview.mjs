/**
 * Node 22 + installed Chromium. Offline integration checks, no dependencies.
 * CHROME_BIN=/path/to/chrome node tests/browser-preview.mjs [evidence-dir]
 */
import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {createServer} from "node:http";
import {mkdtemp,readFile,writeFile,mkdir,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {dirname,join,resolve} from "node:path";
import {fileURLToPath} from "node:url";
import {setTimeout as sleep} from "node:timers/promises";

const root=resolve(dirname(fileURLToPath(import.meta.url)),"..");
const evidence=resolve(process.argv[2]??join(root,"output/browser-evidence"));
const temp=await mkdtemp(join(tmpdir(),"code-factory-chrome-"));
const allowed=new Set(["/preview.html","/calendar-factory.mjs","/factory-finish.mjs",
 "/data/live-public-activity.json","/fixtures/demo-activity.json","/fixtures/adityasreevatsak-public-activity.json",
 "/exports/live-isometric-dark-still.svg","/exports/account-isometric-dark-still.svg","/exports/isometric-dark-still.svg"]);
const mime={html:"text/html; charset=utf-8",mjs:"text/javascript; charset=utf-8",json:"application/json",svg:"image/svg+xml"};
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,"http://127.0.0.1").pathname;
 if(!allowed.has(path)){res.writeHead(404).end();return;}
 try{
  const content=await readFile(join(root,path.slice(1)));
  res.writeHead(200,{"Content-Type":mime[path.split(".").at(-1)],"Cache-Control":"no-store",
    "Content-Security-Policy":"default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' blob:; connect-src 'self' blob:; font-src 'self'"});
  res.end(content);
 }catch{res.writeHead(500).end();}
});
let chrome,ws,chromeError;
const pending=new Map(),exceptions=[];
let sequence=0;
async function until(fn,label,ms=15000){
 const end=Date.now()+ms;
 while(Date.now()<end){const value=await fn();if(value)return value;await sleep(100);}
 throw Error("Timed out: "+label);
}
function send(method,params={}){
 return new Promise((ok,bad)=>{
  const id=++sequence;
  const timeout=setTimeout(()=>{pending.delete(id);bad(Error("CDP timeout: "+method));},15000);
  pending.set(id,{ok,bad,timeout});
  ws.send(JSON.stringify({id,method,params}));
 });
}
async function evaluate(expression){
 const response=await send("Runtime.evaluate",{expression,awaitPromise:true,returnByValue:true});
 if(response.exceptionDetails)throw Error("Browser evaluation failed: "+(response.exceptionDetails.exception?.description??response.exceptionDetails.text));
 return response.result.value;
}
async function select(id,value){
 await evaluate("(()=>{const e=document.getElementById("+JSON.stringify(id)+");e.value="+JSON.stringify(value)+";e.dispatchEvent(new Event('change',{bubbles:true}));})()");
}
async function screenshot(name){
 const result=await send("Page.captureScreenshot",{format:"png",captureBeyondViewport:false});
 const png=Buffer.from(result.data,"base64");assert.ok(png.length>1000,"empty screenshot");
 await writeFile(join(evidence,name+".png"),png);
}
async function verifyLabelSpacing(){
 const result=await evaluate("(()=>{const labels=[...document.querySelectorAll('#scene .machine-label,#scene .lane-label')];return {count:labels.length,wide:labels.filter(t=>t.getBBox().width>(t.classList.contains('lane-label')?147:73)).length,overlaps:labels.some((a,i)=>labels.slice(i+1).some(b=>{const x=a.getBBox(),y=b.getBBox();return x.x<y.x+y.width&&y.x<x.x+x.width&&x.y<y.y+y.height&&y.y<x.y+x.height}))};})()");
 assert.ok(result.count>0,"Expected visible machine labels");
 assert.equal(result.wide,0,"Machine label exceeds its allocated slot");
 assert.equal(result.overlaps,false,"Adjacent machine labels overlap");
}
async function screenshotArtwork(name){
 await evaluate("document.querySelector('figure').scrollIntoView({block:'start'});document.querySelector('figure').scrollLeft=0");
 await screenshot(name);
}
async function viewport(width,height,mobile=false){
 await send("Emulation.setDeviceMetricsOverride",{width,height,deviceScaleFactor:1,mobile,screenWidth:width,screenHeight:height});
 await send("Emulation.setTouchEmulationEnabled",{enabled:mobile});
}
async function geometry(){
 return evaluate("({viewport:document.documentElement.clientWidth,page:document.documentElement.scrollWidth,figureWidth:document.querySelector('figure').clientWidth,figureScroll:document.querySelector('figure').scrollWidth,svgWidth:document.querySelector('#scene svg').getBoundingClientRect().width})");
}
try{
 await mkdir(evidence,{recursive:true});
 await new Promise((ok,bad)=>{server.once("error",bad);server.listen(0,"127.0.0.1",ok);});
 const origin="http://127.0.0.1:"+server.address().port;
 chrome=spawn(process.env.CHROME_BIN||"google-chrome",[
  "--headless=new","--no-sandbox","--disable-dev-shm-usage","--disable-background-networking",
  "--disable-component-update","--disable-default-apps","--no-first-run","--no-default-browser-check",
  "--remote-debugging-address=127.0.0.1","--remote-debugging-port=0","--user-data-dir="+temp,"about:blank"
 ],{stdio:"ignore"});
 chrome.once("error",error=>{chromeError=error;});
 const port=await until(async()=>{
  if(chromeError)throw chromeError;
  if(chrome.exitCode!==null)throw Error("Chromium exited: "+chrome.exitCode);
  try{return (await readFile(join(temp,"DevToolsActivePort"),"utf8")).split("\n")[0];}catch{return null;}
 },"Chromium startup");
 const tabs=await (await fetch("http://127.0.0.1:"+port+"/json/list")).json();
 const tab=tabs.find(t=>t.type==="page");assert.ok(tab?.webSocketDebuggerUrl,"No Chromium page target");
 ws=new WebSocket(tab.webSocketDebuggerUrl);
 await new Promise((ok,bad)=>{ws.addEventListener("open",ok,{once:true});ws.addEventListener("error",bad,{once:true});});
 ws.addEventListener("message",event=>{
  const message=JSON.parse(event.data);
  if(message.method==="Runtime.exceptionThrown")exceptions.push(message.params.exceptionDetails.text);
  const callback=pending.get(message.id);if(!callback)return;
  clearTimeout(callback.timeout);pending.delete(message.id);
  if(message.error)callback.bad(Error(message.error.message));else callback.ok(message.result??{});
 });
 await send("Page.enable");await send("Runtime.enable");await send("Accessibility.enable");
 await viewport(1280,1000);
 await send("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-motion",value:"reduce"}]});
 await send("Page.navigate",{url:origin+"/preview.html"});
 await until(()=>evaluate("document.querySelector('#scene svg')?.getAttribute('role')==='group' && document.getElementById('week').options.length===53 && !document.getElementById('downloadSvg').disabled"),"live preview");
 assert.equal(await evaluate("document.querySelectorAll('#events > li').length"),7);
 assert.equal(await evaluate("document.querySelectorAll('#scene [data-week-index]').length"),53);
 assert.equal(await evaluate("document.getElementById('motion').value"),"still");
 let g=await geometry();assert.ok(g.page<=g.viewport+1,"desktop page overflow");
 await verifyLabelSpacing();
 await screenshot("desktop-live-isometric-dark");
 await select("layout","pixel");await verifyLabelSpacing();await select("layout","isometric");
 const ax=await send("Accessibility.getFullAXTree");
 assert.ok(ax.nodes.some(n=>!n.ignored&&n.role?.value==="button"&&n.name?.value?.startsWith("Week beginning ")),"Calendar week buttons must be exposed");
 assert.ok(ax.nodes.some(n=>!n.ignored&&n.name?.value==="Choose week to magnify"),"Week select must be named");
 await evaluate("document.querySelector('#scene [tabindex=\"0\"]').focus()");
 const original=Number(await evaluate("document.getElementById('week').value"));
 await send("Input.dispatchKeyEvent",{type:"keyDown",key:"ArrowLeft",code:"ArrowLeft",windowsVirtualKeyCode:37,nativeVirtualKeyCode:37});
 await send("Input.dispatchKeyEvent",{type:"keyUp",key:"ArrowLeft",code:"ArrowLeft",windowsVirtualKeyCode:37,nativeVirtualKeyCode:37});
 assert.equal(Number(await evaluate("document.getElementById('week').value")),Math.max(0,original-1));
 assert.equal(await evaluate("document.activeElement.getAttribute('data-week-index')"),String(Math.max(0,original-1)));
 // Stable historical fixture has more than four groups on several days.
 await select("dataset","historical");
 await until(()=>evaluate("document.getElementById('noteSource').textContent==='HISTORICAL PUBLIC SNAPSHOT' && !document.getElementById('week').disabled"),"historical snapshot");
 await select("week","51");
 const ledger=await evaluate("(async()=>{const {selectedModel,dayMachines,TYPES}=await import('./calendar-factory.mjs');const data=await (await fetch('./fixtures/adityasreevatsak-public-activity.json')).json();const model=selectedModel(data,51);const cards=[...document.querySelectorAll('#events > li')];return {expected:model.week.days.map(d=>dayMachines(d).map(g=>g.repo+': '+TYPES[g.kind].verb+' ×'+g.count+' ('+g.records+' record'+(g.records===1?'':'s')+')')),actual:cards.map(card=>[...card.querySelectorAll('.stage-list > li')].map(x=>x.textContent)),overflow:cards.filter(card=>card.querySelector('details.stage-overflow')).length};})()");
 assert.deepEqual(ledger.actual,ledger.expected,"Every source-backed machine group must be represented");
 assert.ok(ledger.overflow>0,"Stable historical week must exercise overflow");
 const disclosure=await evaluate("(()=>{const s=document.querySelector('#events details.stage-overflow summary');s.focus();return {name:s.textContent,hidden:s.parentElement.querySelector('.stage-list > li').textContent,open:s.parentElement.open};})()");
 assert.equal(disclosure.open,false);
 await send("Input.dispatchKeyEvent",{type:"keyDown",key:" ",code:"Space",windowsVirtualKeyCode:32,nativeVirtualKeyCode:32});
 await send("Input.dispatchKeyEvent",{type:"keyUp",key:" ",code:"Space",windowsVirtualKeyCode:32,nativeVirtualKeyCode:32});
 await until(()=>evaluate("document.querySelector('#events details.stage-overflow').open"),"keyboard disclosure");
 const ledgerAX=await send("Accessibility.getFullAXTree");
 assert.ok(ledgerAX.nodes.some(n=>!n.ignored&&n.name?.value===disclosure.name),"Disclosure must have an accessible name");
 assert.ok(ledgerAX.nodes.some(n=>!n.ignored&&n.name?.value===disclosure.hidden),"Expanded group must be exposed");
 // Native summary activation on Enter needs the printable keydown text in CDP.
 await evaluate("document.querySelector('#events details.stage-overflow summary').focus()");
 assert.equal(await evaluate("document.activeElement===document.querySelector('#events details.stage-overflow summary')"),true);
 await send("Input.dispatchKeyEvent",{type:"keyDown",key:"Enter",code:"Enter",windowsVirtualKeyCode:13,nativeVirtualKeyCode:13,text:"\r",unmodifiedText:"\r"});
 await send("Input.dispatchKeyEvent",{type:"keyUp",key:"Enter",code:"Enter",windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});
 await until(()=>evaluate("!document.querySelector('#events details.stage-overflow').open"),"keyboard collapse");
 await select("dataset","demo");
 await until(()=>evaluate("document.getElementById('noteSource').textContent==='SYNTHETIC DEMO' && !document.getElementById('week').disabled"),"demo");
 await select("layout","pixel");await select("theme","light");
 assert.equal(await evaluate("document.documentElement.dataset.theme"),"light");
 await screenshot("desktop-demo-pixel-light");
 await evaluate("document.getElementById('replay').click()");
 assert.equal(await evaluate("document.getElementById('motion').value"),"animated");
 assert.ok(await evaluate("(()=>{const parts=[...document.querySelectorAll('#scene .machine-part,#scene .belt-dashes')];return parts.length>0&&parts.every(e=>getComputedStyle(e).animationName==='none');})()"),"Reduced motion must suppress decorative animation");
 await select("motion","still");
 const download=await evaluate("(async()=>{let url,name;const orig=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){url=this.href;name=this.download};try{document.getElementById('downloadSvg').click();if(!url)throw Error('missing download');const res=await fetch(url);return {name,text:await res.text()};}finally{HTMLAnchorElement.prototype.click=orig}})()");
 assert.match(download.name,/^code-factory-demo-pixel-light-week-\d+\.svg$/);
 assert.match(download.text,/<svg/);assert.doesNotMatch(download.text,/<(?:script|foreignObject|animateMotion)\b/);assert.match(download.text,/role="img"/);
 const doc=await send("DOM.getDocument");const input=await send("DOM.querySelector",{nodeId:doc.root.nodeId,selector:"#fileInput"});
 await send("DOM.setFileInputFiles",{nodeId:input.nodeId,files:[join(root,"data/live-public-activity.json")]});
 await until(()=>evaluate("document.getElementById('noteSource').textContent==='LOCAL PUBLIC SNAPSHOT' && !document.getElementById('week').disabled"),"local snapshot");
 await select("dataset","demo");await until(()=>evaluate("document.getElementById('noteSource').textContent==='SYNTHETIC DEMO' && !document.getElementById('week').disabled"),"demo restored");
 for(const width of [390,320]){
  await viewport(width,844,true);await select("zoom","fit");g=await geometry();
  assert.ok(g.page<=g.viewport+1,"mobile fit page overflow: "+JSON.stringify(g));assert.ok(g.svgWidth<=g.figureWidth+1,"fit SVG exceeds figure");
  await evaluate("window.scrollTo(0,0)");
  await screenshot("mobile-"+width+"-controls");
  await screenshotArtwork("mobile-"+width+"-fit");
  await select("zoom","detail");g=await geometry();
  assert.ok(g.page<=g.viewport+1,"detail zoom must not overflow the whole page");
  assert.ok(g.figureScroll>g.figureWidth&&g.svgWidth>=1199,"detail zoom must scroll within the figure");
  await screenshotArtwork("mobile-"+width+"-detail");
 }
 assert.deepEqual(exceptions,[],"Unexpected browser script exceptions");
 console.log("Chromium checks passed: live/demo, AX tree, keyboard, themes, reduced motion, still download, local file, 390/320px fit/detail.");
}finally{
 if(ws){ws.close();for(const callback of pending.values())clearTimeout(callback.timeout);}
 if(chrome&&chrome.exitCode===null){chrome.kill();await Promise.race([new Promise(ok=>chrome.once("exit",ok)),sleep(2000)]);}
 await new Promise(ok=>server.close(ok));
 await rm(temp,{recursive:true,force:true,maxRetries:3,retryDelay:100});
}
