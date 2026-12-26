import {stores,productLink,destinations} from './shops.js';
import {compute,stages,day} from './rules.js';
import {catalog} from './purchase-catalog.js';
const $=s=>document.querySelector(s);
const main=$('#main'),modal=$('#modal');
modal.addEventListener('close',()=>{if(!modal.open)modal.replaceChildren()});
let data,view,page=location.hash==='#market'?'market':'home',selected=[],filters={},timer;
let checking=null;
const updateLabel='更新价格';
const pendingPicks=new Map();
let picker=null,opening=false;
function hidePicker(){
 picker?.dispose();picker=null;document.querySelector('#new-purchase')?.remove();
 if(location.hash==='#new')history.replaceState(null,'',location.pathname+location.search+(page==='market'?'#market':''));
}
async function openPicker(){
 if(!data||picker||opening)return;
 const sessionAtOpen=authKey;
 opening=true;
 try{
  const {mountPicker}=await import('./purchase.js');
  if(!data||authKey!==sessionAtOpen)return;
  const exit=()=>{hidePicker();if(data)render()};
  const commit=async (items,progress)=>{
   const {saveDrafts}=await import('./purchase-save.js');
   const guardedApi=(...args)=>{
    if(!data||authKey!==sessionAtOpen)throw Error('请重新登录');
    return api(...args);
   };
   const {ids,updated}=await saveDrafts(items,guardedApi,progress);
   if(!data||authKey!==sessionAtOpen)return;
   pendingPicks.clear();hidePicker();filters={};page='home';
   history.replaceState(null,'',location.pathname+location.search);
   reload(updated);window.scrollTo(0,0);
   notify('已保存 '+ids.length+' 项采购需求');
   if(ids.length===1)detail(ids[0]);
  };
  picker=await mountPicker({drafts:pendingPicks,exit,commit});
  if(!data||authKey!==sessionAtOpen)hidePicker();
 }catch(e){hidePicker();if(data)notify('未能打开新增采购，请刷新重试。'+e.message)}
 finally{opening=false}
}
function guideOf(product){
 if(!product)return;
 const jd=data.links.find(l=>l.productId===product.id&&l.store==='京东');
 return jd&&catalog.find(p=>'https://item.jd.com/'+p.sku+'.html'===jd.url);
}
document.addEventListener('visibilitychange',async()=>{
  if(!document.hidden&&data&&!picker&&!modal.open&&Date.now()-data.now>30000)try{await refresh()}catch{}
});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const yuan=x=>x==null?'—':'¥'+(x/100).toLocaleString('zh-CN',{minimumFractionDigits:x%100?2:0,maximumFractionDigits:2});
const val=x=>x==null?'':x/100;
const beijing=ms=>new Date(ms+28800000).toISOString();
const stamp=ms=>ms?beijing(ms).slice(0,16).replace('T',' '):'—';
const short=ms=>stamp(ms).slice(5);
const priceFields=['price','shipping','install','material','discount','subsidy'];
const costNames=['单价','运费','安装费','必要辅材','优惠','补贴'];
const types=['电器','主材','软装','辅料'];
const trust=['手动录入','待核实','已核实','不建议'];
const grades=['待核实','优选','合格','不合格'];
const choices=['待核实','通过','不通过'];
const paths={
 home:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
 box:'m3 7 9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5m-9 5v10M7 5l9 5',
 cash:'M4 6h15a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2l12-2v4m4 6h-6v4h6',
 steps:'M9 5h12M9 12h12M9 19h12M2 4l2 2 3-4M2 11l2 2 3-4M2 18l2 2 3-4',
 ban:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM6 6l12 12',
 refresh:'M20 10a8 8 0 0 0-14-4L3 9m0-6v6h6m-5 5a8 8 0 0 0 14 4l3-3m0 6v-6h-6',
 plus:'M12 4v16M4 12h16',arrow:'m9 6 6 6-6 6',close:'M6 6l12 12M6 18 18 6',
 bell:'M4 17h16l-2-4V9a6 6 0 0 0-12 0v4Zm6 3a3 3 0 0 0 4 0M12 1v2',
 check:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0Zm-13 0 3 3 5-6',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l4 2',
 cart:'M2 4h3l3 12h11l2-9H6m5 13a1 1 0 1 1-2 0 1 1 0 1 1 2 0m8 0a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
 edit:'m4 16 12-12a2.8 2.8 0 0 1 4 4L8 20l-5 1ZM14 6l4 4',
 size:'M4 7h16v10H4ZM8 7v5m4-5v3m4-3v5',
 lock:'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3m-4 4v3',
 down:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
 compare:'M12 4v16M8 5H3v14h5m8-14h5v14h-5',
 calendar:'M3 6h18v15H3Zm4-3v5m10-5v5M3 11h18',
 cloud:'M7 18h11a4 4 0 1 0 0-8A7 7 0 0 0 4 9a5 5 0 0 0 3 9Z',
 fridge:'M6 2h12v19H6Zm0 10h12m-9-7v4m0 6v2',
 dishwasher:'M4 3h16v18H4Zm0 5h16M7 5.5h2M7 12h10v5H7Z',
 hood:'M9 3h6v8l6 5v3H3v-3l6-5ZM3 16h18m-6-5H9',
 sink:'M3 11h18v3a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6Zm9 0V6a3 3 0 0 1 6 0v1m-9 4V9h6',
 bath:'M4 21V6a3 3 0 0 1 6 0m-4 5a4 4 0 0 1 8 0Zm2 3v1m4-1v1m-2 3v1m6-5v1m-2 3v1',
 cabinet:'M4 9h16v11H4ZM2 9h20M12 9v11M9 12v2m6-2v2m-4-5V6a2 2 0 0 1 4 0',
 toilet:'M4 4h5v8H4Zm1 8h15c0 4-2 5-5 6l1 3H7Zm4-2h11',
 washer:'M4 2h16v20H4Zm0 5h16M8 14a4 4 0 1 0 8 0 4 4 0 1 0-8 0ZM7 4.5h2',
 tag:'M3 3h9l10 10-9 9L3 12ZM7 7h1v1H7Z'
};
const icon=(name,size=20)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]||paths.box}"/></svg>`;
const btn=(label,action,cls='soft',symbol='')=>`<button type="button" class="${cls}" data-action="${action}" ${action==='syncNow'?'aria-label="更新价格" title="更新价格"':''}>${symbol?icon(symbol,17):''}${label}</button>`;
const tag=(label,c='')=>`<span class="pill ${c}">${esc(label)}</span>`;
const dim=(n,none='尺寸待测')=>[['w','宽'],['d','深'],['h','高']].filter(([k])=>n[k]).map(([k,l])=>l+' '+n[k]).join(' × ').replace(/(.+)$/,'$1 mm')||none;
const art=n=>`<span class="pic tone${types.indexOf(n.category)}">${icon(['box','fridge','dishwasher','hood','sink','bath','cabinet','toilet','washer'][n.id],24)}</span>`;
const empty=s=>`<p class="empty">${esc(s)}</p>`;
function notify(text){
  clearTimeout(timer);const t=$('#toast');t.textContent=text;t.hidden=false;timer=setTimeout(()=>t.hidden=true,4200);
}
let authKey='',expiry=0,lockTimer;
function lock(reason=''){
  pendingPicks.clear();if(picker||opening)hidePicker();
  clearTimeout(lockTimer);authKey='';expiry=0;data=null;view=null;selected=[];filters={};
  if(modal.open)modal.close();
  modal.replaceChildren();$('#toast').hidden=true;
  for(const el of [$('#rail'),$('#top'),main,$('#mobile')])el.replaceChildren();
  document.body.classList.add('locked');
  let gate=$('#access');
  if(!gate){
    gate=document.createElement('section');gate.id='access';gate.className='login';
    gate.innerHTML=`<form class="gate" id="signin" method="post">
    <div class="scene" aria-hidden="true"></div><div class="entryPanel">
    <div class="brand"><img src="./cat.svg" alt="">猫尾的家</div>
    <h1>欢迎回家</h1><p class="hint">输入密码，查看装修采购清单和比价记录。</p>
    <label for="secret">登录密码</label><input id="secret" name="password" type="password" placeholder="请输入密码" required autocomplete="current-password" maxlength="200">
    <button class="primary" type="submit">登录</button>
    <div id="error" class="danger" role="alert"></div></div></form>`;
    document.body.prepend(gate);
    $('#signin').addEventListener('submit',async e=>{
      e.preventDefault();const input=$('#secret'),btn=$('#signin button');
      if(btn.disabled)return;
      btn.disabled=true;btn.textContent='登录中…';$('#error').textContent='';
      try{
        const result=await api('login',{password:input.value});input.value='';
        authKey=result.token;expiry=result.expires;
        const state=await api('state');
        gate.remove();document.body.classList.remove('locked');
        lockTimer=setTimeout(()=>lock('登录已过期，请重新登录'),Math.max(1000,expiry-state.now));
        reload(state);window.scrollTo(0,0);if(location.hash==='#new')await openPicker();
      }catch(error){
        authKey='';input.value='';$('#error').textContent=error.message;input.focus();
      }finally{btn.disabled=false;btn.textContent='登录'}
    });
  }
  $('#error').textContent=reason;
}
async function signOut(){
  const request=api('logout',{});lock();
  try{await request}catch{if($('#error'))$('#error').textContent='本机已退出，远程会话将在到期后失效。'}
}
async function api(path,body){
  const key=authKey;
  const headers=key?{'X-Cattail-Session':key}:{};
  if(body)Object.assign(headers,{'Content-Type':'application/json','X-Cattail-Client':'pages-v1'});
  const r=await fetch('https://and-live-d8g4lkbzue507aba8-1425674124.ap-shanghai.app.tcloudbase.com/cattail/api/'+path,{headers,credentials:'omit',cache:'no-store',...(body?{method:'POST',body:JSON.stringify(body)}:{})});
  const result=await r.json();
  if(key!==authKey&&path!=='logout')throw Error('登录状态已变化');
  if(r.status===401&&path!=='login'&&path!=='logout')lock(key?'登录已过期，请重新登录':'');
  if(!r.ok)throw Error(result.message||'请求暂时失败');
  return result;
}
const pages={home:['采购总览','home'],market:['三平台比价','compare'],library:['商品库','box'],budget:['预算管理','cash'],plan:['采购顺序','steps'],alerts:['价格提醒','bell'],avoid:['不买清单','ban'],sync:['数据同步','refresh']};
window.addEventListener('hashchange',()=>{if(!data||picker?.busy)return;if(location.hash==='#new'){openPicker();return}hidePicker();go(location.hash==='#market'?'market':'home')});
const getN=id=>view.needs.find(n=>n.id===+id);
const getP=id=>view.needs.flatMap(n=>n.products).find(p=>p.id===+id);
function reload(state){
  data=state;view=compute(state);render();
  if(state.market?.due&&state.market.items.length&&checking!==state.market.slot){
    checking=state.market.slot;
    api('daily').then(()=>{if(!modal.open&&!document.activeElement.closest('#filters'))return refresh()}).catch(()=>{checking=null});
  }
}
const refresh=async()=>reload(await api('state'));
function go(to){
  if(modal.open)modal.close();
  page=to;
  if(to==='market'||location.hash==='#market')history.replaceState(null,'',location.pathname+location.search+(to==='market'?'#market':''));
  render();window.scrollTo(0,0);
}
function render(){
  const nav=Object.entries(pages).map(([k,[label,sym]])=>btn(label,'page:'+k,page===k?'on':'',sym));
  $('#rail').innerHTML=`<div class="brand"><img src="./cat.svg" alt="">猫尾的家</div>
  <p class="over">装修采购</p><nav>${nav.slice(0,5).join('')}</nav><hr><nav>${nav.slice(5).join('')}</nav>
  <div class="railend">${btn('导出 CSV','csv','plain','down')}${btn('打印当前页','print','plain','steps')}${authKey?btn('退出登录','signOut','plain','lock'):''}</div>`;
  $('#mobile').innerHTML=nav.slice(0,4).join('')+btn('更多','more','', 'steps');
  $('#top').innerHTML=`<div><h1>${pages[page][0]}</h1><span class="date">${icon('calendar',15)}${stamp(data.now).slice(0,10).replace('-',' 年 ').replace('-',' 月 ')} 日</span></div>
  <div class="actions">${btn(updateLabel,'syncNow','soft','refresh')}${btn('新增采购'+(pendingPicks.size?' ('+pendingPicks.size+')':''),'need','primary','plus')}</div>`;
  main.innerHTML=({home:homePage,market:marketPage,library:libraryPage,budget:budgetPage,plan:planPage,alerts:alertPage,avoid:avoidPage,sync:syncPage})[page]();
  if(page==='library')showLibrary();
}
const title=(text,right='')=>`<div class="heading"><h2>${text}</h2>${right}</div>`;
const more=(label,action)=>btn(label+icon('arrow',14),action,'link');
const totals=()=>{
  const {budget,reserve}=data.settings;
  const over=view.available!=null&&view.projected>view.available;
  return `<section class="hero"><div class="heroInfo">
    <div class="inline">装修总预算 ${btn(budget==null?'设置预算':'修改预算','editBudget','edit','edit')}</div>
    <strong>${budget==null?'尚未设置':yuan(budget)}</strong>
    <div class="numbers"><div>已支出<b>${yuan(view.paid)}</b></div><div>预留 ${reserve}%<b>${yuan(view.spare)}</b></div><div>剩余可用<b>${view.available==null?'—':yuan(view.available-view.paid)}</b></div></div>
  </div></section>${over?`<div class="warn">预计支出超出可用预算 ${yuan(view.projected-view.available)}，请检查分类预算。${more('查看预算','page:budget')}</div>`:''}`;
};
function row(n){
  const options=n.products.map(p=>({p,price:publicPrice(p)})).filter(o=>o.price?.price)
    .sort((a,b)=>Number(a.price.old)-Number(b.price.old)||a.price.price-b.price.price);
  const pick=options[0]?.p||n.products.find(p=>marketItem(p))||n.products.find(p=>guideOf(p));
  const saved=guideOf(pick),current=publicPrice(pick);
  const guide=current?{...current,price:current.price*n.qty}:saved&&!marketItem(pick)?.stores.some(s=>s.checked)?{price:saved.price*n.qty,kind:'指南参考',store:'选购指南'}:null;
  const cost=n.paid??n.best?.total??guide?.price;
  return `<button type="button" class="row" data-action="detail:${n.id}">
  ${art(n)}<div class="grow rowModel"><b>${esc(n.name)}</b><small>${pick?esc(pick.brand+' '+pick.model):esc(n.room)+' · '+n.stage}</small></div>
  <span class="size">${dim(n)}</span><div class="right">${cost==null?'<span class="muted">待录价</span>':yuan(cost)}
  <small>${n.status==='已购'?'已购':n.alert?'已到目标价':n.winner?'推荐到手价':n.best?'参考 · 待核实':guide?(guide.old?'上次':guide.store)+ (guide.kind==='指南参考'?'参考':'标价'):'待核实'}</small></div>${icon('arrow',16)}</button>`;
}
function homePage(){
  const metrics=[['待购项目',view.todo.length,'cart','todo'],['已购项目',view.bought.length,'check','bought'],['待核实',view.todo.filter(n=>n.pending).length,'clock','pending'],['已到目标价',view.todo.filter(n=>n.alert).length,'bell','alerts']];
  const month=beijing(data.now).slice(0,7);
  const due=view.todo.filter(n=>n.due&&n.due.slice(0,7)<=month).sort((a,b)=>a.due.localeCompare(b.due));
  return (marketHero()||totals())+`<section class="metrics">${metrics.map(([text,count,sym,act],i)=>`<button data-action="list:${act}"><span class="pic tone${[0,2,1,3][i]}">${icon(sym,22)}</span><span>${text}<b>${count}<small> 项</small></b></span></button>`).join('')}</section>
  <div class="columns"><div class="stack">
  <section class="card">${title('待购清单',more('三平台比价','page:market'))}${view.todo.map(row).join('')||empty('暂无待购项目')}</section>
  <section class="card">${title('本月需定',more('采购顺序','page:plan'))}${due.length?due.map(n=>btn(esc(n.name)+' · '+n.due,'detail:'+n.id,'soft')).join(' '):empty('本月暂无到期项，可在采购项中设置决定日期。')}</section></div>
  <div class="stack"><section class="card rooms">${title('我家的尺寸',more('详情','rooms'))}
  <div class="roomIntro">${esc(data.floorPlan?.size)} <span>${esc(data.floorPlan?.layout)}</span></div>
  ${(data.floorPlan?.rooms||[]).map(r=>`<div class="pair"><b>${esc(r.name)}</b>${esc(r.space)}</div>`).join('')}</section>
  <section class="card">${title('分类支出',more('预算管理','page:budget'))}
  ${view.categories.map((c,i)=>`<div class="pair"><span><i class="dot tone${i}"></i>${c.name}</span><b>${yuan(c.paid)}</b></div>`).join('')}</section>
  <section class="card">${title('价格更新',more('同步记录','page:sync'))}${syncInfo()}</section></div></div>`;
}
function syncInfo(){
  if(data.market){
    const run=data.market.runs[0];
    return `<p class="inline">${icon('cloud',18)} 北京时间 10:00 / 22:00</p>
     <p class="hint">${run?short(run.finished||run.started)+' · '+esc(run.summary):'首次检查待执行'}</p>${more('查看三平台比价','page:market')}`;
  }
  return `<p class="inline">${icon('cloud',18)} 计划 · 北京时间 10:00 / 22:00</p><p class="hint">${data.automatic?'服务端定时任务已开启':'当前未开启定时任务'} · ${data.channels.length?data.channels.length+' 个渠道':'待接入价格接口'}</p>`;
}
function syncPage(){
  if(data.market)return `<section class="card">${title('公开价格检查',btn('更新价格','syncNow','primary','refresh'))}${syncInfo()}
  <p>下次计划 ${stamp(data.next)} · 北京时间 · ${data.market.items.length} 款待购商品</p>
  <p>GitHub Actions 每天两次调用腾讯云，整点排队可能延迟。每个时段仅运行一次，打开清单或点更新可补查本时段。成功读取指南时显示原文日期，未读取到同款标价时保留上次结果。</p>
  <p>京东、淘宝、拼多多仅核对公开可见的同款人民币价格。当前未接入账户结算接口，武汉运装、优惠与补贴以购买页为准。</p></section>
  <section class="card">${title('检查记录')}${data.market.runs.map(r=>`<div class="log"><b>${stamp(r.started)} · ${r.finished?'已结束':data.now-r.started>90000?'待重试':'检查中'}</b><p>${esc(r.summary)}</p></div>`).join('')||empty('暂无检查记录')}</section>`;
  return `<section class="card">${title('服务端更新',btn('立即更新','syncNow','primary','refresh'))}${syncInfo()}
  ${data.next?'<p>下次执行 '+stamp(data.next)+'</p>':''}
  ${data.channels.length?data.channels.map(c=>tag(c.platform+' · '+c.id)).join(' '):'<p>当前可以手动录价。配置授权接口后，在型号详情中绑定渠道和商品编号，即可同步报价。</p>'}
  <p>同步只处理待购清单中已绑定的型号。失败或未匹配时保留历史价格，超过 48 小时的报价需重新核实。</p></section>
  <section class="card">${title('最近执行记录')}${data.runs.map(r=>`<div class="log"><b>${stamp(r.started)} · ${r.kind}</b><p>${esc(r.summary)}</p></div>`).join('')||empty('暂无更新记录')}</section>`;
}
function budgetPage(){
  return totals()+`<section class="card">${title('分类预算',btn('编辑预算','editBudget','soft','edit'))}
  <p>预计占用 ${yuan(view.projected)}，其中已支出 ${yuan(view.paid)}。待购按计划价计算，未设计划价时采用合格推荐价。另有 ${view.unknown} 项尚无金额。</p>
  <div class="scroll"><table><thead><tr><th>分类</th><th>预算</th><th>计划合计</th><th>已支出</th><th>预计占用</th><th>预计结余</th></tr></thead><tbody>
  ${view.categories.map(c=>`<tr><td>${c.name}</td><td>${yuan(c.budget)}</td><td>${yuan(c.plan)}</td><td>${yuan(c.paid)}</td><td>${yuan(c.projected)}</td><td class="${c.budget!=null&&c.budget<c.projected?'danger':''}">${c.budget==null?'—':yuan(c.budget-c.projected)}</td></tr>`).join('')}
  </tbody></table></div></section>
  <section class="card">${title('采购明细')}<div class="scroll"><table><thead><tr><th>项目</th><th>计划价</th><th>实际价</th><th>实际 − 计划</th><th>状态</th></tr></thead><tbody>
  ${view.active.map(n=>`<tr><td>${btn(esc(n.name),'need:'+n.id,'link')}</td><td>${yuan(n.plan)}</td><td>${yuan(n.paid)}</td><td class="${n.plan!=null&&n.paid>n.plan?'danger':''}">${n.paid==null||n.plan==null?'—':yuan(n.paid-n.plan)}</td><td>${n.status}</td></tr>`).join('')}</tbody></table></div></section>`;
}
function planPage(){
  return `<p class="hint">按需要确定规格的时间排列。阶段采用初始建议，可在采购项中修改。</p>`+stages.map((s,i)=>{
    const items=view.todo.filter(n=>n.stage===s);
    return `<section class="card">${title(`<span class="idx">0${i+1}</span>${s}`,tag(items.length+' 项'))}${items.map(row).join('')||empty('暂无待定项目')}</section>`;
  }).join('');
}
function alertPage(){
  return `<section class="card">${title('已到目标价')}<p>仅提醒质量和安装条件通过、近 48 小时内有已核实来源的报价。</p>${view.todo.filter(n=>n.alert).map(row).join('')||empty('暂无符合条件的报价')}</section>
  <section class="card">${title('目标价跟踪')}${view.todo.map(n=>`<div class="pair"><b>${esc(n.name)}</b>${btn(n.target==null?'设置目标价':yuan(n.target),'need:'+n.id,'link','edit')}</div>`).join('')}</section>`;
}
function avoidPage(){
  return `<section class="card">${title('已明确不买或不做',tag(data.exclusions.length+' 项'))}<p>这些项目不会进入推荐或预算。</p><div class="chips">${data.exclusions.map(t=>tag(t)).join('')}</div></section>
  <section class="card">${title('移出采购的项目')}${view.needs.filter(n=>n.status==='不买').map(row).join('')||empty('在项目中选择「不买」后，可以在这里恢复。')}</section>`;
}

