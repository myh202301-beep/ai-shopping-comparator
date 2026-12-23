// Explicit unavailable results. Future adapters must provide source/time/terms.
export async function enrich(product,providers={}) {
  const result={};
  for(const name of ['coupons','reviews','authenticity'])result[name]=providers[name]
    ?await providers[name](product):{status:'unavailable',data:null,source:null,observedAt:null};
  return result;
}
