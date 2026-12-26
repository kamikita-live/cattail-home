import {scene as art} from './purchase-art.js';
import {catalog as stock} from './purchase-catalog.js';
import {groupDrafts} from './purchase-save.js';
export async function mountPicker({drafts,exit,commit}){
 const host=document.createElement('div');
 host.id='new-purchase';
 const root=host.attachShadow({mode:'open'});
 const sheet=document.createElement('link');
 sheet.rel='stylesheet';sheet.href=new URL('./purchase.css',import.meta.url).href;
 const ready=new Promise((resolve,reject)=>{sheet.onload=resolve;sheet.onerror=()=>reject(Error('加载采购页面失败，请刷新。'))});
 const shell=document.createElement('dialog');
 shell.id='purchaseShell';shell.setAttribute('aria-label','新增采购');
 shell.innerHTML=`<header><div class="bar wrap">
<button class="back" id="goBack" type="button"><i data-icon="down"></i>返回</button><div class="brand"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
<rect width="64" height="64" rx="20" fill="#1f594c"/>
<path fill="#fff6df" d="M10 34q0-13 4-22 2-3 15 6 6-1 10 0 10-8 12-6 3 5 3 22C56 58 9 58 10 34"/>
<path fill="#f5b673" d="M10 33q0-11 4-21 2-3 15 6l5 0C31 30 18 30 10 33"/>
<path stroke="#264537" stroke-linecap="round" fill="none" stroke-width="2.7" d="M21 32v3m21-3v3m-15 5q2 4 5 0 3 4 5 0M31 38h2l-1 1Z"/>
<path stroke="#e59b75" stroke-width="3" stroke-linecap="round" d="M16 39h4m24 0h4"/></svg>猫尾的家</div>
<button class="button" id="bag" type="button"><i data-icon="bag"></i>采购草稿<span id="counter">0</span></button>
</div></header>
<main class="wrap">
<section class="panel">
<div class="paint"><h1>新增采购</h1>
<svg viewBox="0 0 157 77" aria-hidden="true">
<path d="M147 62Q149 21 133 8M142 55Q140 32 109 24" fill="none" stroke="#729781" stroke-width="1.6"/>
<path fill="#568469" d="M139 23Q118 21 126 3Q143 6 139 23M146 41Q140 25 156 21Q161 36 146 41M140 55Q130 54 126 40Q143 39 140 55"/>
<path fill="#97ac7b" d="M129 34Q113 37 106 20Q121 16 129 34M144 32Q139 14 150 10Q154 25 144 32"/>
<path d="M132 53h24l-3 24h-18Z" fill="#d99468"/><rect x="130" y="50" width="27" height="6" rx="2" fill="#f1bb82"/>
<rect x="25" y="54" width="99" height="28" rx="4" fill="#d3a065"/><path d="M28 57h24v20H28" fill="#c68b51"/><rect x="24" y="53" width="101" height="9" rx="2" fill="#edbc81"/>
<path d="M101 52q18 3 16 16t-12 2" fill="none" stroke="#d67b36" stroke-width="8" stroke-linecap="round"/>
<path d="M113 56l-4 5m12 5-8-1" stroke="#ae5c27" stroke-width="2"/>
<path d="M54 53Q51 30 78 27Q102 24 111 52Z" fill="#f0a54f"/><path d="M78 28l3 6m7-5 2 6m7-4 2 6" stroke="#d37d34" stroke-width="3" stroke-linecap="round"/>
<path d="M31 48Q26 36 32 21L46 29Q54 26 60 28L71 19Q78 29 74 46Q69 58 51 55Q36 56 31 48" fill="#ee9f46"/>
<path d="M32 36l2-10 9 5M63 31l7-7 2 11" fill="#ea8675"/>
<path d="M29 42Q40 45 48 37Q51 34 55 38Q64 46 75 41Q75 57 51 56Q30 56 29 42" fill="#fff7e8"/>
<g stroke="#4b4534" stroke-linecap="round" fill="none" stroke-width="1.65"><path d="M37 40q3 4 7 0m15 0q3 4 7 0m-18 7q1 2 4-1 2 3 4 1"/><path d="M51 45h2l-1 1z"/></g>
<path fill="#fff7e8" d="M32 50q10-6 10 6v6q-4 7-10 1ZM65 50q13-4 11 7v3q-3 7-11 2Z"/>
<path d="M16 43H3m15-7-10-6m12 1-4-9" fill="none" stroke="#e6ad5d" stroke-width="2.6" stroke-linecap="round"/>
</svg></div>
<div class="editor">
<div class="label"><label for="query">采购物</label><span id="kind"></span></div>
<div class="box search"><i data-icon="search"></i><input type="search" id="query" value="床" autocomplete="off" maxlength="50" placeholder="输入商品名称" role="combobox" aria-controls="associations" aria-expanded="false" aria-autocomplete="list"><button type="button" aria-label="清除名称" id="clear"><i data-icon="x"></i></button>
<div id="associations" role="listbox" hidden></div></div>
<div class="label"><label for="min">价格区间</label><button class="text" id="reset" type="button">重置条件</button></div>
<div class="range"><div class="box"><span>¥</span><input inputmode="decimal" maxlength="10" id="min" placeholder="最低价" aria-label="最低价"></div>–<div class="box"><span>¥</span><input id="max" value="1000" maxlength="10" inputmode="decimal" placeholder="最高价" aria-label="最高价"></div></div>
<div class="quick"><button data-limit="500">500 以内</button><button data-limit="1000">1000 以内</button><button data-limit="2000">2000 以内</button><button data-limit="">不限</button></div>
<div class="warning" id="warning" role="alert" hidden></div>
<details id="space" open>
<summary><i data-icon="ruler"></i>现场预留<small>选填 · mm</small><i data-icon="down"></i></summary>
<div class="dims"><label class="box">宽<input id="width" aria-label="预留宽度（毫米）" inputmode="numeric" maxlength="5" placeholder="—"></label><label class="box">深<input id="depth" aria-label="预留深度（毫米）" inputmode="numeric" maxlength="5" placeholder="—"></label><label class="box">高<input id="height" aria-label="预留高度（毫米）" inputmode="numeric" maxlength="5" placeholder="—"></label></div>
<p id="spaceTip">填写后自动排除已知超出尺寸的款式。</p>
</details>
<button id="note" type="button" class="button save"><i data-icon="plus"></i>只记需求，稍后选款</button>
</div>
</section>
<section class="results" aria-label="商品推荐">
<div class="toolbar"><div class="left"><h2>商品推荐</h2><span id="amount" aria-live="polite"></span></div>
<button type="button" id="sort" class="sort"></button><div class="switch"><button type="button" aria-label="网格视图" data-view="grid" aria-pressed="true"><i data-icon="grid"></i></button><button type="button" aria-label="列表视图" data-view="list" aria-pressed="false"><i data-icon="list"></i></button></div>
</div>
<p id="explain">京东指南参考价 · 款式示意图 · 实际价格以结算页为准</p>
<div id="results" class="grid"></div>
</section>
</main>
<dialog id="drawer" aria-labelledby="drawerTitle"><div class="dtitle"><h2 id="drawerTitle"></h2><button type="button" id="close" aria-label="关闭"><i data-icon="x"></i></button></div><div id="inside"></div></dialog>
<div id="dock" hidden><button class="text" id="review"></button><button class="button" id="write">保存到待购清单</button></div><div id="toast" role="status" hidden></div>`;
 root.append(sheet,shell);
 document.body.appendChild(host);
 try{await ready}catch(e){host.remove();throw e}
 if(!host.isConnected)return;
 let busy=false;
 const leave=()=>{if(!busy)exit()};
 shell.addEventListener('cancel',e=>{if(e.target===shell){e.preventDefault();leave()}});
 root.querySelector('#goBack').onclick=leave;

const $=s=>root.querySelector(s);
const $$=s=>[...root.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const scene=p=>art(p,paths);
const paths={
 bag:'<path d="M5 7h14l1 14H4L5 7Zm4 2V6a3 3 0 0 1 6 0v3"/>',
 x:'<path d="m6 6 12 12M18 6 6 18"/>',
 search:'<circle cx="10.5" cy="10.5" r="7.1"/><path d="m16 16 5 5"/>',
 ruler:'<path d="M2 15 15 2l7 7-13 13zM6 11l3 3m0-6 2 2m1-5 3 3"/>',
 down:'<path d="m6 9 6 6 6-6"/>',plus:'<path d="M12 4v16M4 12h16"/>',check:'<path d="m4 12 5 5 11-11"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/>',
 list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.1M3 12h.1M3 19h.1"/>',
 desc:'<path d="M3 5h12M3 11h8M3 17h5M17 9v12m-4-4 4 4 4-4"/>',
 asc:'<path d="M3 5h5M3 11h8M3 17h12M17 15V3m-4 4 4-4 4 4"/>',
 sparkle:'<path d="M10 4q1.3 8 8.5 9-7 1-8.5 9-1-7.4-8-9 7-1.3 8-9ZM19 2v6m-3-3h6"/>',
 arrow:'<path d="M6 18 18 6H8m10 0v10"/>',
 trash:'<path d="M4 6h16M9 5V3h6v2M6 6l1 15h10l1-15m-8 4v7m4-7v7"/>',
 fridge:'<rect x="5" y="2" width="14" height="20" rx="1"/><path d="M5 10h14M8 5v2m0 6v4"/>',
 wash:'<rect x="4" y="2" width="16" height="20" rx="1"/><circle cx="12" cy="14" r="5"/><path d="M7 5h1m2 0h1m3 0h3"/>',
 hood:'<path d="M8 3h8v9l5 5v3H3v-3l5-5ZM8 12h8M3 17h18"/>',
 sink:'<path d="M2 11h20v2a7 7 0 0 1-7 7H9a7 7 0 0 1-7-7ZM11 11V6a3 3 0 0 1 6 0v1"/>',
 shower:'<path d="M4 22V6a3 3 0 0 1 6 0l1 1M8 11l6-6 2 6ZM10 15v1m5-1v2m5-2v3M12 20v1m5-1v1"/>',
 cabinet:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 12h16m-10 4h4"/>',
 wc:'<path d="M4 3h5v10h12q0 5-5 6l1 3H7l1-4q-4-2-4-5ZM4 13h16"/>'
};
function icon(k,n=19){return `<svg aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${paths[k]}</svg>`}
$$('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon));
const names=['床','床垫','床头柜','沙发',...stock.filter(p=>p.art==='other').map(p=>p.kind)];
const alias={
 '单人床':p=>p.kind==='床'&&p.size[0]<1500,
 '双人床':p=>p.kind==='床'&&p.size[0]>=1500,
 '大床':p=>p.kind==='床'&&p.size[0]>=1800,
 '床架':p=>p.kind==='床',
 '储物床':p=>p.kind==='床'&&/储物|收纳/.test(p.title+p.feature+p.note),
 '软包床':p=>p.kind==='床'&&['puff','pad'].includes(p.art),
 '1.5米床':p=>p.kind==='床'&&p.size[0]===1500,
 '1.8米床':p=>p.kind==='床'&&p.size[0]===1800,
 '1.2米床':p=>p.kind==='床'&&p.size[0]===1200,
 '沙发床':p=>p.kind==='沙发'&&p.title.includes('沙发床')
};
const groups={'卧室家具':['床','床头柜','床垫'],'客厅家具':['沙发'],'厨房电器':['洗碗机','冰箱','油烟机'],'厨房主材':['水槽'],'卫浴用品':['淋浴房','浴室柜','马桶'],'生活电器':['洗衣机']};
function normalize(s){return s.trim().normalize('NFKC').toLowerCase().replace(/\s/g,'').replace(/(\d(\.\d+)?)m床/,'$1米床')}
function match(p,q){
 if(!q)return false;
 if(names.includes(q))return p.kind===q;
 if(Object.hasOwn(alias,q))return alias[q](p);
 const sw=normalize(p.title+p.kind+p.feature);
 return sw.includes(q)||normalize(p.title).replace('双人','').includes(q)||normalize(p.kind).includes(q)
}
const qEl=$('#query'), menu=$('#associations'), min=$('#min'), max=$('#max'), dims=['width','depth','height'].map(x=>$('#'+x));
const drawer=$('#drawer');

const pick=id=>stock.find(p=>p.sku===id);
const val=input=>input.value.trim();
const asPrice=c=>(c/100).toLocaleString('zh-CN',{maximumFractionDigits:2,minimumFractionDigits:c%100?2:0});
const money=c=>{let [a,b]=asPrice(c).split('.');return `<span class="cost"><small>¥</small>${a}${b?'<em>.'+b+'</em>':''}</span>`};
function metric(a,b){return a/1000+' × '+b/1000+' m'}
const axes=['宽','深','高'];
function sizeInfo(p){
 let [a,b,h]=p.size;
 if(p.kind==='床')return '床垫位 '+metric(a,b);
 if(p.kind==='床垫')return metric(a,b);
 if(a&&b)return a+' × '+b+(h?' × '+h:'')+' mm';
 return spaces(p.size)||'尺寸待确认';
}
function spaces(ds){return ds.map((v,i)=>v?axes[i]+v:'').filter(Boolean).join(' · ')+(ds.some(Boolean)?' mm':'')}
function budget(lo,hi){
 if(!lo&&!Number.isFinite(hi))return '预算不限';
 if(!lo)return '¥'+asPrice(hi)+' 以内';
 return '¥'+asPrice(lo)+(Number.isFinite(hi)?' – ¥'+asPrice(hi):' 起');
}
let desc=true, current, toastId, sel=-1, shown=[];
function readFilters(){
 const q=normalize(val(qEl)), raw=[val(min),val(max)], ds=dims.map(el=>Number(val(el)));
 let lo=Math.round(Number(raw[0])*100),hi=raw[1]?Math.round(Number(raw[1])*100):Infinity;
 let problem='';
 if(lo>1e9||(Number.isFinite(hi)&&hi>1e9))problem='金额不能超过 1000 万元。';
 else if(raw.some(s=>s&&!/^(?:\d{1,8}(?:\.\d{0,2})?|\.\d{1,2})$/.test(s)))problem='请填写非负金额，最多两位小数。';
 else if(lo>hi)problem='最低价不能高于最高价。';
 else if(dims.some(el=>val(el)&&(!/^\d+$/.test(val(el))||!Number(val(el)))))problem='预留尺寸请用正整数，未知可留空。';
 const all=stock.filter(p=>match(p,q));
 const kinds=new Set(all.map(p=>p.kind));
 const kind=kinds.size===1?[...kinds][0]:'';
 let category=Object.keys(groups).find(k=>groups[k].includes(kind))||'';
 const priced=all.filter(p=>p.price>=lo&&p.price<=hi);
 const keep=priced.filter(p=>!ds.some((v,i)=>v&&p.size[i]&&p.size[i]>v));
 const batch=problem?[]:keep.sort((a,b)=>desc?b.price-a.price:a.price-b.price).slice(0,20);
 return {q,kind,category,lo,hi,ds,batch,total:keep.length,problem,dropped:priced.length-keep.length,exists:all.length>0,name:val(qEl)};
}
function row(p){
 const active=drafts.has(p.sku);
 return `<article class="product"><div class="art">${scene(p)}</div><div class="description"><h3><button data-open="${p.sku}" title="${esc(p.title)}" aria-label="查看${esc(p.title)}的规格与安装提示">${esc(p.title)}</button></h3><div class="subrow"><span>${sizeInfo(p)}</span><span class="feature">${esc(p.feature)}</span></div><div class="line">${money(p.price)}<button class="add" data-buy="${p.sku}" aria-pressed="${active}" title="${active?'从草稿移除':'加入采购草稿'}" aria-label="${active?'从草稿移除':'加入采购草稿'} · ${esc(p.title)}">${icon(active?'check':'plus',21)}</button></div></div></article>`;
}
function render(){
 const f=current=readFilters(), k=f.batch.length, hasDims=f.ds.some(Boolean);
 $('#kind').innerHTML=f.category?icon('sparkle',15)+esc(f.category):'';
 $('#clear').hidden=!val(qEl);
 $('#warning').hidden=!f.problem;$('#warning').textContent=f.problem;
 $('#note').disabled=!!f.problem||!f.q;
 $('#amount').textContent=k+' 款';
 $('#counter').textContent=drafts.size;
 $('#dock').hidden=!drafts.size;$('#review').textContent='查看草稿 · '+drafts.size;
 $('#write').textContent='保存到待购清单';
 $('#sort').innerHTML=icon(desc?'desc':'asc',18)+(desc?'价格从高到低':'价格从低到高');
 $('#sort').disabled=k<2;
 $('#sort').title=desc?'改为从低到高':'改为从高到低';
 $$('[data-limit]').forEach(b=>b.setAttribute('aria-pressed',String(!f.lo&&b.dataset.limit===val(max))));
 $('#spaceTip').textContent=(f.dropped?'已排除 '+f.dropped+' 款超出预留的商品。':'')+(f.kind==='床'?(hasDims?'按床垫位初筛，床架外径仍需核对。':'填入净尺寸，自动排除放不下床垫的款式。'):'只排除已知超出尺寸的款式，未标尺寸请复核。');
 $('#explain').textContent=(f.total>20&&k?'共 '+f.total+' 款，显示前 20 款 · ':'')+'京东指南参考价 · 款式示意图'+(f.total>20&&k?'':' · 以结算页为准');
 if(k){$('#results').innerHTML=f.batch.map(row).join('');return}
 let [title,detail,buttons]=!f.q?['想买什么？','输入名称，或点一个常用采购物。',['床','沙发','床垫']]:
 f.problem?['请调整输入',f.problem,[]]:
 !f.exists?['暂未收录这类商品','可以先把采购需求存进草稿，或试试其他采购物。',['床','床头柜','沙发']]:
 f.dropped?['已知尺寸超出预留','请核对现场净尺寸，或调整价格区间。',[]]:['该区间暂无推荐','可调整预算，或先记下需求。',[]];
 $('#results').innerHTML=`<div class="empty"><i>${icon('search',27)}</i><h3>${title}</h3><p>${detail}</p>${buttons.map(v=>`<button class="button" data-suggest="${v}">${v}</button>`).join('')||'<button class="button" data-reset>清空预算和尺寸</button>'}</div>`;
}
function notify(t){clearTimeout(toastId);$('#toast').hidden=false;$('#toast').textContent=t;toastId=setTimeout(()=>$('#toast').hidden=true,2150)}
function hideMenu(){menu.hidden=true;qEl.setAttribute('aria-expanded','false');qEl.removeAttribute('aria-activedescendant');sel=-1}
function suggest(){
 const q=normalize(val(qEl));
 const options=[...names,...Object.keys(alias)].filter(t=>!q||normalize(t).includes(q));
 shown=options.slice(0,6);sel=-1;
 if(!shown.length||shown.length===1&&normalize(shown[0])===q){hideMenu();return}
 menu.innerHTML=shown.map((t,i)=>`<button id="s${i}" type="button" tabindex="-1" role="option" aria-selected="false" data-suggest="${t}">${icon('search',15)}${t}<small>${t==='床'?'床架与套装':(groups['卧室家具'].includes(t)?'卧室家具':'')}</small></button>`).join('');
 menu.hidden=false;qEl.setAttribute('aria-expanded','true');
}
function choose(v){qEl.value=v;hideMenu();qEl.blur();render()}
function reset(){min.value='';max.value='';dims.forEach(el=>el.value='');hideMenu();render()}
qEl.addEventListener('focus',suggest);
qEl.addEventListener('click',suggest);
qEl.addEventListener('input',e=>{if(!e.isComposing){render();suggest()}});
qEl.addEventListener('compositionend',()=>{render();suggest()});
qEl.addEventListener('keydown',e=>{
 if(e.isComposing)return;
 if(e.key==='Escape'||e.key==='Enter'){e.preventDefault();if(e.key==='Enter'&&sel>=0&&!menu.hidden)choose(shown[sel]);hideMenu();return}
 if(!['ArrowDown','ArrowUp'].includes(e.key))return;
 if(menu.hidden)suggest();if(menu.hidden)return;e.preventDefault();
 sel=sel<0?(e.key==='ArrowDown'?0:shown.length-1):(sel+(e.key==='ArrowDown'?1:-1)+shown.length)%shown.length;
 [...menu.children].forEach((b,i)=>b.setAttribute('aria-selected',String(sel===i)));
 qEl.setAttribute('aria-activedescendant','s'+sel);menu.children[sel].scrollIntoView({block:'nearest'});
});
root.addEventListener('pointerdown',e=>{if(!e.target.closest('.search'))hideMenu()});
root.addEventListener('focusin',e=>{if(!e.target.closest('.search'))hideMenu()});
$('#clear').onclick=()=>{qEl.value='';qEl.focus();suggest();render()};
$('#reset').onclick=reset;
[min,max,...dims].forEach(el=>el.oninput=render);
$('#sort').onclick=()=>{desc=!desc;render()};
if(matchMedia('(max-width:820px)').matches)$('#space').open=false;
function showDrawer(title,content){
 $('#drawerTitle').textContent=title;$('#inside').innerHTML=content;hideMenu();
 if(!drawer.open)drawer.showModal();drawer.scrollTop=0;
}
function snapshot(p){
 const {name,lo,hi,ds}=current;
 return {name,lo,hi,ds,p,kind:current.kind};
}
function showItem(p,fromBag=false){
 const draft=drafts.get(p.sku),f=(fromBag&&draft)||current;
 const details=p.kind==='床'?'适配床垫':'商品标称尺寸';
 const query=encodeURIComponent(p.title+(p.kind==='床'?' '+(p.size[0]/1000)+'米':''));
 const extra=f.ds.map((v,i)=>v&&p.size[i]?(axes[i]+'余 '+(v-p.size[i])+' mm'):'').filter(Boolean);
 const bed=p.kind==='床';
 const fit=f.ds.some(Boolean)?(extra.length?('按'+(bed?'床垫位':'标称尺寸')+'计算，'+extra.join('，')+'。'):'预留方向缺少商品尺寸。'):'';
 showDrawer('商品详情',`<div class="art">${scene(p)}</div>
 <div class="detailprice"><h3>${esc(p.title)}</h3>${money(p.price)}</div>
 <p><a class="text" href="${p.source}" target="_blank" rel="noopener noreferrer">京东指南参考价 ↗</a> ${p.date?' · '+p.date:''} · 配图为示意</p>
 <section class="boxed"><h3>${icon('ruler')}规格与安装</h3>
 <div><span>${details}</span><b>${bed?metric(...p.size):sizeInfo(p)}</b></div>
 <div><span>款式特点</span><b>${esc(p.feature)}</b></div>
 <div><span>现场预留</span><b>${spaces(f.ds)||'未填写'}</b></div>
 <p class="amber">${fit}${bed?'床架外径未标明，需确认床头、床尾和两侧的实际占地。':'预留尺寸仅用于初筛，安装前请核对净空。'}</p>
 <p>${esc(p.note)}</p></section>
 <p>参考价不含未核实的运费、安装费或优惠。请核对商品页所选规格和武汉结算价。</p>
 <h3 class="linksTitle">查看商品</h3>
 <div class="stores">${[['京东直达','https://item.jd.com/'+p.sku+'.html'],['淘宝搜索','https://s.taobao.com/search?q='+query],['拼多多搜索','https://mobile.yangkeduo.com/search_result.html?search_key='+query]].map(([name,u])=>`<a target="_blank" rel="noopener noreferrer" href="${u}">${name}${icon('arrow')}</a>`).join('')}</div>
 <button class="button full" data-buy="${p.sku}" data-return="${fromBag?'bag':'home'}">${icon(draft?'check':'plus')}${draft?'已加入草稿 · 点击移除':'加入采购草稿'}</button>
 ${fromBag?'<button class="text full" data-back>返回草稿</button>':''}`);
}
function showBag(){
 const rows=[...drafts.entries()].map(([k,{p,name,lo,hi,ds}])=>`<div class="draft">${p?'<div class="tiny"><div class="art">'+scene(p)+'</div></div>':''}<div><h3>${esc(p?.title||name)}</h3><p>${budget(lo,hi)}${ds.some(Boolean)?' · '+spaces(ds):''}</p>${p?money(p.price):''}<button class="text" data-${p?'viewdraft':'adapt'}="${esc(k)}">${p?'查看规格与安装':'继续选款'}</button></div><button class="remove" aria-label="移除${esc(p?.title||name)}" data-remove="${esc(k)}">${icon('trash',17)}</button></div>`).join('');
 showDrawer('采购草稿 · '+drafts.size+' 项',`<p>点击保存后可跨设备查看。未保存的草稿在刷新、退出登录或关闭页面后清空。</p>${summary()}${rows||'<div class="empty" ><i>'+icon('bag',28)+'</i><h3>还没有草稿</h3><p>点商品旁的加号，或先记下采购需求。</p></div>'}<div id="saveError" role="alert" hidden></div>${rows?'<div class="commit"><button class="button full" data-submit>保存到待购清单</button></div>':''}<button class="text full" data-dismiss>继续挑选</button>`);
}
$('#bag').onclick=showBag;
$('#review').onclick=showBag;
$('#write').onclick=send;
drawer.addEventListener('cancel',e=>{if(busy)e.preventDefault()});

$('#close').onclick=()=>{if(!busy)drawer.close()};
drawer.addEventListener('click',e=>{if(!busy&&e.target===drawer){const b=drawer.getBoundingClientRect();if(e.clientX<b.left||e.clientY<b.top)drawer.close()}});
$('#note').onclick=()=>{
 if(!current.q||current.problem)return;
 drafts.set('need-'+current.q,snapshot(null));render();notify('已加入草稿，点击下方按钮保存');
};
root.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;if(busy)return;
 if("submit" in d){send();return}
 if('suggest' in d)choose(d.suggest);
 if('view' in d){$('#results').className=d.view;$$('[data-view]').forEach(el=>el.setAttribute('aria-pressed',String(el===b)))}
 if('limit' in d){min.value='';max.value=d.limit;render()}
 if('reset' in d)reset();
 if(d.open)showItem(pick(d.open));
 if(d.viewdraft)showItem(pick(d.viewdraft),true);
 if(d.buy){
   const del=drafts.has(d.buy);
   if(del)drafts.delete(d.buy);
   else{drafts.delete('need-'+current.q);drafts.set(d.buy,snapshot(pick(d.buy)))}
   if(d.return==='bag'){render();showBag();return}
   if(drawer.open)drawer.close();
   render();notify(del?'已移出采购草稿':'已加入草稿，点击下方按钮保存');
   if(e.detail===0)$('#results [data-buy="'+d.buy+'"]')?.focus({preventScroll:true});
 }
 if(d.remove){drafts.delete(d.remove);render();showBag()}
 if(d.adapt){
   const item=drafts.get(d.adapt);qEl.value=item.name;min.value=item.lo?item.lo/100:'';max.value=Number.isFinite(item.hi)?item.hi/100:'';
   dims.forEach((x,i)=>x.value=item.ds[i]||'');$('#space').open=item.ds.some(Boolean)||innerWidth>820;
   drawer.close();render();shell.scrollTo(0,0);
 }
 if('dismiss' in d)drawer.close();
 if('back' in d)showBag();
});
render();
function summary(){
 const groups=groupDrafts(drafts.values());
 if(!groups.length)return '';
 return '<div class="summary">'+groups.map(({need,items})=>'<p><b>'+esc(need.name)+'</b> · '+esc(need.room)+' · '+need.category+' · '+(items.length?items.length+' 款备选':'暂不选款')+'</p>').join('')+'</div>';
}
async function send(){
 if(!drafts.size||busy)return;
 busy=true;$('#toast').hidden=true;
 $('#close').disabled=true;
 showDrawer('保存到待购清单','<div class="progress" role="status">正在核对云端清单…</div><p>同一需求的多个型号会保存在一起，请等待保存完成。</p>');
 try{await commit([...drafts.values()],text=>{const bar=$('.progress');if(bar)bar.textContent=text})}
 catch(e){
  if(!host.isConnected)return;
  showBag();const tip=$('#saveError');tip.hidden=false;
  tip.textContent=e.message+' 草稿已保留，若有部分保存，重试时会核对已有记录。';
  tip.scrollIntoView({block:'center'});
 }finally{busy=false;$('#close').disabled=false}
}
shell.showModal();shell.scrollTop=0;
return {get busy(){return busy},dispose(){if(drawer.open)drawer.close();if(shell.open)shell.close();host.remove()}};
}

