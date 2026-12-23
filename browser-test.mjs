// Real isolated Edge test, no packages and no modifications to user browser profile.
import {spawn} from 'node:child_process';import fs from 'node:fs/promises';import path from 'node:path';import http from 'node:http';
const root=process.cwd(),profile=path.join(root,'work','edge-'+Date.now());await fs.mkdir(profile,{recursive:true});
const edge='C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const child=spawn(edge,['--headless=new','--no-first-run','--no-default-browser-check','--disable-background-networking','--disable-component-update','--remote-debugging-port=0',`--user-data-dir=${profile}`,`--disable-extensions-except=${root}`,`--load-extension=${root}`,'about:blank'],{windowsHide:true,stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let browser;
class CDP{
 constructor(ws){this.ws=ws;this.id=0;this.wait=new Map();ws.addEventListener('message',e=>{const x=JSON.parse(e.data);if(x.id){const c=this.wait.get(x.id);this.wait.delete(x.id);x.error?c?.reject(Error(x.error.message)):c?.resolve(x.result);}});}
 static async open(url){const ws=new WebSocket(url);await new Promise((res,rej)=>{ws.addEventListener('open',res,{once:true});ws.addEventListener('error',rej,{once:true});});return new CDP(ws);}
 call(method,params={}){const id=++this.id;return new Promise((resolve,reject)=>{this.wait.set(id,{resolve,reject});this.ws.send(JSON.stringify({id,method,params}));setTimeout(()=>{if(this.wait.has(id)){this.wait.delete(id);reject(Error('CDP timeout: '+method));}},15000).unref();});}
 async evaluate(expression){const r=await this.call('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value;}
}
const server=http.createServer(async(req,res)=>{res.setHeader('Content-Type','text/html; charset=utf-8');res.end(req.url.includes('dynamic')?`<!doctype html><meta charset="utf-8"><h1>动态测试商品</h1><script>setTimeout(()=>{const s=document.createElement('script');s.type='application/ld+json';s.textContent=JSON.stringify({'@type':'Product',name:'动态演示商品',offers:{price:88,priceCurrency:'CNY'}});document.head.append(s)},1500)</script>`:await fs.readFile(path.join(root,'demo-product.html')));});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
try{
 let port,wsPath;for(let i=0;i<100;i++){try{[port,wsPath]=(await fs.readFile(path.join(profile,'DevToolsActivePort'),'utf8')).trim().split('\n');break;}catch{await sleep(100);}}
 if(!port)throw Error('Edge debugging port not ready');browser=await CDP.open(`ws://127.0.0.1:${port}${wsPath}`);
 let targets=[];for(let i=0;i<60;i++){targets=(await browser.call('Target.getTargets')).targetInfos;if(targets.some(t=>t.url.endsWith('/background.js')))break;await sleep(100);}
 let worker;
 for(const target of targets.filter(t=>t.url.endsWith('/background.js'))){
   const list=await (await fetch(`http://127.0.0.1:${port}/json`)).json();const entry=list.find(t=>t.id===target.targetId);
   if(!entry?.webSocketDebuggerUrl)continue;
   const inspect=await CDP.open(entry.webSocketDebuggerUrl);
 let name;try{await inspect.call('Runtime.enable');await sleep(300);name=await inspect.evaluate('globalThis.chrome?.runtime?.getManifest?.().name');console.log('Extension candidate:',target.url,name);}catch(e){console.log('Worker context:',e.message);}finally{inspect.ws.close();}
   if(name==='本地购物比价助手'){worker=target;break;}
 }
 if(!worker)throw Error('Edge did not load unpacked extension in isolated headless profile');
 const origin=worker.url.replace(/\/background\.js$/,'');
 async function page(url){const {targetId}=await browser.call('Target.createTarget',{url});for(let i=0;i<50;i++){const ts=await (await fetch(`http://127.0.0.1:${port}/json`)).json();const t=ts.find(t=>t.id===targetId);if(t?.webSocketDebuggerUrl){const c=await CDP.open(t.webSocketDebuggerUrl);await sleep(500);return c;}await sleep(100);}throw Error('page unavailable');}
 const demo=await page(`http://127.0.0.1:${server.address().port}/demo-product.html`);
 const extractor=(await fs.readFile(path.join(root,'extractor.js'),'utf8')).replace('export async function','async function');
 const result=await demo.evaluate(`(()=>{${extractor};return extractProduct()})()`);
 if(result.price!=='199.00'||result.currency!=='CNY')throw Error('real DOM extraction mismatch');
 const dynamic=await page(`http://127.0.0.1:${server.address().port}/?dynamic`);
 const delayed=await dynamic.evaluate(`(async()=>{${extractor};return await extractProduct()})()`);
 if(delayed.price!=='88')throw Error('dynamic price wait failed');
 const popup=await page(origin+'/popup.html');
 const save=async amount=>popup.evaluate(`(async()=>{document.getElementById('title').value='浏览器实测（测试数据）';document.getElementById('url').value='https://example.test/product';document.getElementById('price').value='${amount}';document.getElementById('currency').value='CNY';document.getElementById('form').requestSubmit();await new Promise(r=>setTimeout(r,200));return document.getElementById('items').textContent;})()`);
 if(!(await save('199')).includes('199.00'))throw Error('popup save failed');
 await save('189');const data=await popup.evaluate('(async()=>{return (await chrome.storage.local.get("shopping_v1")).shopping_v1})()');
 if(data.length!==1||data[0].history.length!==2||data[0].price!==189)throw Error('real browser history mismatch');
 await popup.evaluate(`(async()=>{document.getElementById('title').value='第二商品';document.getElementById('url').value='https://example.test/second';document.getElementById('price').value='99';document.getElementById('currency').value='CNY';document.getElementById('form').requestSubmit();await new Promise(r=>setTimeout(r,200));})()`);
 if(!(await popup.evaluate('document.querySelector("#items article strong").textContent')).includes('第二商品'))throw Error('price comparison ordering failed');
 await popup.evaluate('window.confirm=()=>true;document.querySelectorAll("#items button")[1].click()');await sleep(200);
 await popup.evaluate('document.querySelector("#items button").click()');
 if(await popup.evaluate('document.getElementById("price").value')!=='189')throw Error('edit failed');
 await popup.evaluate('window.confirm=()=>true;document.querySelectorAll("#items button")[1].click()');await sleep(200);
 if((await popup.evaluate('(async()=>{return (await chrome.storage.local.get("shopping_v1")).shopping_v1.length})()'))!==0)throw Error('delete failed');
 await fs.writeFile('browser-test-result.json',JSON.stringify({passed:true,browser:'Edge isolated headless',real_dom_extraction:result,dynamic_wait:delayed.price==='88',multiple_product_compare:true,extension_popup_crud:true,history:true,limitations:'通过 CDP 执行真实提取函数；未模拟工具栏点击授予 activeTab，真实电商兼容性未验证。'},null,2));
 console.log('Real Edge extension load, DOM extraction, popup CRUD, price history: PASS');
}catch(e){await fs.writeFile('browser-test-result.json',JSON.stringify({passed:false,error:e.message},null,2));console.error(e.message);process.exitCode=1;}
finally{if(browser){try{await browser.call('Browser.close');}catch{}browser.ws.close();}else child.kill();server.close();setTimeout(()=>process.exit(process.exitCode||0),100).unref();}
