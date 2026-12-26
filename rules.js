import {domestic} from './shops.js';
export const stages=['水电前','瓦工前','瓦工后','油漆后','入住前'];
export const day=86400000;
const normalize=s=>s.normalize('NFKC').replace(/[\s·-]/gu,'').toLowerCase();
export function assess(n,p,quotes,now,exclusions=[]){
  const errors=[],pending=[],dims=[];
  const blocked=exclusions.find(x=>normalize(n.room+n.name+p.brand+p.model+p.spec).includes(normalize(x)));
  if(blocked||n.status==='不买')errors.push('已排除');
  for(const [k,label] of [['w','宽'],['d','深'],['h','高']]){
    if(n[k]==null)continue;
    if(p[k]==null)dims.push(label+'度待测');
    else if(p[k]>n[k])errors.push(label+'度超出 '+(p[k]-n[k])+' mm');
  }
  if(n.w==null&&n.d==null&&n.h==null&&p.installation!=='通过')dims.push('预留尺寸待确认');
  if(p.installation==='不通过')errors.push('安装条件不满足');
  if(p.installation==='待核实')dims.push('安装条件待核实');
  const fit=errors.length?'不适配':dims.length?'待核实':'适配';
  pending.push(...dims);
  if(p.ccc==='否')errors.push('未通过 3C 要求');
  if(p.ccc==='待核实')pending.push('3C 待核实');
  if(p.grade==='不合格'||p.quality==='不通过')errors.push('质量未过关');
  if(p.grade==='待核实'||p.quality==='待核实'||!p.warranty)pending.push('质保或质量待核实');
  const history=quotes.filter(q=>q.productId===p.id&&q.qty===n.qty&&domestic(q)).sort((a,b)=>b.observed-a.observed||b.id-a.id);
  const byShop=new Map();
  for(const q of history){
    const shop=JSON.stringify([q.platform,q.url]);
    if(!byShop.has(shop))byShop.set(shop,q);
  }
  const current=[...byShop.values()].sort((a,b)=>a.total-b.total);
  const fresh=q=>q.observed>=now-2*day;
  const valid=current.filter(q=>q.trust==='已核实'&&fresh(q));
  const best=valid[0]||current.find(q=>q.trust!=='不建议');
  if(!valid.length)pending.push(!best?'缺少可用报价':!fresh(best)?'报价已超过 48 小时':'报价待核实');
  const low=days=>{
    const totals=history.filter(q=>q.trust==='已核实' && q.observed>=now-days*day).map(q=>q.total);
    return totals.length?Math.min(...totals):null;
  };
  const eligible=!errors.length&&!pending.length&&n.status==='待购';
  return {...p,history,current,best,eligible,fit,errors,pending,low30:low(30),low90:low(90),
    alert:eligible&&n.target!=null&&best.total<=n.target};
}
export function compute(data){
  const needs=data.needs.map(n=>{
    const products=data.products.filter(p=>p.needId===n.id).map(p=>assess(n,p,data.quotes,data.now,data.exclusions))
      .sort((a,b)=>Number(b.eligible)-Number(a.eligible)||(a.best?.total??Infinity)-(b.best?.total??Infinity));
    const winner=products.find(p=>p.eligible);
    const best=winner?.best||products.find(p=>p.best)?.best;
    return {...n,products,winner,best,alert:products.some(p=>p.alert),pending:n.status==='待购'&&!winner};
  });
  const active=needs.filter(n=>n.status!=='不买'),todo=active.filter(n=>n.status==='待购'),bought=active.filter(n=>n.status==='已购');
  const sum=rows=>{
    const plan=rows.reduce((x,n)=>x+(n.plan??0),0);
    const paid=rows.reduce((x,n)=>x+(n.paid??0),0);
    const projected=rows.reduce((x,n)=>x+(n.paid??n.plan??n.winner?.best.total??0),0);
    const unknown=rows.filter(n=>n.paid==null&&n.plan==null&&!n.winner).length;
    return {plan,paid,projected,unknown};
  };
  const categories=data.categories.map(c=>({...c,...sum(active.filter(n=>n.category===c.name))}));
  const {budget,reserve}=data.settings;
  const spare=budget==null?null:Math.round(budget*reserve/100);
  const available=budget==null?null:budget-spare;
  return {needs,active,todo,bought,categories,spare,available,...sum(active)};
}
