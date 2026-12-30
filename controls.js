// Editing tools, used by the canvas toolbar and the inspector.
let outlines=false,favoriteOnly=false,stockOnly=false,focusRisk=null;
const vehicleRanges={upper:[1,500],deck:[0,100],grade:[.1,30],length:[10,500],width:[5,80],height:[5,150],bogies:[2,450],minR:[10,5000],margin:[0,30]};
function validateSettings(obj={}){
 const f={};
 for(const id of Object.keys(vehicleRanges)){
  const [min,max]=vehicleRanges[id],v=obj[id]??defaults[id];
  if(!Number.isFinite(v)||v<min||v>max)throw Error('参数超出范围');
  f[id]=v
 }
 if(f.bogies>=f.length||f.deck>=f.upper)throw Error('转向架中心距必须小于车长，梁厚必须小于高架标高。');
 return f
}
function settingsDialog(){
 const f=config(s);
 const field=(id,label)=>number(id,label,f[id],...vehicleRanges[id]);
 modal('工程参数',`<p class="sub">当前方案共用一组车辆尺寸。长度、标高和余量均以毫米计。示例值可改成实测值。</p>
 <div class="row"><b>车辆限界</b><div class="grow"></div><button id="shortCar">通勤车示例</button><button id="longCar">长车示例</button></div>
 <div class="params">${field('length','车体全长')}${field('bogies','转向架中心距')}${field('width','车体宽度')}${field('height','轨面以上总高')}${field('minR','最小通过半径')}${field('margin','每侧安全余量')}</div>
 <h3>线路与桥梁</h3><div class="params">${field('upper','高架默认轨面标高')}${field('deck','轨面至梁底厚度')}${field('grade','允许坡度 %')}${number('joint','试跑容差 mm',s.tol??.3,0,1)}</div>
 <p class="help" id="sample"></p>
 <p class="sub">车辆按刚性矩形和双转向架计算。请把受电弓计入总高。标高相对于地面轨顶。调低试跑容差不会改变零件尺寸。</p>
 <button class="primary" id="applyRules">应用并检查</button> <span class="bad" id="paramError"></span>`);
 function read(){return validateSettings(Object.fromEntries(Object.keys(vehicleRanges).map(id=>[id,+$(id).value])))}
 function updateSample(){
  try{
   const v=read(),e=envelope(v.minR,v);
   $('sample').textContent='所需净高 '+mm(v.height+v.margin)+'　高架默认净高 '+mm(v.upper-v.deck)+'　升到高架至少需 '+mm(100*v.upper/v.grade)+' 水平距离。'+(Number.isFinite(e.inside)?' 在 R'+v.minR+' 上，内侧与外侧需分别预留 '+mm(e.inside+v.margin)+' 和 '+mm(e.outside+v.margin)+'。':' 当前半径不能容纳两转向架。')
  }catch(e){$('sample').textContent=e.message}
 }
 const use=p=>{for(const id of ['length','width','height','bogies','minR','margin'])$(id).value=p[id];updateSample()};
 $('shortCar').onclick=()=>use(defaults);
 $('longCar').onclick=()=>use({length:166,width:21,height:35,bogies:110,margin:2,minR:315});
 dlg.querySelectorAll('input').forEach(b=>b.oninput=updateSample);updateSample();
 $('applyRules').onclick=()=>{
  if(!valid())return;
  try{const settings=read(),tol=+$('joint').value;dlg.close();mode('pick');edit(()=>Object.assign(s,{settings,tol}));diagnostics()}
  catch(e){if($('paramError'))$('paramError').textContent=e.message}
 }
}
function heightDialog(p){
 const c=catalog[p.id],cfg=config(s),[a,b]=heights(p,cfg);
 const box=!!c.w,slope=adjustable(c),gate=!!c.opening;
 modal(esc(c.name)+' · '+(box?'立面尺寸':'轨面与坡度'),`<p class="sub">地面轨顶为 0 mm，图层控制显示。设定标高后按实际输入值检查。</p>
 <div class="params">${number('startH',box?'底部标高 mm':'起端轨面 mm',a,-500,2000)}
 ${box?number('buildingH',gate?'梁底距底座 mm':'实物高度 mm',p.bh??(c.h||''),.1,2000):number('beam','轨面至梁底 mm',p.deck??cfg.deck,0,100)}
 ${slope?number('endH','末端轨面 mm',b,-500,2000)+number('runCount','连续分配件数',1,1,500):''}
 ${gate?number('gate','门架内净宽 mm',p.opening??c.opening,1,c.w-1):''}</div>
 <div class="help" id="slopeRead"></div><p class="sub">${slope?'从当前件起沿铺设方向分配总高差。遇到岔口、反向铺设、间隙或换层会停下。平面按标称轨长计算，坡面实长和变坡缓和段请另行复核。':gate?'门架开口沿底板长边方向，旋转桥墩即可改变通车方向。':box?'未知高度需要按实物填写。':'道岔与交叉轨按水平段处理。'}</p>
 <button id="applyH" class="primary">应用标高</button> <button id="resetH">恢复默认</button>`);
 if(slope)$('runCount').step=1;
 let chain;
 function previewProfile(){
  const n=slope?Math.max(1,Math.min(500,+$('runCount').value)):1;
  chain=profileChain(p,s.items,n);
  const h=+$('startH').value;
  if(box){$('slopeRead').textContent='顶部或梁底标高 '+mm(h+Number($('buildingH').value));return}
  const end=slope?+$('endH').value:h;
  const len=chain.reduce((t,x)=>t+runLength(catalog[x.id]),0);
  const ratio=Math.max(...chain.map(p=>{const c=catalog[p.id];return c.r?c.r/(c.r-(c.g||0)/2):1}));
  const pct=(end-h)/len*100*ratio;
  const need=Math.abs(end-h)*100/cfg.grade*ratio;
  $('slopeRead').innerHTML=`${chain.length} 件 · 水平长度 ${mm(len)} · <b class="${Math.abs(pct)>cfg.grade?'bad':''}">${ratio>1?"内线最大":""}坡度 ${fmt(pct,3)}%</b>　最少需要 ${mm(need)}<br>起端梁底 ${mm(h-$('beam').value)} → 末端梁底 ${mm(end-$('beam').value)}${chain.length<n?'<p class="bad">可用连续段不足，请减少件数。</p>':''}`;
  $('applyH').disabled=chain.length<n
 }
 dlg.querySelectorAll('input').forEach(b=>b.oninput=previewProfile);previewProfile();
 $('resetH').onclick=()=>{dlg.close();edit(()=>{for(const k of ['h0','h1','bh','opening','deck'])delete p[k]})};
 $('applyH').onclick=()=>{
  if(!valid())return;
  const h=+$('startH').value;
  edit(()=>{
   if(box){p.h0=h;p.bh=+$('buildingH').value;if(gate)p.opening=+$('gate').value}
   else{
    distribute(chain,h,slope?+$('endH').value:h);
    for(const x of chain)x.deck=+$('beam').value
   }
  });dlg.close()
 }
}
function focusPart(g,v){
 mode('pick');chosen=g.p;level=g.p.z;$('layer').value=level;
 const k=Math.min(5,Math.max(scale,Math.min(ww,hh)/240));
 focusRisk={x:v.x,y:v.y};center(focusRisk,k);inspect()
}
function diagnostics(){
 const r=report,rows=[];
 for(const a of r.alerts)rows.push({...a,group:'工程'});
 for(const g of r.off)rows.push({kind:'出界',msg:'结构或道床超出桌面',v:g.p,g,group:'工程'});
 for(const {a,b,d} of r.residuals)rows.push({g:a.g,v:a,kind:'微差',msg:mm(d)+' · 容差内，未拉伸',group:'接缝'});
 for(const a of r.open)rows.push({v:a,g:a.g,kind:'开口',msg:'X '+fmt(a.x,2)+'　Y '+fmt(a.y,2)+'　轨面 '+mm(a.h),group:'接缝'});
 modal('线路检查',`<div class="row"><select id="reportGroup"><option>全部</option><option>工程</option><option>接缝</option></select><div class="grow"></div><button id="modifyRules">工程参数</button><button id="jumpFill">自动补轨</button></div>
 <p>${r.loops.length} 条环线　${r.open.length} 个开口　${r.residuals.length} 处微差　${r.alerts.length+r.off.length} 项工程提示</p>
 <div id="records"></div><p class="sub">点击定位可编辑零件。按标称几何与车辆参数估算，路径间隔最多 5 mm 采样。未覆盖缓和曲线、异形车体和所有道岔干涉，施工前需实测。</p>`);
 const list=$('records');
 function render(){
  const group=$('reportGroup').value;
  list.innerHTML=rows.map((a,i)=>group==='全部'||group===a.group?`<div class="finding"><div class="grow"><b class="${a.group==='工程'?'bad':''}">${a.kind}</b>　${esc(a.g.c.name)}${a.other?' × '+esc(a.other.c.name):''}<br><small>${a.msg}</small></div>${a.other?`<button data-second="${i}">另一件</button>`:''}<button data-row="${i}">定位</button></div>`:'').join('')||'<p>当前筛选下没有提示。</p>'
 }
 $('reportGroup').onchange=render;render();
 list.onclick=e=>{
  const i=e.target.dataset.row??e.target.dataset.second;if(i==null)return;
  const a=rows[i];dlg.close();focusPart(e.target.dataset.second?a.other:a.g,a.v);
  toast(a.kind+' · '+a.msg,4800)
 };
 $('modifyRules').onclick=settingsDialog;
 $('jumpFill').onclick=()=>{dlg.close();mode('fill')}
}
function fillPanel(el){
 if(!anchor||!measureEnd){
  el.innerHTML=`<b>自动补轨</b><span class="grow">${!report.open.length?'当前没有开口。可先删除一段轨道，或打开补轨练习。':!anchor?'点击一个红色开口作为起点，再点另一个作为终点。':'已选起点，请点第二个红色开口。'}</span>${report.open.length?'<button class="primary" id="pickPorts">开口列表</button>':''}<button id="exampleFill">补轨练习</button><button id="cancelFill">退出</button>`;
  if($('pickPorts'))$('pickPorts').onclick=portPicker;
  $('exampleFill').onclick=()=>{remember(snapshot());const d=preset('bench');d.custom=s.custom;solo=false;$('solo').classList.remove('on');install(d);resize(true);mode('fill');toast('点击左上方相向的两个红点，补上 140 mm 缺口。')};
  $('cancelFill').onclick=()=>mode('pick');return
 }
 const a=anchor,b=measureEnd,plan=suggestFill(a,b,s,stock,stockOnly);
 const m=measure(a,b),ok=plan.items.length>0;
 const msg=ok?Object.entries(plan.used).map(([id,n])=>esc(catalog[id].name)+' × '+n).join(' ＋ '):plan.reason;
 el.innerHTML=`<div class="grow"><b>${msg}</b><br><small>${ok?'总长 '+mm(plan.len)+' · 坡度 '+fmt(plan.grade,3)+'% · 还缺 '+plan.need+' 件':'纵向 '+mm(m.x)+' · 横偏 '+mm(m.y)+' · 角差 '+fmt(m.a)+'°'}</small></div><label><input type="checkbox" id="onlyStock" ${stockOnly?'checked':''}> 仅剩余库存</label> <button id="resetFill">重选</button>${ok?'<button id="doFill" class="primary">铺入 '+plan.items.length+' 件</button>':''}`;
 fillPreview=plan.items;
 $('onlyStock').onchange=()=>{stockOnly=$('onlyStock').checked;inspect();draw()};
 $('resetFill').onclick=()=>mode('fill');
 if(ok)$('doFill').onclick=()=>{
  mode('pick');edit(()=>s.items.push(...plan.items));toast('已铺入 '+plan.items.length+' 件。'+(report.alerts.length?'请查看工程提示。':'可用撤销还原。'))
 }
}
function decorateSelection(c,p,el){
 const cfg=config(s);
 if(p){
  const button=document.createElement('button');button.className='emphasis';
  const [a,b]=heights(p,cfg);
  button.textContent=c.w?(c.style==='pier'?'桥墩尺寸':'高度'):'坡度 '+fmt(gradient(p,cfg),2)+'% · '+fmt(a,2)+' → '+fmt(b,2)+' mm';
  button.onclick=()=>heightDialog(p);el.insertBefore(button,el.querySelector('#rot'));
  if(c.r){
   const R=c.r-(c.g||0)/2,e=envelope(R,cfg);
   const out=document.createElement('small');out.textContent=Number.isFinite(e.inside)?'R'+R+' 内侧需 '+mm(e.inside+cfg.margin)+' · 外侧需 '+mm(e.outside+cfg.margin):'半径无法容纳当前转向架间距';el.appendChild(out)
  }
 }
 const fav=document.createElement('button');fav.textContent=favorites.has(c.id)?'★ 已收藏':'☆ 收藏';
 fav.onclick=()=>{if(favorites.has(c.id))favorites.delete(c.id);else favorites.add(c.id);persist();library();inspect()};
 el.appendChild(fav)
}
function overlay(u,parts){
 if(outlines){
  const cfg=config(s);
  for(const g of parts)g.paths.forEach((pts,i)=>{
   const e=extent(g.c,g.p,i,cfg);
   const poly=[...pts.map(v=>tr(v,0,e.pos)),...pts.map(v=>tr(v,0,-e.neg)).reverse()];
   ctx.beginPath();for(const p of poly)ctx.lineTo(p.x,p.y);
   ctx.closePath();ctx.fillStyle='#876aec25';ctx.fill();
   ctx.lineWidth=u;ctx.strokeStyle='#7e61c6aa';ctx.stroke()
  })
 }
 for(const it of fillPreview)for(const pts of geometry(it).paths){path(pts,'#13af79',Math.max(8,4*u));path(pts,'white',u,[4*u,4*u])}
 if(tool==='fill')for(const q of report.open)if(show(q.g)){
  dot(q,6*u,'#cb4829');dot(q,2.5*u,'white')
 }
 for(const a of report.alerts)if(show(a.g)&&tool!=='fill'){
  const v=a.v;ctx.beginPath();ctx.moveTo(v.x,v.y-8*u);ctx.lineTo(v.x+7*u,v.y+5*u);ctx.lineTo(v.x-7*u,v.y+5*u);ctx.closePath();ctx.fillStyle='#e79c22';ctx.fill();ctx.strokeStyle='#8d4e0a';ctx.lineWidth=u;ctx.stroke()
 }
 if(focusRisk){
  ctx.beginPath();ctx.arc(focusRisk.x,focusRisk.y,17*u,0,2*Math.PI);
  ctx.strokeStyle='#c24624';ctx.lineWidth=2*u;ctx.stroke()
 }
}


