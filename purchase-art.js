import {catalog as stock} from './purchase-catalog.js';
// 款式示意。只用本地 SVG 绘制，商品照请以来源页面为准。
let paintIndex=0;
export function scene(p,paths) {
 const id='room'+(++paintIndex)+'-';
 const hues=[
 // 床架、被面、点缀、墙、地毯
 ['d3b18e','759d8c','cd8650','f4eee2','e7d6bc'],
 ['834c37','d8a169','965442','f1e4d7','dec5a8'],
 ['dba463','88a9b0','4d7678','edf1ea','d6ddcb'],
 ['deb780','cb8158','638273','f7ebda','e4ccac'],
 ['987052','78928c','e5ab68','e6eee9','cdd9d2'],
 ['f2ebdb','92a7c0','c38a55','eff0f5','d7d7dc'],
 ['ae774f','cba568','855238','faf0df','e5d7b8'],
 ['c08751','91a079','c47449','eff1e4','d9dcbc'],
 ['c89361','829eaf','b76843','eee8df','e2d4c4'],
 ['e6c9ab','d59a88','ab674c','f7ede9','e7d2c7'],
 ['e1b67c','7b9d89','dcaa68','eef1e9','cfdcc8'],
 ['c1aa91','9f98ac','cd8c62','f4efed','e8d4cd']
 ];
 const n=stock.indexOf(p), variant=n%hues.length;
 let [wood,cover,accent,bg,rug]=hues[variant].map(h=>'#'+h);
 if(p.art==='iron')wood='#50564f';
 if(p.art==='white')wood='#eae0ce';
 if(p.art==='carve')wood='#8e5338';
 const tint=(hex,delta)=>'#'+[1,3,5].map(i=>Math.min(255,Math.max(0,parseInt(hex.slice(i,i+2),16)+delta)).toString(16).padStart(2,'0')).join('');
 const rect=(x,y,w,h,r,f,a='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${a}/>`;
 const shape=(d,f,a='')=>`<path d="${d}" fill="${f}" ${a}/>`;
 const stroke=(d,c,w=1,o=1)=>shape(d,'none',`stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"`);
 const group=(t,s)=>`<g transform="${t}">${s}</g>`;
 const oval=(x,y,a,b,f,attr='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${attr}/>`;
 const rep=(m,fn)=>Array.from({length:m},(_,j)=>fn(j)).join('');
 const url=s=>'url(#'+id+s+')';
 const grad=(k,a,b,hor=false)=>`<linearGradient id="${id+k}" x2="${hor?1:0}" y2="${hor?0:1}"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
 let defs=grad('sky',bg,tint(bg,-7))+grad('plank',tint(wood,21),tint(wood,-15))+grad('cloth',tint(cover,18),tint(cover,-6),true)+grad('accent',tint(accent,16),tint(accent,-11))+grad('white','#fffef5','#e9e2d4')+grad('shadow','#66534222','#66534200');
 const pillow=(x,y,w,h,f,tilt=0)=>group(`translate(${x} ${y}) rotate(${tilt}) scale(${w/50} ${h/23})`,
   shape('M4 5Q22 2 48 4L51 24Q26 29 1 24Z','#503e3729')+
   shape('M1 0Q24 2 48 0Q52 9 49 21Q25 26 0 22Q3 9 1 0',f)+
   shape('M2 20Q27 22 46 18Q48 7 47 3L49 1Q52 9 49 21Q25 26 0 22Z','#80634a21')+
   stroke('M4 3Q21 5 44 2M4 7l4 2m35 8 4-4','#ffffff',1.3,.5));
 const plant=(x,y,s=1)=>group(`translate(${x} ${y}) scale(${s})`,oval(2,0,19,4,'#70502e19')+
   stroke('M0-17Q-6-36-17-43M0-14Q2-41 8-53M0-15Q1-31 16-37M0-13Q0-31 -4-62','#658065',1.3)+
   shape('M-3-43C-14-50-11-64-4-71Q6-57-3-43M3-32Q1-56 18-61Q19-43 3-32M7-25Q14-43 28-39Q24-24 7-25','#789672')+
   shape('M-8-32Q-26-31-27-53Q-10-49-8-32M-2-20Q-15-36-26-30Q-18-17-2-20M8-20Q12-34 26-24Q20-16 8-20','#416f58')+
   stroke('M-9-34l-11-10m27 6 6-13M-3-46l-1-14','#adc194',.9,.7)+
   shape('M-11-18h22L8-1Q0 3-8-1Z','#c68155')+rect(-12,-19,24,4,1.3,'#e8ad7c')+stroke('M-7-13l1 10m3-10v10','#f3bc8e',1.4,.8));
 const lamp=(x,y,s=1)=>group(`translate(${x} ${y}) scale(${s})`,oval(1,0,16,3,'#6a423126')+rect(-1,-19,2,18,1,'#936c46')+oval(0,-1,7,1.9,'#a0774e')+shape('M-7-28h14l5 14h-24Z','#edbc78')+shape('M-5-28h5v14h-8Z','#ffdd9e')+oval(0,-14,12,2,'#ffe9ba'));
 const chest=(x,y,s,drawer=2)=>group(`translate(${x} ${y}) scale(${s})`, oval(0,0,27,3,'#6343321a')+
    rect(-16,-8,3,8,.5,tint(wood,-38))+rect(8,-9,3,9,.5,tint(wood,-38))+rect(17,-12,3,8,.5,tint(wood,-38))+
    shape('M-18-30H12V-4H-18Z',tint(wood,-24))+shape('M12-30L22-34V-10L12-4Z',tint(wood,-39))+
    shape('M-18-30L-8-34H22L12-30Z',tint(wood,23))+rep(drawer,k=>rect(-17,-29+k*24/drawer,28,24/drawer-1,.6,url('plank'))+oval(-3,-29+(k+.5)*24/drawer,1.3,.9,tint(wood,-64))));
 let env=rect(0,0,320,180,0,url('sky'))+shape('M0 0H96L0 136ZM108 0H137L0 170V153Z','#fff','opacity=".24"');
 let sceneObj='';
 if(p.art==='other'){
  const icons=['fridge','wash','hood','sink','shower','cabinet','wc','wash'];
  sceneObj=oval(160,150,77,10,rug)+group('translate(102,27) scale(4.9)',`<g stroke="#3f705d" stroke-width=".85" stroke-linejoin="round" stroke-linecap="round" fill="#fffdf7">${paths[icons[p.key-200]]}</g>`)+plant(249,147,.8);
 }else if(p.art==='cab'){
  sceneObj=oval(160,148,104,17,rug)+plant(85,140,1.35)+chest(161,151,3,p.feature.includes('三')?3:2)+lamp(166,51,1.2);
 }else if(p.art==='sofa'){
  sceneObj=oval(159,143,124,15,rug)+plant(45,129,1.22)+rect(80,121,9,21,3,wood)+rect(235,121,9,21,3,wood)+rect(67,47,184,70,18,tint(cover,-20))+rect(60,92,200,41,16,tint(cover,-15))+
  rep(2,i=>rect(80+80*i,47,79,54,12,url('cloth'))+rect(78+81*i,92,81,25,8,tint(cover,19)))+pillow(96,61,30,32,url('white'),9)+pillow(187,68,34,30,url('accent'),-12)+rect(57,75,25,54,12,url('cloth'))+rect(239,75,25,54,12,url('cloth'));
 }else{
  const bed=p.art!=='mat', w=p.size[0]<=1350?115:140, d=122,x0=122+(140-w)/2,y0=82;
  const pt=(x,y,z)=>[x0+x-.69*y, y0+.155*x+.404*y-z];
  const face=(x,y,z,t)=>group(`matrix(1 .155 0 1 ${pt(x,y,z).join(' ')})`,t);
  const side=(x,y,z,t)=>group(`matrix(.69 -.404 0 1 ${pt(x,y,z).join(' ')})`,t);
  const top=(x,y,z,t)=>group(`matrix(1 .155 -.69 .404 ${pt(x,y,z).join(' ')})`,t);
  const plank=url('plank'), shade=tint(wood,-34);
  const base=p.art==='carve'||p.art==='white'||p.art==='puff';
  const thick=p.art==='puff'||p.art==='pad',foot=base?2:10;
  let room=top(-17,19,0,rect(0,0,w+34,d-1,14,rug)+rect(5,5,w+24,d-11,11,'none','stroke="#fff" stroke-width="1.7" opacity=".48"'))+top(-7,8,0,rect(0,0,w+16,d,13,'#50372312')+rect(5,1,w+6,d-4,8,'#50372320'));
  if(n%3===0)room+=chest(80,90,.96)+lamp(76,58,1)+plant(281,112,.82);
  if(n%3===1)room+=plant(74,97,1.13)+chest(272,117,.93)+lamp(274,86,.86);
  if(n%3===2)room+=plant(70,100,.84)+chest(267,111,.88)+shape('M262 82L263 72H272L273 82Z','#c98a5e')+stroke('M267 74L263 58M268 73L276 58','#67876b',1.5)+oval(262,58,4,5,accent)+oval(276,58,3,4,'#f6b45a');
  if(bed){
   for(const [x,y] of [[3,5],[w-8,6],[4,d-5],[w-9,d-5]])room+=face(x,y,16,rect(0,0,6,17,1,shade)+rect(0,1,2,16,.8,wood));
   let head='',h=thick?69:p.art==='carve'?72:65;
   if(p.art==='iron'){
    head=stroke(`M1 59V20Q${w/2} -15 ${w-1} 20V59M4 34H${w-4}`,wood,3)+rep(9,i=>stroke(`M${14+i*14} ${16-9*Math.sin(i*Math.PI/8)}v39`,wood,2))+oval(1,13,3,3,'#d19c57')+oval(w-1,13,3,3,'#d19c57');
   }else if(thick){
    const cnt=p.art==='puff'?6:2;
    head=rect(-4,2,w+7,h-9,10,shade)+rect(-1,0,w+4,h-10,9,tint(wood,-20))+rep(cnt,i=>rect(i*w/cnt,0,w/cnt-.7,h-16,8,plank)+stroke(`M${i*w/cnt+3} 17v-6q0-8 7-8`,tint(wood,40),1.4,.8));
   }else{
    head=rect(-3,1,w+5,h-9,2,shade)+rect(0,0,w+2,h-10,2,plank)+rect(-2,-1,w+5,4,1,tint(wood,15));
    if(p.art==='bars')head=rect(0,0,w,6,2,plank)+rect(0,0,6,h,1,plank)+rect(w-6,0,6,h,1,plank)+rep(11,j=>rect(8+j*(w-18)/11,4,6,46,1,plank));
    if(p.art==='panel'||p.art==='white')head+=rep(2,i=>stroke(`M4 ${13+i*13}h${w-6}`,shade,.8,.47));
    if(p.art==='shelf')head+=rect(5,6,w-10,17,1.5,shade)+rect(5,5,w-10,2,1,'#ffdc8b')+rep(5,j=>rect(10+5*j,9+j%2*3,4,14-j%2*3,.5,['#f4dcc1','#9dbaac','#94614c'][j%3]))+rect(w/2,5,3,19,.2,wood);
    if(p.art==='carve')head+=shape(`M4 5Q${w/2} -14 ${w-4} 5L${w-4} 15H4Z`,wood)+rect(8,6,w-16,25,2,'none',`stroke="${tint(wood,35)}" stroke-width="2"`)+rep(7,j=>stroke(`M${16+j*(w-32)/6} 17l5-5 5 5-5 5-5-5`,'#ce9462',1.5));
   }
   room+=face(0,1,h,head);
   room+=top(-3,0,23,rect(0,0,w+6,d+3,3,tint(wood,9)))+side(w+3,d+3,23,rect(0,0,d+2,23-foot,1,shade))+face(-3,d+3,23,rect(0,0,w+6,23-foot,2,plank));
   if(base||p.feature.includes('储物'))room+=face(-3,d+3,22,stroke(`M${(w+6)/2} 1v${21-foot}`,shade,1.2,.62));
  }
  const z=bed?35:31;
  room+=side(w,d,z,rect(0,0,d-4,bed?12:24,3,'#dbd5c9'))+face(0,d,z,rect(0,0,w,bed?12:24,3,url('white')))+top(0,3,z,rect(0,0,w,d-3,5,'#fffaf0'));
  if(!bed)room+=top(0,3,z,rect(5,5,w-10,d-13,5,'none',`stroke="${cover}" stroke-width="2"`)+rep(8,i=>rep(7,j=>oval(14+17*j,13+13*i,1.9,1.9,cover))))+face(0,d,z-8,rect(0,0,w,6,1,cover))+side(w,d,z-8,rect(0,0,d-4,6,1,cover));
  if(bed){
   const start=40+n%3*4, end=d-10;
   room+=face(7,19,52,pillow(0,0,w/2-6,21,url('white'),-4)+pillow(w/2-1,-1,w/2-6,21,url('white'),-1));
   room+=top(-2,start,z+2,rect(0,0,w+3,end-start,4,url('cloth')))+side(w+1,end,z+2,rect(0,0,end-start,17,2,tint(cover,-24)))+face(-2,end,z+2,rect(0,0,w+3,3,1,tint(cover,-16)));
   room+=face(12,30,54,pillow(0,1,27,20,url('accent'),7)+pillow(w-54,1,26,21,n%2?url('accent'):url('cloth'),-7));
   room+=top(-3,start-3,z+3,rect(0,0,w+6,14,3,tint(cover,37))+stroke(`M1 13h${w+4}`,'#fffffa',1.3,.6))+side(w+3,start+11,z+3,rect(0,0,14,15,2,tint(cover,5)));
   if(n%3===1)room+=top(-2,start+16,z+2,rep(12,i=>stroke(`M${4+i*(w-6)/12} 0v${end-start-17}`,'#fff',1.1,.35)));
   const ty=n%2?86:82, stripe=n%4===1?accent:n%3===0?'#f7e5bf':'#fff7e4';
   room+=top(-4,ty,z+3,rect(0,0,w+7,22,1,stripe)+rep(3,j=>stroke(`M1 ${4+j*6}h${w+5}`,n%4===1?'#fff7e4':accent,1.5,.7)))+side(w+3,ty+22,z+3,rect(0,0,22,23,1,tint(stripe,-20))+rep(3,j=>stroke(`M${4+j*6} 0v22`,n%4===1?'#fff7e4':accent,1.6,.85))+rep(9,j=>stroke(`M${1+j*2.5} 22v3`,tint(stripe,-35),1.3,.9)));
   room+=face(-2,end+4,34,stroke(`M7 1H${w-6}`,'#c6bdaf',.75,.56));
  }
  sceneObj=group(n%4===1||n%4===2?'translate(320 0) scale(-1 1)':'translate(0 0)',room);
 }
 return `<svg aria-hidden="true" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice"><defs>${defs}</defs>${env}${sceneObj}</svg>`;
}
