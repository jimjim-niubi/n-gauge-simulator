// Rail heights relative to the board's reference railhead, in mm. Levels are display groups.
const defaults={upper:60,deck:9,grade:3,length:134,width:18,height:32,bogies:90,margin:1,minR:280};
const config=s=>({...defaults,...s.settings});
function heights(p,cfg){
 const h=p.h0??(p.z?cfg.upper:0);
 return [h,p.h1??h]
}
function runLength(c){return c.r?c.r*c.a*rad:c.l}
function gradient(p,cfg){
 const c=catalog[p.id],h=heights(p,cfg);
 return 100*(h[1]-h[0])/(c.r?(c.r-(c.g||0)/2)*c.a*rad:c.l)
}
const adjustable=c=>!c.w&&!c.cross&&!c.branch&&!c.px;
function profileChain(first,parts,count){
 const out=[first],seen=new Set(out);
 while(out.length<count){
  const tail=out.at(-1),c=catalog[tail.id],q=lane(tail,c.r,c.a,c.l,0).at(-1);
  const next=parts.filter(p=>!seen.has(p)&&adjustable(catalog[p.id])&&compatible({p:tail,c},{p,c:catalog[p.id]})&&
   (c.g||0)===(catalog[p.id].g||0)&&dist(q,p)<1e-6&&Math.abs(diff(p.a,q.a))<1e-7);
  if(next.length!==1)break;
  out.push(next[0]);seen.add(next[0])
 }
 return out
}
function distribute(pieces,a,b){
 const len=pieces.reduce((v,p)=>v+runLength(catalog[p.id]),0);
 let x=0;
 for(const p of pieces){
  p.h0=a+(b-a)*x/len;x+=runLength(catalog[p.id]);p.h1=a+(b-a)*x/len
 }
 return len
}
// Constant-radius rigid car body. The bogie centres form a chord of the centreline circle.
function envelope(R,f){
 const half=f.width/2;
 if(!R)return {inside:half,outside:half};
 if(R<=f.bogies/2)return {inside:Infinity,outside:Infinity};
 const chord=Math.sqrt(R*R-(f.bogies/2)**2);
 return {inside:R-chord+half,outside:Math.hypot(chord+half,f.length/2)-R}
}
function extent(c,p,i,f){
 let R=0,side=0;
 if(c.r){side=p.sign;R=c.r+(c.g?side*(i===0?1:-1)*c.g/2:0)}
 if(c.branch&&i===1){side=c.branch;R=c.br||541}
 const {inside,outside}=envelope(R,f);
 const safe=v=>Number.isFinite(v)?v+f.margin:f.width/2+f.margin;
 return {R,inside,outside,pos:safe(side===1?inside:outside),neg:safe(side===-1?inside:outside)}
}
function trackSamples(g,cfg){
 const h=heights(g.p,cfg),out=[];
 g.paths.forEach((path,i)=>{
  if(g.c.px&&i>=2)return;
  const span=extent(g.c,g.p,i,cfg);
  for(let k=1;k<path.length;k++){
   const a=path[k-1],b=path[k],steps=Math.ceil(dist(a,b)/5);
   for(let j=0;j<=steps;j++){
    if(j===0&&k>1)continue;
    const t=j/steps,u=(k-1+t)/(path.length-1);
    out.push({x:a.x+t*(b.x-a.x),y:a.y+t*(b.y-a.y),a:a.a+t*(b.a-a.a),h:h[0]+u*(h[1]-h[0]),span,g})
   }
  }
 });
 return out
}
function boxGap(p,g){
 const v=local(g.p,p),c=g.c,x=Math.abs(v.x),y=Math.abs(v.y);
 const w=c.w/2,d=c.d/2;
 const dx=Math.max(0,x-w),dy=Math.max(0,y-d);
 return Math.hypot(dx,dy)
}
function engCheck(s,report){
 const f=config(s),alerts=[],ids=new Map(report.parts.map((g,i)=>[g,i])),found=new Map();
 function risk(g,kind,msg,v,other=null,score=0){
  const key=kind+':'+(other?[ids.get(g),ids.get(other)].sort().join('/'):ids.get(g));
  if(!found.has(key)||score<found.get(key).score)found.set(key,{g,other,kind,msg,v,score})
 }
 const fmt=x=>Number(x.toFixed(3)),boxes=report.parts.filter(g=>g.box);
 for(const [a,b] of report.steps)risk(a.g,'接头高差','两端相差 '+fmt(Math.abs(a.h-b.h))+' mm',a,b.g);
 const bins=new Map(),size=100,bin=(x,y)=>x+'|'+y;
 const all=[];
 for(const g of report.parts)if(!g.box){
  const cfg=g.c,grade=gradient(g.p,f);
  if(Math.abs(grade)>f.grade+1e-7)risk(g,'坡度过大',fmt(grade)+'% · 限值 '+f.grade+'%',g.p);
  for(let i=0;i<g.paths.length;i++){
   const e=extent(cfg,g.p,i,f);
   if(e.R&&(e.R<f.minR||!Number.isFinite(e.inside)))
    risk(g,'弯道半径','R'+fmt(e.R)+' · '+(Number.isFinite(e.inside)?'车辆下限 R'+f.minR:'转向架中心距无法形成弦'),g.paths[i][Math.floor(g.paths[i].length/2)],null,e.R);
   if(cfg.g&&cfg.r&&i===0){
    const gap=cfg.g-envelope(cfg.r+cfg.g/2,f).inside-envelope(cfg.r-cfg.g/2,f).outside-2*f.margin;
    if(gap<0)risk(g,'复线会车','同件两线横向余量 '+fmt(gap)+' mm',g.p)
   }
  }
  const samples=trackSamples(g,f);all.push(samples);
  for(const q of samples){
   const key=bin(Math.floor(q.x/size),Math.floor(q.y/size));
   if(!bins.has(key))bins.set(key,[]);
   bins.get(key).push(q);
   const l=tr(q,0,q.span.pos),r=tr(q,0,-q.span.neg);
   if([l,r].some(v=>v.x<0||v.y<0||v.x>s.W||v.y>s.H))risk(g,'车体越界','车体或预留边距越过桌边',q)
  }
 }
 function nearby(x,y,range,fn){
  for(let i=Math.floor((x-range)/size);i<=Math.floor((x+range)/size);i++)
   for(let j=Math.floor((y-range)/size);j<=Math.floor((y+range)/size);j++)
    for(const q of bins.get(bin(i,j))||[])fn(q)
 }
 for(const b of boxes){
  const c=b.c,h=heights(b.p,f)[0],pier=c.style==='pier',gate=c.opening?(b.p.opening??c.opening):0;
  const top=h+(b.p.bh??c.h),unknown=!c.h&&b.p.bh==null;
  const cols=gate?[-1,1].map(k=>({p:tr(b.p,k*(c.w+gate)/4,0),c:{w:(c.w-gate)/2,d:c.d}})):[b];
  const bound=Math.hypot(c.w,c.d)/2+f.length/2+f.width+f.margin;
  nearby(b.p.x,b.p.y,bound,q=>{
   const g=q.g,below=top<=q.h-(g.p.deck??f.deck)+1e-6;
   if(below&&!unknown&&(pier||top+f.margin<=q.h-(g.p.deck??f.deck)+1e-6)||q.h+f.height+f.margin<h)return;
   const v=local(q,b.p),r=v.y>=0?q.span.pos:q.span.neg;
   const deck=g.p.deck??f.deck;
   if(q.h>h+f.height+f.margin&&!pier&&boxGap(q,b)<13){
    if(unknown)risk(b,'缺少高度','建筑位于上层线路下，请填写实际高度',q,g);
    else if(q.h-deck<top+f.margin)risk(b,'桥下建筑','梁底与建筑顶间距 '+fmt(q.h-deck-top)+' mm',q,g);
    return
   }
   // Side distances use the closest point on each oriented solid, not its centre.
   for(const col of cols){
    const uv=local(col.p,q),closest=tr(col.p,Math.max(-col.c.w/2,Math.min(uv.x,col.c.w/2)),Math.max(-col.c.d/2,Math.min(uv.y,col.c.d/2)));
    const side=local(q,closest).y,allow=side>0?q.span.pos:side<0?q.span.neg:r;
    const gap=dist(q,closest)-allow;
    if(gap< -1e-6)risk(b,pier?'桥墩侵限':q.span.R?'弯道侵限':'建筑侵限','横向余量 '+fmt(gap)+' mm · 已含安全边距',q,g,gap)
   }
   if(gate&&boxGap(q,b)<r&&q.h<top&&top-q.h<f.height+f.margin)
    risk(b,'门架净高','梁底净高 '+fmt(top-q.h)+' mm · 需 '+fmt(f.height+f.margin)+' mm',q,g,top-q.h)
  })
 }
 const adjacent=new Map(report.parts.map(g=>[g,new Set()]));
 for(const port of report.ports)if(port.peer)adjacent.get(port.g).add(port.peer.g);
 // Opposing rails sampled at <=5 mm. Distinguish near-parallel neighbours and flyovers.
 for(const samples of all)for(const q of samples){
  const g=q.g;
  nearby(q.x,q.y,Math.max(45,2*Math.max(q.span.pos,q.span.neg)),v=>{
   const b=v.g;
   if(ids.get(g)>=ids.get(b)||adjacent.get(g).has(b))return;
   const x=v.x-q.x,y=v.y-q.y;
   if(x*x+y*y>Math.max(45,q.span.pos+q.span.neg+v.span.pos+v.span.neg)**2)return;
   const dz=Math.abs(v.h-q.h),d=Math.hypot(x,y),theta=Math.abs(sin(q.a-v.a));
   const high=v.h>q.h?b:g,deck=high.p.deck??f.deck;
   if(dz>1e-5||b.p.z!==g.p.z){
    if(d<f.width+f.margin&&dz-deck+1e-6<f.height+f.margin){
     const clearance=dz-deck;
     risk(high,'桥下净空','净高 '+fmt(clearance)+' mm · 需 '+fmt(f.height+f.margin)+' mm',q,high===b?g:b,clearance)
    }
    return
   }
   if(theta>.2){
    if(d<3.6)risk(g,'同层交叉','轨道相交，请使用交叉轨或调整标高',q,b);
    return
   }
   if(!d){risk(g,'线路重叠','中心线重合，请核对零件位置',q,b);return}
   if(Math.abs(x*cos(q.a)+y*sin(q.a))>2.6||Math.abs(x*cos(v.a)+y*sin(v.a))>2.6)return;
   const need=(local(q,v).y>0?q.span.pos:q.span.neg)+(local(v,q).y>0?v.span.pos:v.span.neg);
   if(d<need-1e-6)risk(g,q.span.R||v.span.R?'弯道会车':'直线会车','两线横向余量 '+fmt(d-need)+' mm',q,b,d-need)
  })
 }
 alerts.push(...found.values());return alerts
}