// Pick endpoints by name or position when several ports coincide on screen.
function portPicker(){
 const ports=report.open.filter(q=>show(q.g)&&q!==anchor&&(!anchor||sameSystem(q.g,anchor.g)));
 if(anchor)ports.sort((a,b)=>dist(a,anchor)-dist(b,anchor));
 const describe=q=>esc(q.g.c.name)+' · '+esc(q.g.c.brand)+'　X '+fmt(q.x,2)+'　Y '+fmt(q.y,2)+'　标高 '+mm(q.h)+'　朝向 '+fmt(mod(q.a,360),2)+'°';
 modal(anchor?'选择终点':'选择起点',`${anchor?'<p class="help">起点　'+describe(anchor)+'</p><p>同系统开口按距离从近到远排列。</p>':''}
 <div class="row"><input id="filterPorts" class="grow" type="search" placeholder="按型号或坐标筛选"><small id="portTotal"></small></div><div id="records"></div>`);
 const list=$('records');
 function refresh(){
  const q=$('filterPorts').value.trim().toLowerCase();
  let total=0;
  list.innerHTML=ports.map((v,i)=>{
   const label=describe(v);
   if(q&&!label.toLowerCase().includes(q))return '';
   if(++total>250)return '';
   const m=anchor&&measure(anchor,v);
   const info=m?'<b>间距 '+mm(m.d)+'</b>　横偏 '+mm(m.y)+'　角差 '+fmt(m.a,2)+'°<br>':'';
   return `<div class="finding"><div class="grow">${info}${label}</div><button data-port="${i}">${anchor?'预览':'选起点'}</button></div>`
  }).join('')||'<p>没有匹配的开口。请更换起点或调整图层。</p>';
  $('portTotal').textContent=total+(total>250?' 个，显示前 250 个':' 个开口')
 }
 $('filterPorts').oninput=refresh;refresh();
 list.onclick=e=>{
  const q=ports[e.target.dataset.port];if(!q)return;
  if(!anchor){anchor=q;inspect();draw();portPicker();return}
  measureEnd=q;dlg.close();inspect();
  const k=Math.min(5,Math.min(ww/(Math.abs(q.x-anchor.x)+140),hh/(Math.abs(q.y-anchor.y)+140))*.8);
  center({x:(anchor.x+q.x)/2,y:(anchor.y+q.y)/2},k)
 }
}
