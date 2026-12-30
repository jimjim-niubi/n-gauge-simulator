
const $=id=>document.getElementById(id),cv=$('cv'),ctx=cv.getContext('2d'),dlg=$('modal');
const esc=t=>String(t).replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';');
const fmt=(n,d=4)=>Number(n.toFixed(d))+'', mm=n=>fmt(n)+' mm';
let s=preset('high'),stock={},report,chosen=null,kind='全部',tool='pick',addID='',anchor=null,measureEnd=null,ghost=null;
let scale=1,fitScale=1,dx=0,dy=0,ww,hh,dpr,drag=null,grid=true,snap=true,solo=false,labels=false,level=0,sign=1,angle=0;
let playing=false,distance=0,previous=0,handle=0,toastTimer;
let fillPreview=[],favorites=new Set(),inStockOnly=false;
const undo=[],redo=[],baseIDs=new Set(Object.keys(catalog));
function toast(t,timeout=2800){
 clearTimeout(toastTimer);$('tip').textContent=t;$('tip').hidden=false;
 toastTimer=setTimeout(()=>$('tip').hidden=true,timeout);
}
function info(c){return c.w?((c.approx?'约 ':'')+[c.w,c.d,...(c.h&&!['store','shops'].includes(c.id)?[c.h]:[])].join(' × ')+' mm'):c.branch?(c.approx?'估算 ':'')+c.l+' mm · R'+(c.br||541)+' / '+(c.ba||15)+'°':c.cross?(c.approx?'估算 ':'')+c.l+' × '+c.cross+' mm · '+Math.abs(c.ca)+'°':c.r?'R'+(c.r+(c.g||0)/2)+(c.g?'/'+(c.r-c.g/2):'')+' · '+c.a+'°':mm(c.l)+(c.g?' · 间距 '+c.g:'')}
function show(g){return !solo||g.p.z===level}
function resize(fit=false){
 const oldW=ww,oldH=hh;
 if(!ww||!hh)fit=true;
 const rect=cv.getBoundingClientRect();ww=rect.width;hh=rect.height;dpr=Math.min(devicePixelRatio||1,2);
 cv.width=ww*dpr;cv.height=hh*dpr;fitScale=Math.max(.00001,Math.min(Math.max(1,ww-86)/s.W,Math.max(hh*.55,hh-140)/s.H));
 if(fit){scale=fitScale;dx=(ww-s.W*scale)/2;dy=(hh-s.H*scale)/2+8}else{dx+=(ww-oldW)/2;dy+=(hh-oldH)/2}
 draw();
}
function zoom(f,x=ww/2,y=hh/2){
 const next=Math.max(fitScale*.2,Math.min(160,scale*f));
 dx=x-(x-dx)*next/scale;dy=y-(y-dy)*next/scale;scale=next;draw()
}
function center(v,k){scale=k;dx=ww/2-v.x*scale;dy=hh/2-v.y*scale;draw()}
function path(a,color,width,dash=[]){
 ctx.beginPath();for(const v of a)ctx.lineTo(v.x,v.y);
 ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);
}
function dot(v,r,color){
 ctx.fillStyle=color;ctx.beginPath();ctx.arc(v.x,v.y,r,0,2*Math.PI);ctx.fill();
}
function rectangle(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
function caption(x,y,t,col='#475e56',size=11){
 ctx.fillStyle=col;ctx.font='500 '+size/scale+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,x,y);
}
function building(g){
 const {c,p}=g,{w,d,style}=c;
 ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a*rad);ctx.translate(-w/2,-d/2);
 rectangle(0,0,w,d,'#dfe4d9');
 if(style==='pier'){
  const gate=c.opening?(p.opening??c.opening):0;
  rectangle(0,0,w,d,'#d0d0c7');
  if(gate){rectangle((w-gate)/2,0,gate,d,'#a5bbc7');rectangle((w-gate)/2,2,gate,d-4,'#f7f7ec')}
  for(const x of [0,(w+gate)/2])rectangle(x,0,(w-gate)/2,d,'#6c7774');
 }else if(style==='road'){
  rectangle(0,4,w,d-8,'#9ca8a8');path([{x:0,y:d/2},{x:w,y:d/2}],'white',1.8,[10,9]);
  for(let i=0;i<3;i++)rectangle(w*.8+5*i,7,2,d-14,'#e7eced');
 }else if(style==='platform'||style==='display'){
  rectangle(0,0,w,d,style==='display'?'#c6cfc7':'#dcaf57');
  rectangle(2,3,w-4,d-6,'#eae5d6');rectangle(.16*w,.18*d,.68*w,.64*d,'#758e97');
  for(let i=.17*w;i<w*.83;i+=32)rectangle(i,.18*d,1,.64*d,'#bacbd0');
  rectangle(.16*w,.47*d,.68*w,d*.06,'#aec2c6');
 }else if(style==='park'){
  rectangle(0,0,w,d,'#cbdcbc');
  for(let i=0;i<10;i++)dot({x:16+i%5*25,y:18+Math.floor(i/5)*38+6*cos(i*54)},11+(i%3),['#568673','#79aa7b','#91b48a'][i%3]);
 }else{
  const color=({house:'#bf7759',hall:'#427878',tower:'#8394a5',shed:'#687583',shop:'#c08a5d',diner:'#c36e55'})[style]||'#769494';
  const l=w*.09,t=d*.1,b=w*.82,h=d*(style==='shop'||style==='diner'?.54:.76);
  rectangle(l+3,t+4,b,h,'#b5bcb2');rectangle(l,t,b,h,color);rectangle(l+2,t+2,b-4,h*.4,'#ffffff23');
  if(style==='tower'||style==='hall'){rectangle(l+4,t+4,b-8,h-8,'#b2c1c4');rectangle(w*.25,d*.24,w*.28,h*.42,color);rectangle(w*.58,d*.25,w*.15,h*.17,'#e4e7e2')}
  else rectangle(l,t+h*.45,b,1.8,'#ffffff85');
  if(style==='shop'||style==='diner')for(let i=w*.17;i<w*.95;i+=14)rectangle(i,.75*d,1,d*.21,'white');
  if(style==='house')dot({x:w*.13,y:d*.82},9,'#669673');
 }
 ctx.lineWidth=1/scale;ctx.strokeStyle='#253e302b';ctx.strokeRect(0,0,w,d);ctx.restore();
}
function rail(g){
 const hi=g.p.z,selected=chosen===g.p||ghost===g.p;
 const tone=selected?'#e66725':hi?'#23679d':'#166e60',u=1/scale;
 if(hi)for(const pts of g.paths)path(pts,'#c4d7e8',29);
 for(const pts of [...g.paths].sort((a,b)=>Number(g.edges.some(e=>e.pts===a))-Number(g.edges.some(e=>e.pts===b)))){
  const inactive=(g.c.px||g.c.branch)&&!g.edges.some(e=>e.pts===pts);
  const color=inactive?'#a6afa7':tone;
  path(pts,g.c.src==='wide'?'#c5d2cd':hi?'#b2cde0':'#cbd5ca',Math.max(g.c.src==='wide'?37:18.5,u*3));
  if(scale>.7){
   path(pts,'#82948e',14,[2,4]);
   path(pts,color,11.5);path(pts,hi?'#cadcea':'#d5e0d8',9);
  }else path(pts,color,Math.max(u*1.6,8));
  if(selected)path(pts,'#fa8b30',3*u);
 }
 if(scale>.21)for(const q of g.ports)path([tr(q,0,-8),tr(q,0,8)],'#ffffff',u*1.1);
}
function renderCars(loop,i){
 const dir=i%2?1:-1,n=Math.max(1,Math.min(5,Math.floor(loop.length/155)));
 for(let j=0;j<n;j++){
  const q=locate(loop,dir*(distance+i*825-j*120)+400);
  ctx.save();ctx.translate(q.x,q.y);ctx.rotate((q.a+(dir<0?180:0))*rad);
  const color=['#c34635','#ee9f31','#385baa','#008770'][i%4];
  ctx.beginPath();ctx.roundRect(-57,-10,114,20,j===0?[3,10,10,3]:3);ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='#263f46';ctx.lineWidth=1.5;ctx.stroke();
  rectangle(-46,-6,83,12,'#f4f6f2');rectangle(-19,-4,32,8,'#c4cecb');if(!j)rectangle(40,-7,8,14,'#263f46');ctx.restore()
 }
}
function draw(){
 if(!report||!ww)return;
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,ww,hh);
 ctx.translate(dx,dy);ctx.scale(scale,scale);const u=1/scale;
 const step=[.5,1,2,5,10,20,50,100,200,500,1000,2000,5000,10000,20000,50000].find(n=>n*scale>=27)||100000;
 rectangle(4*u,6*u,s.W,s.H,'#1d3a3012');rectangle(0,0,s.W,s.H,'#fffef9');
 ctx.strokeStyle='#a7b8ad';ctx.lineWidth=u;ctx.strokeRect(0,0,s.W,s.H);
 if(grid)for(let j=0;j<2;j++){
  const start=Math.max(0,Math.floor(-(j?dy:dx)*u/step)),last=Math.min(j?s.H:s.W,((j?hh:ww)-(j?dy:dx))*u);
  for(let i=start;i*step<=last;i++){
   const t=i*step;
   if(i)path(j?[{x:0,y:t},{x:s.W,y:t}]:[{y:0,x:t},{y:s.H,x:t}],i%5?'#e9ede6':'#d4ddd6',u*.85);
   if(!(i%2))caption(j?-20*u:t,j?t:-13*u,t,'#667c74',10);
  }
 }
 const parts=report.parts.filter(g=>show(g)&&g.p!==drag?.moving);
 if(ghost)parts.push(geometry(ghost));
 for(const z of [0,1]){
  const layer=parts.filter(g=>g.p.z===z);
  for(const g of layer)if(g.box)building(g);
  for(const g of layer)if(!g.box)rail(g);
  if(playing||distance)report.loops.forEach((l,i)=>{if(l.z===z&&(!solo||z===level))renderCars(l,i)});
 }
 for(const g of parts){
  const sel=g.p===chosen||g.p===ghost,bad=report.off.includes(g)||report.overlap.includes(g);
  if(g.box&&(sel||bad))path([...g.box,g.box[0]],sel?'#ea702c':'#b43820',2.5*u);
  if(bad&&!g.box)for(const pts of g.paths)path(pts,'#cc4636',2*u);
  if(sel)for(const q of g.ports){dot(q,5*u,'#ed742e');dot(q,2.5*u,'white')}
  if(labels&&scale>.23||sel){
   const a=g.paths[0],v=g.box?g.p:a.length>2?a[Math.floor(a.length/2)]:tr(g.p,g.c.l/2,0);
   const txt=g.c.name,tw=(txt.length*9+18)*u;
   rectangle(v.x-tw/2,v.y-30*u,tw,18*u,sel?'#ab4615':'#224840de');caption(v.x,v.y-21*u,txt,'white')
  }
 }
 overlay(u,parts); if(!drag?.moving)for(const v of report.open)if(show(v.g)){dot(v,4*u,'#cf5131');dot(v,2*u,'white')}
 for(const r of report.residuals)if(show(r.a.g))dot(r.a,4*u,'#ec9c18');
 if(anchor){dot(anchor,5*u,'#943ab1');if(measureEnd){path([anchor,measureEnd],'#943ab1',2*u,[4*u,3*u]);dot(measureEnd,5*u,'#943ab1')}}
 $('meter').textContent=Math.round(scale/fitScale*100)+'%';
 $('badge').textContent=s.W+' × '+s.H+' mm'+(grid?'   ·   每格 '+step+' mm':'')+'   ·   '+s.items.length+' 件';
}
function frame(now){
 if(!playing)return;
 distance+=Math.min((now-previous)/1000,.1)*Number($('speed').value);previous=now;draw();handle=requestAnimationFrame(frame);
}
function play(v){
 playing=v&&!!report.loops.length;cancelAnimationFrame(handle);$('play').textContent=playing?'Ⅱ 暂停':'▶ 试跑';
 if(playing){previous=performance.now();handle=requestAnimationFrame(frame)}else if(v)toast('还没有闭合路线，请检查红色端点')
}