// Find a minimum-piece exact cover in tenths of mm. Binary bundles for limited stock.
function cover(mm,pool,available=null){
 if(Math.abs(mm)<1e-7)return [];
 const n=Math.round(mm*10);
 if(n<1||n>1000000||Math.abs(n-mm*10)>1e-5)return null;
 const dp=new Int32Array(n+1);dp.fill(1e8);dp[0]=0;
 const choice=new Int32Array(n+1),items=[],lengths=new Set();
 for(const c of pool){
  const v=Math.round(c.l*10);
  if(!v||v>n||Math.abs(v-c.l*10)>1e-7)continue;
  if(!available){
   if(lengths.has(v))continue;
   lengths.add(v);items.push({c,v,k:1});
  }else{
   let count=Math.min(available[c.id]||0,Math.floor(n/v));
   for(let m=1;count;m*=2){const k=Math.min(m,count);items.push({c,k,v:v*k});count-=k}
  }
 }
 if(items.length*n>45000000&&available)return null;
 const used=[];
 items.forEach(({v,k},i)=>{
  const mask=available?new Uint8Array(Math.ceil((n+1)/8)):null;
  if(mask)used.push(mask);
  for(let j=available?n:v;available?j>=v:j<=n;j+=available?-1:1){
   if(dp[j]>dp[j-v]+k){
    dp[j]=dp[j-v]+k;choice[j]=i;
    if(mask)mask[j>>3]|=1<<(j%8);
   }
  }
 });
 if(dp[n]>1000)return null;
 const r=[];let j=n,i=items.length-1;
 while(j){
  if(available){while(i>=0&&!(used[i][j>>3]&(1<<(j%8))))i--;if(i<0)return null}
  const bundle=items[available?i--:choice[j]];j-=bundle.v;
  for(let k=0;k<bundle.k;k++)r.push(bundle.c)
 }
 return r
}
function suggestFill(a,b,s,stock={},only=false){
 const fail=reason=>({reason,items:[]});
 if(!a?.g||!b?.g||a===b||a.peer||b.peer)return fail('请选择两个不同的红色开口。');
 if(!sameSystem(a.g,b.g))return fail('两端轨道系统不同，需先安排过渡轨。');
 const f=config(s),m=measure(a,b),dz=b.h-a.h;
 if(m.d<1e-7)return fail('端口位置相同，请检查方向与标高。');
 // Filling one lane between double track sections is allowed. A second lane is independent.
 const z=a.g.p.z,available=Object.assign(Object.create(null),stock);
 for(const p of s.items)available[p.id]=Math.max(0,(available[p.id]||0)-1);
 const all=Object.values(catalog).filter(c=>sameSystem(a.g,{c})&&!c.g&&!c.branch&&!c.cross&&!c.special&&!c.w&&!c.bridge&&!c.approx&&(!c.high||z)&&!/供电|触点|解钩/.test(c.name));
 const style=c=>c.id===a.g.c.id?0:c.src===a.g.c.src&&c.high===a.g.c.high?1:c.high?3:2;
 all.sort((c,d)=>style(c)-style(d));
 const straight=all.filter(c=>c.l),angle=diff(b.a+180,a.a);
 function build(steps){
  if(!steps?.length||s.items.length+steps.length>15000)return null;
  let v=a;const pieces=[],used={};
  for(const [c,sign] of steps){
   used[c.id]=(used[c.id]||0)+1;
   if(only&&used[c.id]>(available[c.id]||0))return null;
   const p=item(c.id,v.x,v.y,mod(v.a,360),z,sign||1);
   pieces.push(p);v=lane(p,c.r,c.a,c.l,0).at(-1)
  }
  if(dist(v,b)>1e-6||Math.abs(diff(v.a,b.a+180))>1e-6)return null;
  const len=distribute(pieces,a.h,b.h);
  const need=Object.keys(used).reduce((t,id)=>t+Math.max(0,used[id]-(available[id]||0)),0);
  return {items:pieces,used,need,len,grade:100*dz/len,error:dist(v,b)}
 }
 if(m.x>0&&Math.abs(m.y)<1e-7&&Math.abs(angle)<1e-7){
  const choices=cover(m.x,straight,available)||(!only&&cover(m.x,straight));
  const exact=choices&&build(choices.map(c=>[c,1]));
  if(exact)return exact;
  return fail(only?'可用库存不足，请取消库存限制或更换两个开口。':'固定直轨无法精确补齐此距离，保留原间隙。')
 }
 const options=[];
 for(const c of all.filter(c=>c.r&&(!only||available[c.id]))){
  // One circular arc (or equal-radius chain) with tangent leads, or a pair of reverse arcs.
  for(const sign of [-1,1]){
   const theta=sign*c.a,step=c.r*sin(c.a),offset=sign*c.r*(1-cos(c.a));
   if(Math.abs(angle)<1e-7&&Math.abs(m.y-2*offset)<1e-6){
    const rest=cover(m.x-2*step,straight,only?available:null);
    if(rest)options.push(build([[c,sign],[c,-sign],...rest.map(t=>[t,1])]))
   }
   const count=Math.round(Math.abs(angle)/c.a);
   if(!count||count>32||Math.abs(diff(count*theta,angle))>1e-7)continue;
   const turn=theta*count,tailY=m.y-sign*c.r*(1-cos(turn));
   const after=Math.abs(sin(turn))<1e-8?0:tailY/sin(turn);
   const before=m.x-c.r*sin(Math.abs(turn))-after*cos(turn);
   const lead=cover(before,straight,only?available:null),end=cover(after,straight,only?available:null);
   if(lead&&end)options.push(build([...lead.map(t=>[t,1]),...Array(count).fill([c,sign]),...end.map(t=>[t,1])]))
  }
 }
 return options.filter(Boolean).sort((a,b)=>a.need-b.need||a.items.length-b.items.length)[0]||
 fail('未找到精确解。支持同轴直线、同半径弧段加直线及对称反弯，请调整端点或手动插入过渡段。')
}
