// Shared by the server, the recommendation engine and the UI. No affiliate redirects.
export const stores=['京东','淘宝','拼多多'];
const aliases=new Map([
  ['京东','京东'],['京东自营','京东'],['京东品牌旗舰店','京东'],
  ['淘宝','淘宝'],['天猫','淘宝'],['天猫官方旗舰店','淘宝'],
  ['拼多多','拼多多'],['拼多多百亿补贴','拼多多'],['拼多多官方旗舰店','拼多多']
]);
export const storeName=value=>aliases.get(value)??null;
export function productLink(value){
  if(!value || typeof value!=='string'||value.length>2048)return null;
  let url;
  try{url=new URL(value.trim())}catch{return null}
  if(url.protocol!=='https:' || url.port || url.username || url.password)return null;
  const host=url.hostname,path=url.pathname,number=v=>/^[1-9][0-9]{0,24}$/.test(v??'');
  const make=(store,href)=>({store,href});
  const j=host==='item.jd.com'?path.match(/^\/([0-9]+)\.html$/):
    ['item.m.jd.com','item.m.jd.com.cn'].includes(host)?path.match(/^\/product\/([0-9]+)\.html$/):null;
  if(j&&number(j[1]))return make('京东',url.origin+path);
  const itemId=url.searchParams.get('id');
  if(['item.taobao.com','detail.tmall.com','h5.m.taobao.com','detail.m.tmall.com','item.m.taobao.com'].includes(host)
    && /^\/(?:awp\/core\/)?(?:item|detail)\.htm[l]?$/.test(path)&&number(itemId)){
    const sku=url.searchParams.get('skuId');
    return make('淘宝',url.origin+path+'?id='+itemId+(number(sku)?'&skuId='+sku:''));
  }
  const goodsId=url.searchParams.get('goods_id');
  if(['mobile.yangkeduo.com','mobile.pinduoduo.com'].includes(host)&&/^\/goods[0-9]*\.html$/.test(path)&&number(goodsId)){
    const sku=url.searchParams.get('sku_id');
    return make('拼多多',url.origin+path+'?goods_id='+goodsId+(number(sku)?'&sku_id='+sku:''));
  }
  // Official mobile shares. Reject arbitrary redirects or external hosts.
  const short={'u.jd.com':'京东','3.cn':'京东','e.tb.cn':'淘宝','m.tb.cn':'淘宝','p.pinduoduo.com':'拼多多'};
  if(Object.hasOwn(short,host)&&/^\/[A-Za-z0-9_.-]{3,180}\/?$/.test(path)&&
    ![...url.searchParams.values()].some(v=>/(:|\/|\\|%)/.test(v))){
    return make(short[host],url.href);
  }
  return null;
}
export function domestic(q){
  const name=storeName(q.platform);
  return !!name && (!q.url?q.trust!=='已核实':productLink(q.url)?.store===name);
}
export function searchLink(store,query){
  const keyword=encodeURIComponent(query.trim().slice(0,220));
  return ({
    '京东':'https://search.jd.com/Search?enc=utf-8&keyword=',
    '淘宝':'https://s.taobao.com/search?q=',
    '拼多多':'https://mobile.yangkeduo.com/search_result.html?search_key='
  })[store]+keyword;
}
export function destinations(n,p,links=[]){
  if(n.status!=='待购')return [];
  const query=p?[p.brand,p.model,n.name].join(' '):n.name;
  return stores.map(store=>{
    const all=(p?.current||[]).filter(q=>storeName(q.platform)===store&&q.trust!=='不建议'&&domestic(q)&&q.url);
    const quote=all.includes(p?.best)?p.best:(all.find(q=>q.trust==='已核实')||all[0]);
    const saved=links.find(row=>row.productId===p?.id&&row.store===store);
    const link=productLink(quote?.url)||productLink(saved?.url);
    return {store,direct:link?.store===store,href:link?.store===store?link.href:searchLink(store,query)};
  });
}
