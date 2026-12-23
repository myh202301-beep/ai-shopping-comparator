// Self-contained for chrome.scripting.executeScript; never reads account data.
export async function extractProduct({waitMs=6000}={}) {
  function snapshot() {
  const meta=(key)=>document.querySelector(`meta[property="${key}"],meta[name="${key}"]`)?.content;
  const products=[];
  function walk(x){
    if(!x||typeof x!=='object')return;
    if(Array.isArray(x)){x.forEach(walk);return;}
    if([].concat(x['@type']||[]).includes('Product'))products.push(x);
    if(x['@graph'])walk(x['@graph']);
  }
  for(const script of document.querySelectorAll('script[type="application/ld+json"]')){
    try{walk(JSON.parse(script.textContent));}catch{}
  }
  const product=products[0]; const offers=[].concat(product?.offers||[]);
  const offer=offers.find(o=>o?.price!==undefined);
  const title=product?.name||meta('og:title')||document.querySelector('h1')?.textContent?.trim()||document.title;
  let amount=offer?.price??meta('product:price:amount')??meta('og:price:amount');
  let currency=offer?.priceCurrency||meta('product:price:currency')||'';
  let evidence=offer?'JSON-LD Product Offer':amount?'商品价格 meta':'';
  if(amount===undefined||amount===null){
    const visible=document.querySelector('[itemprop="price"],.product-price,[data-testid="price"]');
    amount=visible?.getAttribute('content')||visible?.textContent?.trim()||'';
    if(amount)evidence='页面价格元素（需核对规格和促销条件）';
  }
  return {title:String(title||''),price:String(amount??''),currency:String(currency),url:location.href,platform:location.hostname,evidence,
    warning:products.length>1?'发现多个商品，请核对所选规格':'页面提取仅为当前快照，请核对规格、会员价与运费'};
  }
  const deadline=Date.now()+Math.min(Math.max(waitMs,0),10000);
  let result=snapshot();
  while(!result.price && Date.now()<deadline){
    await new Promise(resolve=>setTimeout(resolve,150));result=snapshot();
  }
  return {...result,waitExpired:!result.price && waitMs>0};
}