function opts(values,current){
  return values.map(v=>`<option value="${esc(v)}" ${String(v)===String(current)?'selected':''}>${esc(v)}</option>`).join('');
}
function select(label,name,values,current,placeholder=''){
  return `<label>${esc(label)}<select name="${name}">${placeholder?`<option value="">${placeholder}</option>`:''}${opts(values,current)}</select></label>`;
}
function input(label,name,value='',type='text',extra=''){
  return `<label>${esc(label)}<input type="${type}" name="${name}" value="${esc(value)}" ${extra}></label>`;
}
function money(label,key,value,required=false){
  return input(label,key,val(value),'number','min="0" step="0.01" max="10000000" '+(required?'required':''));
}
function libraryPage(){
  const unique=arr=>[...new Set(arr.filter(Boolean))];
  const filter=(label,key,list)=>select(label,key,list,filters[key],'全部');
  return `<section class="card"><form id="filters">
  <div class="searchBar"><input type="search" name="keyword" aria-label="搜索" placeholder="搜索品名、品牌或型号" value="${esc(filters.keyword)}">
  ${btn('重置','reset','soft')}${btn('对比 (0)','compare','primary','compare')}</div>
  <div class="formgrid filters">
  ${filter('分类','category',types)}${filter('房间','room',unique(view.active.map(n=>n.room)))}${filter('装修阶段','stage',stages)}${filter('状态','state',['待购','已购','待核实','已达标'])}
  ${filter('品牌','brand',unique(data.products.map(p=>p.brand)))}${filter('适配状态','fit',['适配','不适配','待核实'])}
  ${filter('质量等级','grade',grades)}${filter('价格来源','platform',unique(data.quotes.map(q=>q.platform)))}
  ${input('最低到手价','lo',filters.lo,'number','min="0" step=".01"')}${input('最高到手价','hi',filters.hi,'number','min="0" step=".01"')}</div></form>
  </section><div id="results"></div>`;
}
const marketItem=p=>p&&data.market?.items.find(m=>m.productId===p.id);
function publicPrice(p){
  const live=marketItem(p)?.stores.filter(s=>s.price).sort((a,b)=>Number(a.old)-Number(b.old)||Number(a.kind==='指南参考')-Number(b.kind==='指南参考')||a.price-b.price);
  return live?.[0];
}
function marketHero(){
  const items=data.market?.items||[];
  const byNeed=new Map();
  for(const i of items){
    const jd=i.stores[0];
    if(!jd.price||jd.old)continue;
    if(!byNeed.has(i.needId)||jd.price<byNeed.get(i.needId).stores[0].price)byNeed.set(i.needId,i);
  }
  const current=[...byNeed.values()];
  if(!current.length||data.settings.budget!=null||page!=='home')return '';
  const total=current.reduce((s,v)=>s+v.stores[0].price*getN(v.needId).qty,0);
  return `<section class="hero marketHero"><div class="heroInfo">
    <div class="inline">京东参考合计 ${btn('设置预算','editBudget','edit','edit')}</div>
    <strong>${yuan(total)}</strong>
    <div class="numbers"><div>武汉待核价<b>${view.todo.filter(n=>!n.products.some(p=>confirmed(p))).length} 项</b></div><div>参考价覆盖<b>${current.length} / ${view.todo.length} 项</b></div><div>三平台<b>${more('去比价','page:market')}</b></div></div>
    <small>同项多款取最低参考价，未含运装费或优惠</small></div></section>`;
}
function confirmed(p,store){
  return p.current.find(q=>(!store||store===q.platform)&&q.trust==='已核实'&&data.now-q.observed<=2*day);
}
function guideNotes(p){
  const i=marketItem(p);
  if(!i){
    const g=guideOf(p);
    if(!g)return '';
    return `<p class="fitNote">${esc(p.note)}</p><small class="source"><a href="${esc(g.source)}" target="_blank" rel="noopener noreferrer">京东选购指南 ↗</a> · 参考单价 ${yuan(g.price)} · 本款暂未跟踪</small>`;
  }
  const times=i.stores.map(o=>o.checked||0),last=Math.max(...times);
  const s=i.stores[0];
  const source=i.guide?`<a href="${esc(i.guide)}" target="_blank" rel="noopener noreferrer">京东选购指南 ↗</a>${s.published?' · 原文更新 '+stamp(s.published).slice(0,10):''} · `:'';
  const next=last?'本款最近检查 '+short(last):'已加入自动比价 · 下次 '+short(data.market.next);
  const note=i.selected?p.note.replace(/ 京东指南参考价 ¥[\d.]+(?:（[\d-]+）)?，到手价待核实。$/,''):p.note;
  return `<p class="fitNote">${esc(note)}</p><small class="source">${source}${next}${s.asOf?' · 京东读价 '+short(s.asOf):''}</small>`;
}
function marketPage(){
  const other=view.todo.flatMap(n=>n.products.filter(p=>!marketItem(p)).map(p=>[n,p]));
  const emptyNeeds=view.todo.filter(n=>!n.products.length);
  const items=data.market?.items||[];
  const run=data.market?.runs[0];
  return `<section class="card overview">
  <div class="heading wrap"><h2>武汉 · ${items.length} 款自动比价</h2>${more('查价记录','page:sync')}</div>
  <p>${run?'最近检查 '+stamp(run.finished||run.started)+' · '+esc(run.summary):'等待首次检查'}</p>
  <small>新增的待购型号自动加入，已购或不买的商品停止检查。北京时间 10:00 和 22:00 检查。参考价按单件显示，不能确认运费、安装、辅材或优惠时，不计入到手价。</small>
  <small>“动态页面”表示平台没有在公开网页提供可核对的同款标价，点平台名可在应用中核对。</small></section>
  ${emptyNeeds.length?`<section class="card"><h2>待补充型号 · ${emptyNeeds.length} 项</h2><p>只记了需求的商品，添加品牌和型号后开始比价。</p>${emptyNeeds.map(n=>btn(esc(n.name)+' · 添加型号','product:'+n.id,'soft','plus')).join(' ')}</section>`:''}
  <div class="marketList">${items.map(i=>{
    const p=getP(i.productId),n=getN(i.needId),q=confirmed(p);
    return `<section class="card candidate"><div class="heading"><div class="inline">${art(n)}
      <div><h2>${esc(n.name)}</h2><small>${esc(n.room)} · 预留${dim(n)}</small></div></div>${more('详情','detail:'+n.id)}</div>
      <h3>${esc(p.brand+' '+p.model)}</h3>
      <div class="chips">${tag(i.stores.some(s=>s.checked)?'自动比价中':'下轮开始','ok')}${tag(p.errors.length?'需更换或复核':p.fit==='适配'?'已核对':'待复尺',p.errors.length?'bad':p.fit==='适配'?'ok':'')}${p.w||p.d||p.h?tag(dim(p)):''}</div>
      <p>${esc(p.spec)}</p>${guideNotes(p)}
      <div class="marketFoot"><div class="heading wrap"><b>${q?'已核实到手 '+yuan(q.total)+' · '+esc(q.platform):'武汉到手价待核实'}</b>${btn('录报价','quote:'+p.id,'link','plus')}</div>
      ${shopping(n,p)}</div></section>`;
  }).join('')||empty('暂无跟踪中的待购型号')}</div>${other.length?'<section class="card"><h2>自选商品 · '+other.length+' 款</h2><p>请检查品牌型号或补充国内商品直达链接后再核对。</p><div class="models">'+other.map(([n,p])=>modelCard(n,p)).join('')+'</div></section>':''}`;
}
function shopping(n,p){
  const m=marketItem(p);
  const auto=m?.stores.filter(s=>s.price&&!s.old&&s.kind==='页面标价'&&productLink(s.url)?.store===s.store).map(s=>({productId:p.id,store:s.store,url:s.url}))||[];
  const links=destinations(n,p,[...data.links,...auto]);
  if(!links.length)return '';
  return `<div class="shopping ${m?'tracked':''}" aria-label="国内平台比价">${links.map(({store,href,direct},i)=>{
    const s=m?.stores[i],v=p&&confirmed(p,store);
    const matching=s?.price&&href===s.url;
    const price=v?yuan(v.total):matching?yuan(s.price):'';
    const label=v?'到手合计':matching?(s.old?'上次':'')+s.kind:s?.price?'其他商品页':s?.status;
    const action=direct?'商品详情':p?'搜同款':'搜索';
    return `<a class="shop shop${i}" href="${esc(href)}" target="_blank" rel="noopener noreferrer" aria-label="${store}${action} ${price} ${esc(label)}"><b>${store} ↗</b>${m?`<em>${price||'—'}</em><span>${esc(label)}</span>`:''}<span>${action}</span></a>`;
  }).join('')}</div>`;
}

