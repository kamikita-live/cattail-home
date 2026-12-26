// 显式确认后按采购需求分组。沿用登录接口，重试时从云端现状继续，不覆盖其他型号或报价。
const mapping={
 床:['卧室','软装','张'],床头柜:['卧室','软装','个'],床垫:['卧室','软装','张'],沙发:['客厅','软装','组'],
 冰箱:['厨房','电器','台','水电前'],洗碗机:['厨房','电器','台','水电前'],油烟机:['厨房','电器','台','水电前'],
 水槽:['厨房','主材','套','水电前'],马桶:['卫生间','主材','个','水电前'],浴室柜:['卫生间','主材','套','水电前'],
 淋浴房:['卫生间','主材','套','瓦工前'],洗衣机:['阳台','电器','台','水电前']
};
const fields=['w','d','h'];
const dims=values=>Object.fromEntries(fields.map((k,i)=>[k,values[i]||null]));
const yuan=c=>'¥'+Number((c/100).toFixed(2));
function buildNeed(item){
 const {name,lo,hi,ds,p,kind}=item;
 const key=p?.kind||kind||name;
 const [room,category,unit,stage='入住前']=Object.hasOwn(mapping,key)?mapping[key]:['全屋','软装','件'];
 const ceiling=Number.isFinite(hi)?hi:null;
 const description=ceiling===null?(lo?yuan(lo)+' 起':'不限'):lo?yuan(lo)+' 至 '+yuan(hi):yuan(hi)+' 以内';
 return {name,room,category,unit,stage,qty:1,status:'待购',...dims(ds),plan:ceiling,target:null,note:'选购预算 · '+description};
}
function buildModel(p){
 const bed=p.kind==='床';
 const pair=p.title.split(' ');
 const brand=pair.length>1?pair.shift():'未标品牌';
 const model=pair.join(' ');
 const spec=bed?'适配床垫 '+p.size[0]+' × '+p.size[1]+' mm · '+p.feature:p.feature;
 return {brand,model,spec,...dims(bed?[]:p.size),installation:'待核实',quality:'待核实',grade:'待核实',ccc:'待核实',
  note:(bed?'床架外径待核对。':'')+p.note+' 京东指南参考价 '+yuan(p.price)+(p.date?'（'+p.date+'）':'')+'，到手价待核实。'};
}
export function groupDrafts(rows){
 const groups=new Map();
 for(const row of rows){
  const need=buildNeed(row);
  const key=JSON.stringify(need);
  if(!groups.has(key))groups.set(key,{need,items:[]});
  const group=groups.get(key);
  if(row.p&&!group.items.some(p=>p.sku===row.p.sku))group.items.push(row.p);
 }
 return [...groups.values()];
}
const norm=s=>s.normalize('NFKC').replace(/[\s·-]/gu,'').toLowerCase();
export async function saveDrafts(rows,api,progress=()=>{}){
 const groups=groupDrafts(rows),state=await api('state'),ids=[];
 if(!groups.length)throw Error('请先选择商品或记录需求。');
 for(const {need,items} of groups){
  for(const p of [null,...items]){
   const model=p?buildModel(p):{};
   const value=norm([need.room,need.name,model.brand,model.model,model.spec].join(''));
   if(state.exclusions.some(x=>value.includes(norm(x))))throw Error(need.name+'在不买清单中，请从草稿移除。');
  }
 }
 const insert=async(type,body)=>{
  const r=await api(type,body);
  if(!Number.isSafeInteger(r.result)||r.result<=0)throw Error('保存结果待确认，请重试。');
  return r.result;
 };
 for(const {need,items} of groups){
  progress('保存中 · '+(ids.length+1)+' / '+groups.length);
  const prev=state.needs.find(n=>Object.keys(need).every(k=>n[k]===need[k]));
  const needId=prev?.id??await insert('need',need);
  ids.push(needId);
  for(const p of items){
   const body={...buildModel(p),needId};
   const match=state.products.find(v=>v.needId===needId&&v.brand===body.brand&&v.model===body.model);
   const productId=match?.id??await insert('product',body);
   const links=state.links.filter(v=>v.productId===productId);
   const url='https://item.jd.com/'+p.sku+'.html';
   if(links.some(v=>v.store==='京东'&&v.url===url))continue;
   if(links.some(v=>v.store==='京东'))throw Error('已有其他京东链接，请先在商品库核对。');
   await api('links',{...Object.fromEntries(links.map(v=>[v.store,v.url])),productId,京东:url});
  }
 }
 const updated=await api('state');
 for(const [j,{items}] of groups.entries()){
  if(!updated.needs.some(n=>n.id===ids[j]))throw Error('请重试以核对保存结果。');
  for(const p of items){
   if(!updated.products.some(model=>model.needId===ids[j]&&updated.links.some(link=>link.productId===model.id&&link.store==='京东'&&link.url==='https://item.jd.com/'+p.sku+'.html')))
     throw Error('型号关联尚未确认，请重试。');
  }
 }
 return {ids,updated};
}

