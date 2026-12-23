import {saveProduct,removeProduct,compare,providerStatus,price} from './core.js';
import {extractProduct} from './extractor.js';
import {load,store} from './storage.js';
const $=id=>document.getElementById(id); let items=[],source='manual',busy=false;
const fields=['title','url','price','currency'];
const say=s=>$('status').textContent=s;
function reset(){$('form').reset();source='manual';}
function render(){
  $('items').replaceChildren();
  for(const p of compare(items)){
    const article=document.createElement('article');
    const title=document.createElement('strong');title.textContent=p.title;article.append(title);
    const link=document.createElement('a');link.textContent=p.platform;link.href=p.url;link.target='_blank';link.rel='noopener noreferrer';article.append(link);
    const amount=document.createElement('p');amount.textContent=`${p.currency} ${p.price.toFixed(2)} · ${p.source==='manual'?'手动记录':'页面快照'}`;article.append(amount);
    const time=document.createElement('small');time.textContent='记录时间：'+p.observedAt;article.append(time);
    const history=document.createElement('details');const summary=document.createElement('summary');summary.textContent=`历史价格（${p.history.length}条）`;history.append(summary);
    for(const h of p.history){const row=document.createElement('p');row.textContent=`${h.at}　${h.currency} ${h.price}`;history.append(row);}article.append(history);
    const edit=document.createElement('button');edit.textContent='编辑';edit.onclick=()=>{fields.forEach(k=>$(k).value=p[k]);source='manual';};article.append(edit);
    const del=document.createElement('button');del.textContent='删除此商品';del.onclick=async()=>{if(!confirm('删除此商品及其本地价格历史？'))return;items=removeProduct(items,p.id);await store(items);render();};article.append(del);
    $('items').append(article);
  }
}
$('capture').onclick=async()=>{
  if(busy)return;busy=true;$('capture').disabled=true;say('正在等待商品信息（最多 6 秒）…');
  try{
    const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
    if(!tab?.id)throw Error('no tab');
    const results=await chrome.scripting.executeScript({target:{tabId:tab.id},func:extractProduct,args:[{waitMs:6000}]});
    const p=results[0].result;fields.forEach(k=>$(k).value=p[k]||'');source='page';
    say(`${p.evidence||'未识别准确价格，请手动填写'}\n${p.warning}${!p.currency?'\n货币未识别，请手动确认（如 CNY）。':''}`);
  }catch{say('无法读取此页：请在普通商品网页使用，或手动添加。');}
  finally{busy=false;$('capture').disabled=false;}
};
$('form').onsubmit=async e=>{e.preventDefault();if(busy)return;busy=true;try{
  const p=Object.fromEntries(fields.map(k=>[k,$(k).value]));items=saveProduct(items,{...p,source});await store(items);render();reset();say('已保存到本机。');
}catch(e){say(e.message);}finally{busy=false;}};
for(const id of fields)$(id).addEventListener('input',()=>source='manual');
$('reset').onclick=reset;
$('providers').textContent=Object.values(providerStatus).join('；');
load().then(x=>{items=x;render();}).catch(()=>say('本地数据读取失败，请检查扩展存储权限。'));