function linkForm(id){
  form('links','商品直达链接',hidden('productId',id)+stores.map(store=>{
    const current=data.links.find(row=>row.productId===+id&&row.store===store);
    return `<label class="full">${store}<input type="url" name="${store}" placeholder="粘贴平台商品链接" value="${esc(current?.url)}" maxlength="2048"></label>`;
  }).join('')+'<small class="full">可直接粘贴 App 的分享文字。优先打开当前报价中的商品页，未录价时使用这里的链接，空白时按型号搜索。</small>');
}
document.addEventListener('paste',e=>{
  if(e.target.type!=='url'||!e.clipboardData)return;
  const raw=e.clipboardData.getData('text/plain');
  const found=raw.match(/https:\/\/[^\s，。；、！？【】“”《》<>]+/gu)?.find(s=>productLink(s));
  if(!found)return;
  const info=productLink(found);
  e.preventDefault();e.target.value=info.href;
  if(e.target.form?.dataset.op==='quote')e.target.form.elements.platform.value=info.store;
});
function modelCard(n,p){
  const best=p.best;
  let verdict=p.errors.concat(p.pending).join(' · ');
  if(p.eligible)verdict=n.winner.id===p.id?'符合硬性条件，在合格型号中到手价最低':p.best.total===n.winner.best.total?'同为最低价，建议再对照售后和规格':'同样通过核验，贵 '+yuan(p.best.total-n.winner.best.total)+'，仅按价格看无需加价';
  return `<article class="model">
  <div class="heading"><h3>${esc(p.brand+' '+p.model)}</h3><label class="inline"><input type="checkbox" data-pick="${p.id}" ${selected.includes(p.id)?'checked':''}> 对比</label></div>
  <div class="chips">${tag(p.fit,p.fit==='适配'?'ok':p.fit==='不适配'?'bad':'')}${tag('质量 · '+p.grade)}${p.eligible&&p.id===n.winner.id?tag('推荐','ok'):''}${p.alert?tag('已到目标价','ok'):''}</div>
  <p>${dim(p)} · ${esc(p.spec||'规格待补充')}</p><strong>${best?yuan(best.total):'武汉到手价待核实'}</strong>
  <small>${best?esc(best.platform)+' · '+best.trust+' · '+stamp(best.observed):'运费、安装和优惠以结算页为准'}</small>${guideNotes(p)}
  <p class="${p.errors.length?'danger':'hint'}">${esc(verdict||n.status)}</p>
  ${shopping(n,p)}
  <div class="actions">${btn('查看型号','model:'+p.id)}${btn('录入报价','quote:'+p.id,'link','plus')}</div></article>`;
}
function needCard(n,products=n.products){
  return `<section class="card"><div class="heading wrap"><div class="inline">${art(n)}<div><h2>${esc(n.name)}</h2><small>${esc(n.room)} · ${n.stage} · ${n.status} · ${n.qty} ${esc(n.unit)}</small></div></div>
  <div class="actions">${btn('采购详情','detail:'+n.id)}${btn('添加型号','product:'+n.id,'link','plus')}</div></div>
  <p>预留 ${dim(n)}　计划 ${yuan(n.plan)}　目标 ${yuan(n.target)}</p>
  ${products.length?`<div class="models">${products.map(p=>modelCard(n,p)).join('')}</div>`:`<p class="hint">${esc(n.note||'尚无候选型号')}</p>${shopping(n)}`}</section>`;
}
function showLibrary(){
  const f=filters, kw=(f.keyword||'').toLowerCase().trim();
  const rows=[];
  for(const n of view.active){
    if(['category','room','stage'].some(k=>f[k]&&n[k]!==f[k]))continue;
    if(f.state&&!(f.state===n.status || (f.state==='待核实'&&n.pending) || (f.state==='已达标'&&n.winner)))continue;
    const matches=p=>{
      if(![n.name,n.room,p?.brand,p?.model,p?.spec].join(' ').toLowerCase().includes(kw))return false;
      if(['brand','grade','fit'].some(k=>f[k]&&p?.[k]!==f[k]))return false;
      if(f.platform&&!p?.current.some(q=>q.platform===f.platform))return false;
      const cost=p?.best?.total;
      return (!f.lo||(cost!=null&&cost>=Math.round(f.lo*100)))&&(!f.hi||(cost!=null&&cost<=Math.round(f.hi*100)));
    };
    const products=n.products.filter(matches);
    if(!products.length&&(n.products.length||!matches(null)))continue;
    rows.push({n,html:needCard(n,products)});
  }
  const bought=rows.filter(r=>r.n.status==='已购');
  $('#results').innerHTML=rows.length?rows.filter(r=>r.n.status==='待购').map(r=>r.html).join('')+
    (bought.length?`<details ${f.state==='已购'?'open':''}><summary>已购 · ${bought.length} 项</summary>${bought.map(r=>r.html).join('')}</details>`:''):empty('没有匹配的商品，试试更改筛选条件。');
  updateCompare();
}
function updateCompare(){
  const d=modal.querySelector('.bottom [data-action="compare"]');
  if(d)d.textContent='对比所选型号 ('+selected.length+')';
  const b=$('#filters [data-action="compare"]');if(b)b.innerHTML=icon('compare',17)+'对比 ('+selected.length+')';
}
function dialog(caption,content,wide=false){
  if(modal.open)modal.close();
  modal.classList.toggle('wide',wide);
  modal.innerHTML=`<div class="dialoghead"><h2 id="caption">${esc(caption)}</h2><button type="button" class="close" aria-label="关闭" data-action="close">${icon('close')}</button></div><div class="dialogbody">${content}</div>`;
  modal.showModal();modal.scrollTop=0;
}
function detail(id){
  const n=getN(id);
  dialog(n.name,`<div class="heading wrap"><span class="chips">${[n.category,n.room,n.stage,n.status].map(s=>tag(s)).join('')}</span>
    ${btn('编辑采购项','need:'+id,'soft','edit')}</div>
    <p>预留 ${dim(n)} · ${n.qty} ${esc(n.unit)}</p><p>${esc(n.note)}</p>
    <div class="quoteLine"><span>计划价 <b>${yuan(n.plan)}</b></span><span>目标价 <b>${yuan(n.target)}</b></span><span>实付 <b>${yuan(n.paid)}</b></span><span>决定日期 <b>${n.due||'未设'}</b></span></div>
    <hr>${title('候选型号',btn('添加型号','product:'+id,'primary','plus'))}
    ${n.products.length?`<div class="models">${n.products.map(p=>modelCard(n,p)).join('')}</div>`:shopping(n)+empty('尚无具体型号。添加品牌和型号后即可录价。')}
    <div class="bottom">${n.products.length?btn('对比所选型号','compare','soft','compare'):''}${n.status==='待购'?btn('标记已购','bought:'+id,'soft','check'):''}</div>`,true);
}
function compare(){
  if(selected.length<2||selected.length>4){
    if(modal.open){const tip=modal.querySelector('.bottom button');if(tip)tip.textContent='请勾选 2 至 4 个型号';return}
    return notify('请先勾选 2 至 4 个候选型号');
  }
  const items=selected.map(getP);
  const fields=[['商品',p=>getN(p.needId).name],['到手总价',p=>yuan(p.best?.total)],['报价状态',p=>p.best?.trust],['适配',p=>p.fit],['尺寸',p=>dim(p)],['预留',p=>dim(getN(p.needId))],['规格',p=>p.spec],['功率',p=>p.power],['质保',p=>p.warranty],['能效',p=>p.energy],['噪音',p=>p.noise],['3C',p=>p.ccc],['质量等级',p=>p.grade],['安装确认',p=>p.installation],['电源',p=>p.electricity],['给排水',p=>p.water],['燃气',p=>p.gas],['网络',p=>p.network],['核查结果',p=>[...p.errors,...p.pending].join(' · ')||getN(p.needId).status],['备注',p=>p.note]];
  dialog('型号对比',`<div class="scroll"><table class="compare"><thead><tr><th>项目</th>${items.map(p=>`<th>${esc(p.brand+' '+p.model)}</th>`).join('')}</tr></thead><tbody>
    ${fields.map(([name,read])=>`<tr><td>${name}</td>${items.map(p=>`<td>${esc(read(p)||'—')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    <div class="bottom">${btn('清空选择','clear')}</div>`,true);
}
function quoteRow(q){
  return `<div class="log"><div class="heading"><b>${esc(q.platform)} · ${yuan(q.total)}</b>${tag(q.trust,q.trust==='已核实'?'ok':'')}</div>
    <small>${stamp(q.observed)} · ${esc(q.source)} · ${q.url?`<a rel="noopener noreferrer" target="_blank" href="${esc(q.url)}">查看来源 ↗</a>`:'未附链接'}</small>
    <p class="hint">${yuan(q.price)} × ${q.qty} + 运费 ${yuan(q.shipping)} + 安装 ${yuan(q.install)} + 辅材 ${yuan(q.material)} − 优惠 ${yuan(q.discount)} − 补贴 ${yuan(q.subsidy)}</p></div>`;
}
function model(id){
  const p=getP(id),n=getN(p.needId),bindings=data.bindings.filter(b=>b.productId===p.id);
  const issues=[...p.errors,...p.pending];
  const all=data.quotes.filter(q=>q.productId===p.id);
  dialog(p.brand+' '+p.model,`<div class="heading wrap">${btn('返回 '+esc(n.name),'detail:'+n.id,'link')}<div class="actions">${btn('编辑型号','product:'+n.id+':'+p.id,'soft','edit')}${btn('录入报价','quote:'+id,'primary','plus')}</div></div>
    <p>${tag(p.fit)}　${esc(issues.join(' · ')||(p.eligible?'通过核验':n.status))}</p>
    ${n.status==='待购'?`<div class="heading"><h3>国内比价</h3>${btn('设置直达链接','links:'+id,'link','edit')}</div>${shopping(n,p)}${guideNotes(p)}<small>中国大陆 · 人民币。已安装 App 时可按平台提示打开。</small>`:''}
    <dl>${[['规格',p.spec],['商品尺寸',dim(p)],['预留尺寸',dim(n)],['功率',p.power],['质保',p.warranty],['能效',p.energy],['噪音',p.noise],['3C',p.ccc],['质量等级',p.grade],['质量核验',p.quality],['安装条件',p.installation],['电源',p.electricity],['给排水',p.water],['燃气',p.gas],['网络',p.network],['备注',p.note]].map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v||'—')}</dd></div>`).join('')}</dl>
    <h3>渠道报价 · ${n.qty} ${esc(n.unit)}</h3><div class="quoteLine"><span>当前参考 <b>${yuan(p.best?.total)}</b></span><span>30 天最低 <b>${yuan(p.low30)}</b></span><span>90 天最低 <b>${yuan(p.low90)}</b></span></div>
    <p class="hint">按来源平台和链接取最新记录。最低价仅统计同数量已核实报价。</p>
    ${p.current.map(quoteRow).join('')||empty('尚无当前数量的报价')}
    <details><summary>全部价格历史（${all.length}）</summary>${all.map(quoteRow).join('')}</details>
    <hr>${title('渠道绑定',btn('新增绑定','bind:'+id,'soft','plus'))}
    ${bindings.map(b=>`<div class="pair"><span>${esc(b.channel)} · ${esc(b.sku)}</span>${btn('解除','unbind:'+b.id+':'+id,'link')}</div>`).join('')||'<p>绑定后可自动匹配接口返回的商品编号。</p>'}`,true);
}
function form(name,caption,content,saveText='保存'){
  dialog(caption,`<form id="editor" data-op="${name}"><div class="formgrid">${content}</div><p role="alert" class="danger" id="formError"></p><div class="bottom">${btn('取消','close')}<button class="primary" type="submit">${saveText}</button></div></form>`);
}
const hidden=(k,v)=>`<input type="hidden" name="${k}" value="${esc(v)}">`;
const dims=p=>['w','d','h'].map((k,i)=>input(['宽','深','高'][i]+'（mm）',k,p[k],'number','min="1" max="99999"')).join('');
const memo=(label,n)=>`<label class="full">${label}<textarea name="note" maxlength="1000" rows="3">${esc(n.note)}</textarea></label>`;
const group=t=>`<h3 class="full">${t}</h3>`;
function needForm(id,bought=false){
  const n=getN(id)||{room:'厨房',unit:'件',qty:1};
  form('need',id?'编辑采购项':'新增采购',
    hidden('id',id)+input('名称 *','name',n.name,'text','required maxlength="60"')+select('分类','category',types,n.category)+
    input('房间 *','room',n.room,'text','required list="rooms" maxlength="30"')+'<datalist id="rooms">'+opts(['厨房','卫生间','阳台','客厅','卧室','全屋'])+'</datalist>'+
    select('确定阶段','stage',stages,n.stage)+input('数量 *','qty',n.qty,'number','min="1" max="999" required')+input('单位 *','unit',n.unit,'text','required maxlength="10"')+
    select('采购状态','status',['待购','已购','不买'],bought?'已购':n.status)+input('决定日期','due',n.due,'date')+
    group('金额 · 整单，单位元')+money('计划价','plan',n.plan)+money('目标到手价','target',n.target)+money('实付金额（已购必填）','paid',n.paid)+
    group('现场预留 · 未知可留空')+dims(n)+memo('安装和尺寸备注',n)+
    '<small class="full">修改预留、房间或名称后，已有型号需重新确认安装条件。修改数量会保留原报价历史。</small>');
  statusField();
}
function statusField(){
  const el=$('#editor').elements;
  el.paid.required=el.status.value==='已购';el.paid.disabled=!el.paid.required;
}
function productForm(needId,id){
  const p=getP(id)||{},n=getN(needId);
  form('product',(id?'编辑型号':'添加型号')+' · '+n.name,
    hidden('needId',needId)+hidden('id',id)+input('品牌 *','brand',p.brand,'text','required maxlength="80"')+input('型号 *','model',p.model,'text','required maxlength="120"')+
    input('规格','spec',p.spec)+input('功率','power',p.power)+group('商品尺寸 · 预留 '+dim(n))+dims(p)+
    group('质量核验')+input('质保','warranty',p.warranty)+input('能效','energy',p.energy)+input('噪音','noise',p.noise)+select('3C','ccc',['待核实','是','否','不适用'],p.ccc)+select('质量等级','grade',grades,p.grade)+
    select('质量核验','quality',choices,p.quality)+'<small class="full">确认品牌、质保、售后、能效和噪音均符合要求后，再选「通过」。不适用的质保请填明原因。</small>'+
    group('安装条件')+input('电源与插座','electricity',p.electricity)+input('给排水','water',p.water)+input('燃气','gas',p.gas)+input('网络','network',p.network)+
    select('安装核验','installation',choices,p.installation)+'<small class="full">请实测净空、开门、散热和管线，确认无需改柜或改水电，或改造已完成后，再选「通过」。</small>'+memo('推荐理由、改造要求或备选说明',p));
}
function quoteForm(id){
  const p=getP(id),n=getN(p.needId);
  const now=beijing(Date.now()).slice(0,19);
  form('quote','记录报价 · '+p.brand+' '+p.model,
    hidden('productId',id)+hidden('qty',n.qty)+select('中国大陆平台 *','platform',stores,'京东')+hidden('currency','CNY')+hidden('region','CN')+
    select('可信度','trust',trust,'手动录入')+input('来源链接','url','','url','placeholder="https://" maxlength="2048"')+
    input('查价时间 · 北京时间','when',now,'datetime-local','required step="1"')+
    group('中国大陆人民币报价 · 除单价外均按整单填写')+priceFields.map((k,i)=>money(costNames[i]+(i===0?' × '+n.qty+' '+n.unit:''),k,i===0?null:0,true)).join('')+
    '<div class="full quoteLine" id="calc"></div><small class="full">请确认零费用确实为 0。未知费用请标「待核实」。已核实报价需有链接且已确认实际结算总价。</small>','记录报价');
  calc();
}
function calc(){
  const f=$('#editor').elements;
  const total=priceFields.reduce((a,k,i)=>a+Math.round(+f[k].value*100)*(i>3?-1:i===0?+f.qty.value:1),0);
  $('#calc').textContent='预计到手总价　'+(f.price.value?yuan(total):'—');
  f.url.required=f.trust.value==='已核实';
}
function budgetForm(){
  form('budget','设置预算',money('总预算（元）','budget',data.settings.budget)+input('预留比例（%）','reserve',data.settings.reserve,'number','min="0" max="90" required')+
    group('各分类预算 · 元')+data.categories.map(c=>money(c.name,c.name,c.budget)).join('')+'<small class="full">预留金从总预算中单独划出，未填写的金额保留为空。</small>');
}
function bindForm(id){
  form('bind','绑定渠道商品',hidden('productId',id)+
    (data.channels.length?select('渠道标识','channel',data.channels.map(c=>c.id)):input('渠道标识 *','channel','','text','required maxlength="48"'))+
    input('商品编号 SKU *','sku','','text','required maxlength="120"')+
    '<p class="full">填入服务端配置的渠道标识和该渠道对应的商品编号。未配置接口时只保存绑定。</p>');
}

function payload(form){
  const obj=Object.fromEntries(new FormData(form));
  for(const k of ['id','needId','productId','qty','w','d','h','reserve']){
    if(k in obj)obj[k]=obj[k]===''?null:Number(obj[k]);
  }
  for(const k of ['plan','paid','target','budget',...types,...priceFields]){
    if(k in obj)obj[k]=obj[k]===''?null:Math.round(Number(obj[k])*100);
  }
  if(form.dataset.op==='budget')obj.categories=Object.fromEntries(types.map(t=>[t,obj[t]]));
  if(form.dataset.op==='quote')obj.observed=Date.parse(obj.when+'+08:00');
  return obj;
}
function downloadCsv(){
  const rows=[['采购项','分类','房间','阶段','状态','数量','单位','计划价','目标价','实际价','品牌','型号','规格','预留','尺寸','适配','质量','来源平台','链接','查价时间（北京）','可信度','报价数量',...costNames,'到手总价','备注']];
  for(const n of view.needs){
    for(const p of n.products.length?n.products:[{}]){
      const quotes=data.quotes.filter(q=>q.productId===p.id);
      for(const q of quotes.length?quotes:[{}]) rows.push([n.name,n.category,n.room,n.stage,n.status,n.qty,n.unit,val(n.plan),val(n.target),val(n.paid),p.brand,p.model,p.spec,dim(n),p.id?dim(p):'',p.fit,p.grade,q.platform,q.url,stamp(q.observed),q.trust,q.qty,...priceFields.map(k=>val(q[k])),val(q.total),n.note]);
    }
  }
  const cell=v=>{
    let s=String(v??'');
    if(/^\s*[=+\-@\t\r\n]/.test(s))s="'"+s;
    return '"'+s.replaceAll('"','""')+'"';
  };
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
  link.download='猫尾的家-采购记录-'+stamp(data.now).slice(0,10)+'.csv';link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),2000);
}
document.addEventListener('submit',async e=>{
  e.preventDefault();const form=e.target;
  if(!form.matches('#editor'))return;
  const path=form.dataset.op,body=payload(form),submit=form.querySelector('[type=submit]');
  submit.disabled=true;
  try{
    const {result}=await api(path,body);
    modal.close();await refresh();notify('已保存');
    if(path==='product')model(result);
    if(['quote','bind','links'].includes(path))model(body.productId);
    if(path==='need'&&body.status!=='不买')detail(result);
  }catch(err){
    if($('#formError'))$('#formError').textContent=err.message;
    else notify(err.message);
  }finally{submit.disabled=false}
});
document.addEventListener('input',e=>{
  const form=e.target.form;
  if(form?.id==='filters'){filters=Object.fromEntries(new FormData(form));showLibrary()}
  if(form?.dataset.op==='quote')calc();
  if(form?.dataset.op==='need')statusField();
});
document.addEventListener('change',e=>{
  const box=e.target;
  if(!box.dataset.pick)return;
  const id=Number(box.dataset.pick);
  if(box.checked&&selected.length>=4){
    box.checked=false;
    const d=modal.querySelector('.bottom [data-action="compare"]');
    if(modal.open&&d)d.textContent='已选满 4 个，点击对比';
    else notify('最多对比 4 个型号');
    return;
  }
  selected=box.checked?[...new Set([...selected,id])]:selected.filter(x=>x!==id);
  document.querySelectorAll('[data-pick="'+id+'"]').forEach(el=>el.checked=box.checked);
  updateCompare();
});
document.addEventListener('click',async e=>{
  const button=e.target.closest('button[data-action]');
  if(!button)return;
  const [op,id,second]=button.dataset.action.split(':');
  try{
    switch(op){
      case 'page':filters={};go(id);break;
      case 'list':filters={state:({todo:'待购',bought:'已购',pending:'待核实'})[id]};go(id==='alerts'?'alerts':'library');break;
      case 'need':if(id)needForm(id);else await openPicker();break;
      case 'bought':needForm(id,true);break;
      case 'product':productForm(id,second);break;
      case 'model':model(id);break;
      case 'quote':quoteForm(id);break;
      case 'links':linkForm(id);break;
      case 'detail':detail(id);break;
      case 'bind':bindForm(id);break;
      case 'unbind':await api('unbind',{id:+id});await refresh();model(second);break;
      case 'compare':compare();break;
      case 'clear':selected=[];modal.close();render();break;
      case 'reset':filters={};render();break;
      case 'editBudget':budgetForm();break;
      case 'rooms':dialog('我家的尺寸',`<p>${esc(data.floorPlan?.size)} ${esc(data.floorPlan?.layout)}</p>
        ${(data.floorPlan?.rooms||[]).map(r=>`<h3>${esc(r.name)} · ${esc(r.space)}</h3><p>${esc(r.note)}</p>`).join('')}<hr><small>以上是初始户型记录。实际适配以各采购项中最新的预留尺寸和人工核验为准。</small>`);break;
      case 'close':modal.close();break;
      case 'more':dialog('猫尾的家','<div class="menu">'+Object.entries(pages).slice(4).map(([k,[t,s]])=>btn(t,'page:'+k,'plain',s)).join('')+btn('导出 CSV','csv','plain','down')+btn('打印当前页','print','plain','steps')+(authKey?btn('退出登录','signOut','plain','lock'):'')+'</div>');break;
      case 'signOut':await signOut();break;
      case 'syncNow':
        {const saved=button.innerHTML;button.disabled=true;button.textContent='更新中…';
        try{const result=await api('sync',{});await refresh();notify(result.message)}
        finally{button.disabled=false;button.innerHTML=saved}}
        break;
      case 'csv':downloadCsv();break;
      case 'print':modal.close();window.print();break;
      case 'retry':await refresh();break;
    }
  }catch(err){notify(err.message)}
});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
setInterval(async()=>{
  if(!data||document.hidden||picker||opening||modal.open||document.activeElement.closest('#filters'))return;
  try{
    const next=await api('state');
    if(!data||next.runs[0]?.finished!==data.runs[0]?.finished||next.quotes.length!==data.quotes.length||next.now-data.now>=60000)reload(next);
  }catch{}
},180000);
refresh().catch(()=>{if(!$('#access'))main.innerHTML='<section class="card">暂时无法读取数据。'+btn('重新加载','retry')+'</section>'});