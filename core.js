export function price(value) {
  if (typeof value==='number') return Number.isFinite(value)&&value>=0?value:null;
  const text=String(value??'').trim().replace(/[,，\s]/g,'').replace(/^[¥￥$€£]/,'');
  return /^\d+(\.\d{1,2})?$/.test(text)?Number(text):null;
}
export function url(value) {
  const u=new URL(value); if(!['http:','https:'].includes(u.protocol)||u.username||u.password)throw Error('只支持无认证信息的 HTTP(S) 链接');
  u.hash=''; return u.href;
}
export function saveProduct(items,input,now=new Date().toISOString()) {
  const link=url(input.url), title=String(input.title||'').trim().slice(0,200);
  const amount=price(input.price); if(!title||amount===null)throw Error('请填写标题和准确的单个价格（不接受价格区间）');
  const currency=String(input.currency||'CNY').toUpperCase(); if(!/^[A-Z]{3}$/.test(currency))throw Error('货币须为三位代码');
  const old=items.find(p=>p.url===link); const entry={id:old?.id||crypto.randomUUID(),title,url:link,price:amount,currency,platform:new URL(link).hostname,
    source:input.source==='page'?'page':'manual',observedAt:now,history:[...(old?.history||[]),{price:amount,currency,at:now,source:input.source==='page'?'page':'manual'}].slice(-100)};
  return [...items.filter(p=>p.url!==link),entry];
}
export function compare(items){return [...items].sort((a,b)=>a.currency.localeCompare(b.currency)||a.price-b.price);}
export function removeProduct(items,id){return items.filter(p=>p.id!==id);}
export const providerStatus={coupons:'未接入优惠券数据源',reviews:'未接入评论摘要数据源',authenticity:'未接入真实性数据源；页面信息不能证明商品真伪'};
