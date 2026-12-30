const rad=Math.PI/180,cos=a=>Math.cos(a*rad),sin=a=>Math.sin(a*rad);
const dist=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
const mod=(a,n)=>((a%n)+n)%n;
const diff=(a,b)=>mod(a-b+180,360)-180;
function tr(p,x,y,a=0){return {x:p.x+x*cos(p.a)-y*sin(p.a),y:p.y+x*sin(p.a)+y*cos(p.a),a:p.a+a}}
function lane(p,r,a,l,y){
 const n=r?Math.max(Math.ceil(a/2),Math.min(2000,Math.ceil(a*rad*Math.sqrt((r+Math.abs(y))/.08)))):1;
 return Array.from({length:n+1},(_,i)=>{
  const t=i/n;
  if(!r)return tr(p,l*t,y);
  const k=p.sign,angle=t*a,rr=r-k*y;
  return tr(p,rr*sin(angle),y+k*rr*(1-cos(angle)),k*angle);
 });
}
function geometry(p){
 const c=catalog[p.id], paths=[],ports=[],edges=[];
 if(c.w)return {p,c,paths,ports,edges,box:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>tr(p,c.w*x/2,c.d*y/2))};
 function route(pts,src,dst,enabled=true){
  paths.push(pts);
  ports[src]={...pts[0],a:pts[0].a+180};
  ports[dst]={...pts.at(-1)};
  if(enabled)edges.push({src,dst,pts});
 }
 if(c.branch){
  route(lane(p,0,0,c.l,0),0,1,!p.switch);
  route(lane({...p,sign:c.branch},c.br||541,c.ba||15,0,0),0,2,p.switch);
 }else{
  const offsets=c.g?[-c.g/2,c.g/2]:[0];
  offsets.forEach((y,i)=>route(lane(p,c.r,c.a,c.l,y),i*2,i*2+1,!p.switch||!c.px));
  if(c.cross){
   const mid=tr(p,c.l/2,0,c.ca);
   route([tr(mid,-c.cross/2,0),tr(mid,c.cross/2,0)],2,3)
  }
  if(c.px)offsets.forEach((y,i)=>route(Array.from({length:29},(_,j)=>tr(p,j*c.l/28,y*cos(j*180/28))),i*2,3-i*2,!!p.switch));
 }
 return {p,c,paths,ports,edges};
}
function sameSystem(a,b){return a.c.brand===b.c.brand&&(a.c.system||'rail')===(b.c.system||'rail')}
function compatible(a,b){return a.p.z===b.p.z&&sameSystem(a,b)}
function projectSnap(p,all,limit){
 const m=geometry(p);let best=null;
 for(const g of all)if(g.p!==p&&compatible(g,m))for(const b of g.ports)for(const a of m.ports){
  const delta=diff(b.a+180,a.a),score=dist(a,b)+Math.abs(delta)*0.08;
  if(score<limit){best={a,b,delta};limit=score}
 }
 if(!best)return false;
 const {a,b,delta}=best,q=tr({x:b.x,y:b.y,a:delta},p.x-a.x,p.y-a.y);
 p.a=mod(p.a+delta,360);p.x=q.x;p.y=q.y;return true;
}
function analyze(s){
 const cfg=config(s),steps=[],parts=s.items.map(geometry),ports=[],edges=[],off=[],open=[],loops=[],overlap=[];
 for(const g of parts){
  const i=ports.length;
  const [h0,h1]=heights(g.p,cfg);
  g.ports.forEach((v,k)=>ports.push({...v,g,k,h:k%2?h1:h0}));
  for(const e of g.edges){
   const link={start:ports[i+e.src],end:ports[i+e.dst],pts:e.pts};
   link.start.link=link;link.end.link=link;edges.push(link);
  }
  const margin=g.box?0:g.c.src==='wide'?18.5:g.c.brand===T?9.25:12.5;
  g.samples=g.box||g.paths.flatMap(path=>path.length===2?
    Array.from({length:Math.min(2048,Math.ceil(dist(...path)/9))+1},(_,j,row)=>{const t=j/Math.min(2048,Math.ceil(dist(...path)/9));return {x:path[0].x*(1-t)+path[1].x*t,y:path[0].y*(1-t)+path[1].y*t}}):path);
  if(g.samples.some(v=>v.x<margin-1e-6||v.x>s.W-margin+1e-6||v.y<margin-1e-6||v.y>s.H-margin+1e-6))off.push(g);
 }
 const bins=new Map(),residuals=[];
 const key=(x,y)=>x+','+y;
 for(const a of ports){
  const k=key(Math.floor(a.x),Math.floor(a.y));
  if(!bins.has(k))bins.set(k,[]);
  bins.get(k).push(a);
 }
 for(const a of ports)if(!a.peer){
  let candidate,mismatch,dd=(s.tol??.3)+1e-7;
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
   for(const b of bins.get(key(Math.floor(a.x)+i,Math.floor(a.y)+j))||[])
    if(!b.peer&&a.g!==b.g&&sameSystem(a.g,b.g)&&Math.abs(diff(a.a,b.a+180))<1e-7&&dist(a,b)<dd){
     if(Math.abs(a.h-b.h)>1e-6)mismatch=b;
     else{candidate=b;dd=dist(a,b)}
    }
  if(!candidate&&mismatch)steps.push([a,mismatch]);
  if(candidate){a.peer=candidate;candidate.peer=a;if(dd>1e-7)residuals.push({a,b:candidate,d:dd})}else open.push(a);
 }
 for(const start of edges)if(!start.used){
  const pts=[];let v=start.start;
  while(v?.link&&!v.link.used){
   const e=v.link,forward=e.start===v;e.used=true;
   pts.push(...(forward?e.pts:e.pts.slice().reverse()));
   v=(forward?e.end:e.start).peer;
  }
  if(v===start.start){
   let length=0;
   pts.forEach((v,i)=>{if(i)length+=dist(v,pts[i-1]);v.s=length});
   loops.push({z:start.start.g.p.z,pts,length});
  }
 }
 const result={parts,ports,residuals,off,open,loops,steps,overlap:[]};
 result.alerts=engCheck(s,result);
 result.overlap=[...new Set(result.alerts.filter(a=>a.g.box).map(a=>a.g))];
 return result;
}
function local(p,v){return tr({x:0,y:0,a:-p.a},v.x-p.x,v.y-p.y)}
function locate(loop,s){
 s=mod(s,loop.length);
 const pts=loop.pts;let i=1,j=pts.length-1;
 while(i<j){const m=(i+j)>>1;if(pts[m].s<s)i=m+1;else j=m}
 const a=pts[i-1],b=pts[i],t=(s-a.s)/(b.s-a.s||1);
 return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,a:Math.atan2(b.y-a.y,b.x-a.x)/rad};
}
function item(id,x,y,a=0,z=0,sign=1){return {id,x,y,a,z,sign,switch:false}}
function preset(name){
 const s={version:1,W:2400,H:1000,items:[],custom:[]};
 const put=(...args)=>s.items.push(item(...args));
 function chain(x,y,a,z,ids){
  for(let id of ids){
   const p=item(id.replace('!',''),x,y,a,z,id.startsWith('!')?-1:1);
   s.items.push(p);({x,y,a}=lane(p,catalog[p.id].r,catalog[p.id].a,catalog[p.id].l,0).at(-1));
  }
 }
 const repeat=(v,n)=>Array(n).fill(v);
 function oval(r,curve,straight,n,z=0,k=4){
  const half=[...repeat(straight,n),...repeat(curve,k)];
  chain((s.W-catalog[straight].l*n)/2,s.H/2-r,0,z,[...half,...half]);
 }
 if(name==='blank')return s;
 if(name==='bench'){
  s.W=1600;s.H=850;
  put('S280',100,130);put('S280',520,130);
  put('C317-45',1040,160);put('pier',1158,201);
  put('S280',100,415);put('S280',380,415);put('S280',660,415);
  distribute(s.items.slice(-3),0,36);
  put('S280',760,265,90);put('portal',760,381,0,0);
  put('S280',1070,650);put('S280',1210,510,90,1);
  return s
 }
 if(name==='peco'){
  s.W=1400;s.H=750;s.settings={minR:220};oval(263.5,'ST-15','ST-11',4);oval(228,'ST-12','ST-11',4);
  put('Ratio204',620,520);put('Ratio220',850,380);return s
 }
 if(name==='large'){
  s.W=5600;s.H=2200;
  for(const [r,code,z] of [[317,'C317-45',0],[354,'C354-45',0],[446.5,'DC465',1]])oval(r,code,z?'DS280':'S280',16,z);
  return s;
 }
 if(name==='gap'){
  s.W=640;s.H=300;s.tol=0;
  for(const y of [70,150,230]){put('S140',110,y);put('S140',390,y)}
  put('S70',250,70);put('S70',320,70);
  put('S72.5',250,150);put('S72.5',322.5,150);put('S70',250,230);put('S33',320,230);
  return s;
 }
 if(name==='kato'){oval(315,'R315-45','S248',6);oval(282,'R282-45','S248',6);return s}
 if(name==='basic'){oval(317,'C317-45','S280',5);oval(280,'C280-45','S280',5);return s}
 put('PX280',1060,201.5);
 for(const [r,c] of [[317,'C317-45'],[280,'C280-45']]){
  chain(1340,500-r,0,0,['S280','S280',...repeat(c,4)]);
  chain(500,500+r,180,0,[...repeat(c,4),'S280','S280']);
 }
 chain(1900,817,180,0,repeat('S280',5));
 chain(1900,780,180,0,['C605-10','!C605-10','S140','S280','S280','S280','!C605-10','C605-10']);
 put('island',1200,789.25);
 if(name==='high')oval(372.5,'DC391','DS280',5,1);
 if(name==='show')for(const x of [600,1200,1800])put('display',x,85);
 for(let i=0;i<5;i++)put('street',640+i*280,497);
 for(const [id,x,y] of [['23-403A',594,422],['23-403A',708,422],['park',840,412],['tower',1000,410],['tower',1124,410],['bank',1240,425],['estate',1296,425],['cafe',1352,425],['laundry',1408,425],['diner',1560,391],['23-403A',1730,420],['store',633,609],['shops',798,577],['park',951,580],['hall',1200,677],['shops',1385,578],['dinerB',1600,619],['tower',1780,582]])put(id,x,y,y<497?0:180);
 return s;
}
function measure(a,b){
 const v=local(a,b);
 return {d:dist(a,b),x:v.x,y:v.y,a:diff(b.a,a.a+180)};
}
function closest(v,list,limit=Infinity){
 let pick;
 for(const a of list){let d=dist(v,a);if(d<limit){limit=d;pick=a}}
 return pick;
}
function bill(s,stock){
 const rows=new Map();
 for(const p of s.items)rows.set(p.id,(rows.get(p.id)||0)+1);
 return [...rows].map(([id,n])=>({id,n,have:stock[id]||0,need:Math.max(0,n-(stock[id]||0))}));
}
function exactFill(target,brand){
 const pool=Object.values(catalog).filter(c=>c.brand===brand&&c.l&&!c.g&&!c.branch&&!c.cross&&!c.high&&!c.special&&!c.approx&&!/供电|触点|解钩/.test(c.name));
 const pieces=cover(target,pool);
 if(!pieces?.length)return null;
 const r={};for(const c of pieces)r[c.l]=(r[c.l]||0)+1;
 return Object.entries(r).map(([l,k])=>l+' × '+k).join(' + ');
}