function source(c){return sources[c.src]?`<a target="_blank" rel="noopener" href="${sources[c.src]}">规格来源 ↗</a>`:'自定尺寸'}
function icon(c){
 const svg= c.style==='pier'?'<path fill="#687975" d="M5 9H45V15H41V31H34V15H16V31H9V15H5Z"/>':
 c.bridge?'<path d="M3 25H47M4 25L14 10L25 25L36 10L46 25M14 10H36" fill="none" stroke="#ae6438" stroke-width="3"/>':
 c.cross?'<path d="M3 28L47 8M3 8L47 28" fill="none" stroke="#0c7163" stroke-width="3"/>':c.w?'<rect x="9" y="11" width="32" height="19" rx="1" fill="#c6d1c3"/><path d="M8 13L24 5L41 13V21H8Z" fill="#bc795a"/><path d="M14 25H35" stroke="#466e64" stroke-width="4" stroke-dasharray="5 3"/>':
 '<path d="'+(c.r?'M5 29Q14 6 44 6':'M4 18H46')+(c.g?(c.r?' M16 32Q24 17 45 17':' M4 28H46'):'')+(c.branch?' M4 18Q26 18 46 5':c.px?' M4 18L46 28 M4 28L46 18':'')+'" fill="none" stroke="'+(c.brand===K?'#26669d':'#0c7163')+'" stroke-width="4"/>';
 return '<svg width="49" height="36" viewBox="0 0 50 36">'+svg+'</svg>';
}
function library(){
 const q=$('search').value.trim().toLowerCase(),brand=$('brand').value;
 const matches=Object.values(catalog).filter(c=>(!favoriteOnly||favorites.has(c.id))&&(!inStockOnly||stock[c.id]>0)&&(!q||[c.name,c.id,c.sku,c.brand,info(c)].join(' ').toLowerCase().includes(q))&&(!brand||brand===c.brand||brand==='自定义'&&c.custom)&&(kind==='全部'||kind===category(c)||kind==='桥梁'&&(c.bridge||c.high||c.style==='pier')||kind==='实测'&&c.custom));
 $('total').textContent=matches.length+' / '+Object.keys(catalog).length;
 $('tabs').innerHTML=['全部','直轨','弯轨','复线','道岔','场景','桥梁','实测'].map(k=>`<button class="${k===kind?'on':''}">${k}</button>`).join('');
 $('list').innerHTML=matches.map(c=>`<button class="card ${addID===c.id?'on':''}" data-id="${esc(c.id)}">${icon(c)}<span><b>${favorites.has(c.id)?'★ ':''}${esc(c.name)}</b><small>${esc(c.brand)} ${esc(c.sku||'')}<br>${info(c)}</small>${stock[c.id]?'<i>库存 '+stock[c.id]+' 件</i>':''}</span></button>`).join('')||(brand==='长鸣'?'<p class="help">长鸣零件待实测。点下方「添加实测零件」输入实物长度或半径，即可在此使用。</p>':'<p class="help">暂无匹配项，请重置筛选或添加实测零件。</p>');
}
function inspect(){
 const el=$('ins');
 $('activeMode').textContent=({fill:'自动补轨',pick:chosen?'编辑零件':'选择与移动',ruler:'测量',add:'连续铺设'})[tool];
 $('how').textContent=({fill:'点两个红色开口，预览后确认。',pick:'拖动零件或空白区域，滚轮缩放。',ruler:'依次点取起点和终点。',add:'R 旋转，F 换弯向，Esc 完成。'})[tool];
 const cfg=config(s);
 $('rulesHint').textContent='最小 R'+cfg.minR+' · 坡度 ≤ '+cfg.grade+'% · 净高 ≥ '+mm(cfg.height+cfg.margin);
 if(tool==='fill'){fillPanel(el);return}
 if(tool==='ruler'){
  if(!anchor||!measureEnd){el.textContent=anchor?'再点一个端点或空白位置':'依次点击两个轨道端点。紫色虚线显示间距，按 Esc 退出。';return}
  const m=measure(anchor,measureEnd),axis=anchor.g&&measureEnd.g;
  const fill=axis&&compatible(anchor.g,measureEnd.g)&&m.x>0&&Math.abs(m.a)<1e-7&&Math.abs(m.y)<1e-7&&exactFill(m.x,anchor.g.c.brand);
  el.innerHTML=`<b>间距 ${mm(m.d)}</b> ${axis?'沿首端方向 '+(m.x< -1e-7?'重叠 ':'留白 ')+mm(Math.abs(m.x))+' · 横偏 '+mm(m.y)+' · 对接角差 '+fmt(m.a)+'°':''} ${fill?'｜直轨参考 '+fill:''} <button id="resetM">重测</button>`;
  $('resetM').onclick=()=>{anchor=measureEnd=null;inspect();draw()};return
 }
 const c=catalog[addID||chosen?.id];
 if(!c){
  el.innerHTML='<b>地面 <span style="color:#197a69">━</span>　高架 <span style="color:#23679d">━</span></b><span class="grow">从左侧选件，再点击画布铺设。</span><button id="calc">配轨计算</button>';
  $('calc').onclick=calculator;return
 }
 const p=chosen;
 el.innerHTML=`<span><b>${esc(c.name)}</b>　${info(c)} <small>${esc(c.brand)} ${esc(c.sku||'')} · ${source(c)}</small></span>${p?['x','y','a'].map((v,i)=>`<label>${['X','Y','角度'][i]} <input type="number" step="any" data-field="${v}" value="${fmt(p[v],8)}"></label>`).join(''):'<small>点击放置 · 可连续铺设 · '+fmt(angle)+'°</small>'}
 <button id="rot">旋转 15°</button>${c.r?'<button id="flip">弯向 '+((p?p.sign:sign)>0?'右':'左')+'</button>':''}
 ${p?(c.px||c.branch?'<button id="switch">切换道岔</button>':'')+'<button id="copy">复制</button><button id="raise">'+(p.z?'降到地面':'升到高架')+'</button><button id="del" class="bad">删除</button>':'<button id="stop">完成</button>'}`;
 decorateSelection(c,p,el); for(const b of el.querySelectorAll('input'))b.onchange=()=>{if(b.value!==''&&Math.abs(+b.value)<1e6)edit(()=>p[b.dataset.field]=+b.value);else inspect()};
 $('rot').onclick=()=>rotate(15);
 if($('flip'))$('flip').onclick=flip;
 if(p){
  $('copy').onclick=()=>edit(()=>{chosen={...p,x:p.x+30,y:p.y+30};s.items.push(chosen)});
  $('del').onclick=remove;
  $('raise').onclick=()=>edit(()=>{p.z=1-p.z;delete p.h0;delete p.h1;level=p.z;$('layer').value=level});
  if(!c.w&&!c.px&&!c.branch&&!c.cross){
   const more=document.createElement('button');more.textContent='连续延伸';el.appendChild(more);
   more.onclick=()=>{
    modal('沿末端延伸',number('count','追加同型零件数',1,500)+'<p>沿当前零件的前进方向铺设。已有相邻轨道也会继续铺设，请留意重叠。</p><button id="extend" class="primary">铺设</button>');
    $('count').step=1;
    $('extend').onclick=()=>{
     if(!valid())return;
     edit(()=>{for(let i=0;i<+$('count').value;i++){
      const end=lane(chosen,c.r,c.a,c.l,0).at(-1);
      const h=heights(chosen,config(s))[1];chosen=item(p.id,end.x,end.y,end.a,p.z,p.sign);if(h!==(p.z?config(s).upper:0))chosen.h0=h;s.items.push(chosen)
     }});
     dlg.close()
    }
   }
  }
  if($('switch'))$('switch').onclick=()=>edit(()=>p.switch=!p.switch)
 }else $('stop').onclick=()=>mode('pick');
}
function mode(t,id=''){
 tool=t;addID=id;fillPreview=[];focusRisk=null;$('fill').classList.toggle('on',t==='fill');chosen=ghost=anchor=measureEnd=null;angle=0;sign=1;
 $('ruler').classList.toggle('on',t==='ruler');$('pick').classList.toggle('on',t==='pick');
 cv.style.cursor=t==='pick'?'default':'crosshair';
 library();inspect();draw()
}
function rotate(a){if(chosen)edit(()=>chosen.a=mod(chosen.a+a,360));else{angle=mod(angle+a,360);if(ghost)ghost.a=angle;inspect();draw()}}
function flip(){if(chosen)edit(()=>chosen.sign*=-1);else{sign*=-1;if(ghost)ghost.sign=sign;inspect();draw()}}
function remove(){if(chosen)edit(()=>{s.items.splice(s.items.indexOf(chosen),1);chosen=null})}
function persist(){
 try{localStorage.setItem('railplan.1',JSON.stringify({s,stock,favorites:[...favorites]}));$('status').textContent='已存本机'}catch{$('status').textContent='请导出备份'}
}
function update(){
 play(false);distance=0;focusRisk=null;report=analyze(s);
 $('checks').textContent=report.loops.length+' 条环线 · '+report.open.length+' 开口 · '+report.residuals.length+' 微差 · '+(report.off.length+report.alerts.length)+' 提示 ›';
 $('checks').className=report.open.length||report.off.length||report.alerts.length?'bad':'';
 $('undo').disabled=!undo.length;$('redo').disabled=!redo.length;
 inspect();draw();persist()
}
function snapshot(){return JSON.stringify(s)}
function remember(t){undo.push(t);if(undo.length>60)undo.shift();redo.length=0}
function edit(fn){remember(snapshot());fn();update()}
function restore(from,to){
 if(!from.length)return;
 to.push(snapshot());const data=JSON.parse(from.pop()),fit=data.W!==s.W||data.H!==s.H;
 install(data);if(fit)resize(true);
}
function install(data){
 for(const k of Object.keys(catalog))if(!baseIDs.has(k))delete catalog[k];
 s=data;for(const c of s.custom)catalog[c.id]=c;
 drag=null;mode('pick');update()
}
function pos(e){const r=cv.getBoundingClientRect();return {x:(e.clientX-r.left-dx)/scale,y:(e.clientY-r.top-dy)/scale,a:0}}
function hit(v){
 let best=Infinity,g;
 for(const m of report.parts)if(show(m)){
  const q=local(m.p,v);
  if(m.box){
   if(Math.abs(q.x)<=m.c.w/2&&Math.abs(q.y)<=m.c.d/2&&best>=1000){g=m;best=1000}
  }else for(const path of m.paths)for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i],x=b.x-a.x,y=b.y-a.y;
   const f=Math.min(1,Math.max(0,((v.x-a.x)*x+(v.y-a.y)*y)/(x*x+y*y||1)));
   const d=dist(v,{x:a.x+x*f,y:a.y+y*f});
   if(d<best&&d<Math.max(10,6/scale)){best=d;g=m}
  }
 }
 return g?.p;
}
function magnet(p,e){
 if(snap&&!e.altKey){
  const options=report.ports.filter(v=>v.g.p!==drag?.moving&&(!v.peer||v.peer.g.p===drag?.moving)).map(v=>({p:v.g.p,c:v.g.c,ports:[v]}));
  projectSnap(p,options,Math.min(60,15/scale))
 }
 return p
}
function preview(e){const v=pos(e);return magnet(item(addID,v.x,v.y,angle,level,sign),e)}
function atPort(e){const v=pos(e);return closest(v,report.ports.filter(a=>show(a.g)),13/scale)||v}
cv.onpointerdown=e=>{
 if(e.button===2){mode('pick');return}
 cv.setPointerCapture(e.pointerId);
 const v=pos(e);
 if(e.button!==1&&tool==='fill'){
  const q=closest(v,report.open.filter(a=>show(a.g)),Math.max(2,19/scale));
  if(!q){toast('请点击红色开口，拖动空白区可平移。');drag={p:null,a:e.clientX,b:e.clientY,dx,dy};return}
  if(!anchor||measureEnd){anchor=q;measureEnd=null;fillPreview=[]}else measureEnd=q;
  inspect();draw();return
 }
 if(e.button!==1&&tool==='ruler'){
  if(measureEnd){anchor=measureEnd=null}
  if(anchor)measureEnd=atPort(e);else anchor=atPort(e);inspect();draw();return
 }
 if(e.button!==1&&tool==='add'){
  const p=preview(e);ghost=null;edit(()=>s.items.push(p));return
 }
 focusRisk=null;chosen=e.button===1?null:hit(v)||null;drag={moving:null,p:chosen,old:chosen&&{...chosen},a:e.clientX,b:e.clientY,dx,dy};
 inspect();draw()
};
cv.onpointermove=e=>{
 const v=pos(e);$('pos').textContent='X '+fmt(v.x,1)+'   Y '+fmt(v.y,1);
 if(drag){
  const x=e.clientX-drag.a,y=e.clientY-drag.b;
  if(drag.p&&Math.hypot(x,y)>2){
   drag.moving=drag.p;
   ghost=magnet({...drag.old,x:drag.old.x+x/scale,y:drag.old.y+y/scale},e);
  }else if(!drag.p){dx=drag.dx+x;dy=drag.dy+y}
  draw()
 }else if(tool==='add'){ghost=preview(e);draw()}
};
cv.onpointerup=()=>{const d=drag;drag=null;if(d?.moving&&ghost){const p=ghost;ghost=null;edit(()=>Object.assign(d.p,p))}else draw()};
cv.onpointercancel=()=>{drag=ghost=null;draw()};
cv.onpointerleave=()=>{if(!drag){ghost=null;draw()}};
cv.oncontextmenu=e=>e.preventDefault();
cv.onwheel=e=>{e.preventDefault();const r=cv.getBoundingClientRect();zoom(Math.exp(-e.deltaY*.002),e.clientX-r.left,e.clientY-r.top)};
$('list').onclick=e=>{
 const id=e.target.closest('button')?.dataset.id;if(!id)return;
 const c=catalog[id];if(c.high){level=1;$('layer').value=1}
 mode('add',id);$('aside').classList.remove('open')
};
$('settings').onclick=settingsDialog;
$('fill').onclick=()=>mode('fill');
$('showEnv').onclick=()=>{$('showEnv').classList.toggle('on',outlines=!outlines);draw()};
$('favs').onclick=()=>{$('favs').classList.toggle('on',favoriteOnly=!favoriteOnly);library()};
$('myKit').onclick=()=>{$('myKit').classList.toggle('on',inStockOnly=!inStockOnly);library()};
function resetLibrary(){
 $('brand').value=$('search').value='';kind='全部';favoriteOnly=inStockOnly=false;
 for(const id of ['favs','myKit'])$(id).classList.remove('on');library()
}
$('clear').onclick=resetLibrary;
$('tabs').onclick=e=>{if(e.target.tagName==='BUTTON'){kind=e.target.textContent;library()}};
$('search').oninput=$('brand').onchange=library;
$('library').onclick=()=>$('aside').classList.add('open');$('closeLib').onclick=()=>$('aside').classList.remove('open');
$('grid').onclick=()=>{$('grid').classList.toggle('on',grid=!grid);draw()};
$('snap').onclick=()=>{$('snap').classList.toggle('on',snap=!snap)};
$('solo').onclick=()=>{$('solo').classList.toggle('on',solo=!solo);mode('pick')};
$('labels').onclick=()=>{$('labels').classList.toggle('on',labels=!labels);draw()};
$('layer').onchange=()=>{level=+$('layer').value;draw()};
$('pick').onclick=()=>mode('pick');$('ruler').onclick=()=>mode('ruler');
$('play').onclick=()=>play(!playing);$('fit').onclick=()=>resize(true);
$('minus').onclick=()=>zoom(.75);$('plus').onclick=()=>zoom(4/3);
$('undo').onclick=()=>restore(undo,redo);$('redo').onclick=()=>restore(redo,undo);
window.onkeydown=e=>{
 if(dlg.open||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
 const k=e.key.toLowerCase();
 if(k==='escape'){mode('pick');$('aside').classList.remove('open')}
 else if(k==='delete'||k==='backspace')remove();
 else if(k==='r')rotate(e.shiftKey?-15:15);
 else if(k==='f'&&catalog[chosen?.id||addID]?.r)flip();
 else if((e.ctrlKey||e.metaKey)&&k==='z'){e.preventDefault();$(e.shiftKey?'redo':'undo').click()}
 else if(chosen&&k.startsWith('arrow')){
  e.preventDefault();const d=e.shiftKey?10:e.altKey?.1:1;
  edit(()=>{chosen.x+=d*((k==='arrowright')-(k==='arrowleft'));chosen.y+=d*((k==='arrowdown')-(k==='arrowup'))})
 }
};


function modal(title,html){
 dlg.innerHTML=`<div class="row"><h2>${title}</h2><div class="grow"></div><button id="close">关闭</button></div>${html}`;
 $('close').onclick=()=>dlg.close();if(!dlg.open)dlg.showModal()
}
function number(id,title,v,min=1,max=100000){return `<label>${title} <input id="${id}" type="number" step="any" min="${min}" max="${max}" value="${v}" required></label>`}
function valid(){return [...dlg.querySelectorAll('input')].every(e=>e.reportValidity())}
$('plans').onclick=()=>{
 modal('沙盘尺寸与示例',`<div class="row">${number('W','长度 mm',s.W,50)}${number('H','宽度 mm',s.H,50)}${number('tol','试跑容差 mm',s.tol??.3,0,1)}</div>
 <p>改尺寸时保留原坐标。容差只用于判定试跑是否连通，微差仍会标记。填 0 即严格模式。</p>
 <div class="row"><button class="primary" id="resize">应用尺寸与容差</button><button id="blank">新建空白图</button></div>
 <h2>载入示例</h2><p>替换当前画面，可撤销。建议先导出需保留的方案。</p>
 <div class="row" id="presets"><button data-p="bench">补轨与桥梁练习</button><button data-p="peco">PECO 双线</button><button data-p="basic">TOMIX 双线</button><button data-p="high">城市高架四线</button><button data-p="large">5.6 m 长编组</button><button data-p="kato">KATO 双线</button><button data-p="show">站区展示</button><button data-p="gap">140 mm 接缝测试</button></div>
 <button id="planCalc">配轨计算</button>`);
 function apply(name){
  if(!valid())return;
  remember(snapshot());const d=name?preset(name):s;
  if(!name||name==='blank')Object.assign(d,{W:+$('W').value,H:+$('H').value,tol:+$('tol').value});
  d.custom=s.custom;if(name==='blank')d.settings=config(s);level=0;$('layer').value=0;solo=false;$('solo').classList.remove('on');
  dlg.close();install(d);resize(true);
  if(name==='gap')toast('上排正好，中排超长 5 mm，下排短 37 mm。点击检查可定位。',6000)
 }
 $('blank').onclick=()=>apply('blank');$('resize').onclick=()=>apply();
 $('presets').onclick=e=>{if(e.target.dataset.p)apply(e.target.dataset.p)};
 $('planCalc').onclick=calculator
};
function calculator(){
 modal('直轨配轨计算',`<div class="row"><select id="calcBrand"><option>TOMIX</option><option>PECO</option><option>长鸣</option><option>KATO</option><option>Fleischmann</option><option>Atlas</option></select>${number('target','目标间隙 mm',140,.01,20000)}${number('deg','铺设偏角 °',0,-180,180)}</div>
 <label>直轨长度相加，单位 mm　<input style="width:100%" id="expr" value="72.5 + 72.5"></label>
 <p id="answer" class="help"></p><p>假设所有直轨保持同一方向。两端要同时满足位置与切线要求。推荐组合只考虑固定单线直轨长度。</p>`);
 function run(){
  const terms=$('expr').value.split(/[+,，\s]+/).filter(Boolean).map(Number),target=+$('target').value,a=+$('deg').value;
  if(!terms.length||terms.some(x=>!(x>0&&x<=100000))||!$('target').checkValidity()||!$('deg').checkValidity()){$('answer').textContent='请输入有效长度和角度';return}
  const total=terms.reduce((a,b)=>a+b,0),x=total*cos(a)-target,y=total*sin(a);
  $('answer').innerHTML=`轨长 ${mm(total)} · 纵向投影 ${mm(total*cos(a))} · 横向偏移 ${mm(y)}<br><b class="${Math.hypot(x,y)>1e-7?'bad':''}">${Math.abs(x)<1e-7?'纵向相符':(x>0?'超长 ':'留白 ')+mm(Math.abs(x))} · 端点距离 ${mm(Math.hypot(x,y))}</b><br>同轴填充参考　${exactFill(target,$('calcBrand').value)||'未找到精确组合'}`
 }
 for(const e of dlg.querySelectorAll('input,select'))e.oninput=run;run()
}
$('checks').onclick=diagnostics;
dlg.onclose=()=>{library();if(tool==='fill'){inspect();draw()}};
function download(name,data,type='application/json'){
 const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(new Blob([data],{type}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function exportTable(rows,name){
 const csv=rows.map(row=>row.map(v=>'"'+String(v).replace(/^[\s]*[=+@-]/,"'$&").replace(/"/g,'""')+'"').join(',')).join('\r\n');
 download(name,'\ufeff'+csv,'text/csv;charset=utf-8')
}
$('stock').onclick=()=>{
 modal('库存与缺件',`<div class="row"><input id="find" placeholder="筛选型号或品牌" class="grow"><select id="scope"><option>方案用件</option><option>缺件</option><option>所有零件</option></select><button id="csv">导出清单</button></div><p id="totals"></p><div id="records"></div>
 <p class="sub">直接填写已有数量，按单件统计。场景占位和估算件也列入表中。导出方案不含库存。</p><div class="row"><button id="stsave">备份库存</button><button id="stload">导入库存</button><button id="allcsv">导出零件目录</button></div>`);
 function totals(){const r=bill(s,stock);$('totals').textContent='用件 '+s.items.length+' 件　缺 '+r.filter(x=>x.need).length+' 种，共 '+r.reduce((t,x)=>t+x.need,0)+' 件'}
 function table(){
  const b=new Map(bill(s,stock).map(r=>[r.id,r])),q=$('find').value.toLowerCase();
  let t='<table><tr><th>零件</th><th>使用</th><th>已有</th><th>缺少</th></tr>';
  for(const c of Object.values(catalog)){
   const id=c.id,r=b.get(id),n=r?.n||0,h=stock[id]||0,need=Math.max(0,n-h);
   if((!n&&$('scope').selectedIndex===0)||(!need&&$('scope').selectedIndex===1)||![c.brand,c.id,c.name,c.sku].join(' ').toLowerCase().includes(q))continue;
   t+=`<tr><td>${esc(c.name)} <small>${esc(c.brand)} ${esc(c.sku||'')}</small></td><td>${n}</td><td><input type="number" min="0" max="999999" value="${h}" data-id="${esc(id)}"></td><td class="${need?'bad':''}">${need}</td></tr>`
  }
  $('records').innerHTML=t+'</table>';totals()
 }
 $('records').oninput=e=>{
  const t=e.target;if(!t.dataset.id||!t.checkValidity())return;
  stock[t.dataset.id]=Number(t.value);const tr=t.closest('tr'),v=Math.max(0,+tr.cells[1].textContent-Number(t.value));
  tr.cells[3].textContent=v;tr.cells[3].className=v?'bad':'';persist();totals()
 };
 $('find').oninput=$('scope').onchange=table;table();
 $('csv').onclick=()=>exportTable([['品牌','型号','货号','规格','使用','已有','缺少'],...bill(s,stock).map(r=>{const c=catalog[r.id];return [c.brand,c.name,c.sku||'',info(c),r.n,r.have,r.need]})],'parts.csv');
 $('allcsv').onclick=()=>exportTable([['ID','品牌','名称','货号','规格','资料'],...Object.values(catalog).map(c=>[c.id,c.brand,c.name,c.sku||'',info(c),sources[c.src]||''])],'catalog.csv');
 $('stsave').onclick=()=>download('stock.json',JSON.stringify({stock},null,2));
 $('stload').onclick=()=>{dlg.close();$('file').click()}
};


$('custom').onclick=()=>{
 modal('录入零件',`<div class="row"><input id="title" maxlength="48" placeholder="零件名称" class="grow" required><select id="type"><option>建筑</option><option>直轨</option><option>弯轨</option></select><select id="sys"><option>自定义</option><option>TOMIX</option><option>PECO</option><option>长鸣</option><option>KATO</option><option>Fleischmann</option><option>Atlas</option></select></div>
 <div class="row" id="values"></div><p>轨道只吸附到同层、同系统端点。自定尺寸随方案一起保存。</p><button class="primary" id="ok">录入并放置</button>`);
 function params(){
  $('values').innerHTML=[number('v1','长',100)+number('v2','宽',80)+number('v3','高',60),number('v1','长度',140),number('v1','半径',317)+number('v2','角度 °',45,.01,180)][$('type').selectedIndex]+' mm'
 }
 $('type').onchange=params;params();if([...$('sys').options].some(o=>o.value===$('brand').value))$('sys').value=$('brand').value;
 $('ok').onclick=()=>{
  if(!valid())return;
  const id='u'+Date.now(),v=+$('v1').value,m=+$('v2')?.value;
  const c={id,name:$('title').value,brand:$('sys').value,custom:true,...[{w:v,d:m,h:+$('v3')?.value,style:'house'},{l:v},{r:v,a:m}][$('type').selectedIndex]};
  edit(()=>{s.custom.push(c);catalog[id]=c});dlg.close();resetLibrary();mode('add',id);$('aside').classList.remove('open')
 }
};
$('help').onclick=()=>modal('使用说明',`<p><b>1　开始铺轨</b></p>选择「方案与尺寸」新建画布，最大 100 × 100 米。左侧点选零件，再点画布连续放置。端点靠近自动对齐。地面为绿，高架为蓝。按 Alt 临时关闭吸附，右键或 Esc 结束铺设。
<p><b>2　精调坐标</b></p>轨道采用起端中心，建筑采用中心点。角度顺时针为正，0° 向右。按 R 旋转 15°，F 反向弯曲，方向键移 1 mm，Alt 加方向键移 0.1 mm。按 Delete 删除。拖动空白平移，滚轮缩放。
<p><b>3　检查误差</b></p>红点是开口，黄色三角是工程提示，橙点是试跑容差内的微差，默认 0.3 mm。可设为 0。选择「测量」依次点两个端点，或打开下方检查表定位。模型不会自动伸缩。双渡线内部路径仅为示意，场景图形为自绘占地简图。<p><b>4　工程检查</b></p>选中轨道点「坡度」设置起终标高，选中桥墩填写高度。点击「工程参数」修改车辆尺寸和允许坡度。「限界」显示车体扫掠宽度。点底部提示定位冲突。
<p><b>5　自动补轨</b></p>点击「自动补轨」，依次点两个红色开口。也可从「开口列表」按坐标选起点和终点。绿色预览可确认铺入。可勾选仅使用库存。想试一试可打开「补轨练习」。
<p><b>6　保存</b></p>自动保存仅保留最后一个方案，本地文件换位置可能丢失。请分别导出方案和库存。试跑仅展示连通关系。`);
function parsePlan(d){
 const between=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b;
 if(!d||d.version!==1||!between(d.W,50,1e5)||!between(d.H,50,1e5)||!between(d.tol??0,0,1)||!Array.isArray(d.items)||d.items.length>15000||!Array.isArray(d.custom)||d.custom.length>5000)throw Error();
 const ids=new Set(baseIDs);
 const custom=d.custom.map(c=>{
  if(!/^u[0-9]+$/.test(c.id)||ids.has(c.id)||typeof c.name!=='string'||c.name.length>80||!brands.includes(c.brand))throw Error();
  ids.add(c.id);const x={id:c.id,brand:c.brand,name:c.name,custom:true};
  if(between(c.l,1,1e5))return {...x,l:c.l};
  if(between(c.r,1,1e5)&&between(c.a,.01,180))return {...x,r:c.r,a:c.a};
  if([c.w,c.d,c.h].every(v=>between(v,1,1e5)))return {...x,w:c.w,d:c.d,h:c.h,style:'house'};
  throw Error()
 });
 const items=d.items.map(p=>{
  if(!ids.has(p.id)||![p.x,p.y,p.a].every(n=>between(n,-1e6,1e6))||![1,-1].includes(p.sign)||![0,1].includes(p.z))throw Error();
  const x={...item(p.id,p.x,p.y,p.a,p.z,p.sign),switch:!!p.switch};
  for(const [id,m,n] of [['h0',-500,2000],['h1',-500,2000],['bh',.1,2000],['opening',1,83],['deck',0,100]]){
   if(p[id]===undefined)continue;
   if(!between(p[id],m,n))throw Error();
   x[id]=p[id]
  }
  return x
 });
 return {settings:validateSettings(d.settings),W:d.W,H:d.H,tol:d.tol??.3,version:1,custom,items}
}
function readStock(v){
 if(!v||typeof v!=='object'||Array.isArray(v))throw Error();
 const result=Object.create(null);
 for(const [id,n] of Object.entries(v)){if(!Number.isInteger(n)||n<0||n>999999)throw Error();result[id]=n}
 return result
}
$('load').onclick=()=>$('file').click();
$('save').onclick=()=>download('layout-'+s.W+'x'+s.H+'.json',JSON.stringify(s,null,2));
$('file').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;e.target.value='';
 try{
  if(f.size>8e6)throw Error();
  const data=JSON.parse(await f.text());
  if(Array.isArray(data.parts)){
   const d=parsePlan({...s,custom:[...s.custom,...data.parts]});
   remember(snapshot());install(d);toast('已加入 '+data.parts.length+' 个自定义零件');return
  }
  if(data.stock){stock=Object.assign(Object.create(null),stock,readStock(data.stock));persist();$('stock').click();return}
  const d=parsePlan(data);remember(snapshot());install(d);resize(true)
 }catch{toast('无法读取该文件，请检查格式、尺寸与零件编号。')}
};
try{
 const data=JSON.parse(localStorage.getItem('railplan.1'));
 if(data){s=parsePlan(data.s);stock=readStock(data.stock);favorites=new Set(data.favorites||[])}
}catch{toast('未能恢复本地草稿，请用导出的 JSON 打开。')}
install(s);resize(true);new ResizeObserver(()=>resize(false)).observe(cv);

