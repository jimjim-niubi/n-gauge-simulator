function assert(t,msg){if(!t)throw new Error(msg)}
const log=typeof print==='function'?print:console.log;
for(const [name,n] of Object.entries({basic:2,show:2,high:4,kato:2,peco:2,blank:0})){
 const s=preset(name),a=analyze(s);
 log(name+' '+a.loops.length+' loops, '+a.open.length+' open, '+a.off.length+' off, '+a.overlap.length+' overlap');
 assert(a.loops.length===n&&!a.open.length&&!a.off.length&&!a.overlap.length,name);
 for(const route of a.loops)for(let i=0;i<route.length;i+=8)assert(Number.isFinite(locate(route,i).x),'train position');
}
log(Object.keys(catalog).length+' parts');
const large=analyze(preset('large'));
assert(large.loops.length===4&&!large.off.length,'large');
const gap=analyze(preset('gap'));
const m=(i,j)=>measure(gap.parts[i].ports[1],gap.parts[j].ports[0]).x;
assert(m(7,1)===0&&m(9,3)===-5&&m(11,5)===37,'0 -5 37');
assert(exactFill(140,T)==='140 × 1','140');
assert(exactFill(145,T)==='72.5 × 2','145');
assert(!exactFill(139.9,T),'139.9');
const a=analyze(preset('high'));
log('Residuals '+a.residuals.map(x=>x.d));
assert(analyze({...preset('high'),tol:0}).loops.length===3,'strict');
for(const c of Object.values(catalog)){
 const g=geometry(item(c.id,0,0));
 assert((g.box||g.ports).every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)),c.id);
}
const demo=geometry(item('S140',0,0)),p=item('S72.5',141,1);
projectSnap(p,[demo],10);assert(p.x===140&&p.y===0,'snap');
assert(!projectSnap(item('S124',140,0),[demo],10),'brand');
log('Catalog '+brands.map(b=>b+' '+Object.values(catalog).filter(c=>c.brand===b).length));
log('Tracks '+Object.values(catalog).filter(c=>!c.w).length);
log('Pass');
for(const sys of ['Fleischmann','Atlas'])assert(Object.values(catalog).some(c=>c.brand===sys),sys);
for(const id of ['XL140-15','XR140-15']){
 const g=geometry(item(id,0,0));
 assert(g.paths.length===2&&Math.abs(dist(...g.paths[0])-140)<1e-9&&Math.abs(dist(...g.paths[1])-145)<1e-9,'diamond')
}
for(const r of [280,317,354,391]){
 let z=item('C'+r+'-45',0,0);
 for(let i=0;i<8;i++)Object.assign(z,lane(z,r,45,0,0).at(-1));
 assert(Math.hypot(z.x,z.y)<1e-8,'return to origin')
}
const pieces=Array.from({length:1000},(_,i)=>item('S72.5',i*72.5+50,100));
assert(analyze({items:pieces,W:73000,H:500,tol:0}).open.length===2,'large straight');
assert(bill({items:pieces},{'S72.5':998})[0].need===2,'inventory');
const bench=preset('bench'),inspection=analyze(bench);
const has=(r,k)=>r.alerts.some(x=>x.kind===k);
for(const kind of ['桥墩侵限','桥下净空','坡度过大'])assert(has(inspection,kind),kind);
function gapPlan(distance,stock={},only=false){
 const s={...preset('blank'),items:[item('S280',50,50),item('S280',330+distance,50)]};
 const a=analyze(s);
 return suggestFill(a.ports[1],a.ports[2],s,stock,only)
}
assert(gapPlan(140).used.S140===1,'single fill');
assert(gapPlan(140,{S70:2}).used.S70===2,'stock preference');
assert(!gapPlan(140,{'S72.5':2},true).items.length,'no stretching');
assert(gapPlan(145,{'S72.5':2},true).used['S72.5']===2,'stock exact');
assert(!gapPlan(280,{S280:2},true).items.length,'subtract installed');
assert(!gapPlan(140.01).items.length,'reject shortfall');
const broken=preset('basic');
broken.items.splice(broken.items.findIndex(p=>catalog[p.id].r),1);
const ends=analyze(broken).open;
const arc=suggestFill(...ends,broken);
assert(arc.items.length===1&&arc.error<1e-6,'reverse or forward arc');
broken.items.push(...arc.items);
assert(analyze(broken).loops.length===2,'repaired loop');
const scene=(...items)=>analyze({...preset('blank'),items});
const lower=item('S280',100,300),upper=item('S280',240,160,90,1);
assert(!scene(lower,upper).alerts.length,'safe clearance');
upper.h0=38;
assert(has(scene(lower,upper),'桥下净空'),'low clearance');
upper.h0=42;
assert(!has(scene(lower,upper),'桥下净空'),'exact clearance');
const gate=item('portal',240,300,90);
assert(!scene(lower,gate).alerts.length,'open gate');
gate.opening=18;assert(has(scene(lower,gate),'桥墩侵限'),'narrow gate');
gate.opening=60;gate.bh=28;assert(has(scene(lower,gate),'门架净高'),'low gate');
const chain=profileChain(bench.items[4],bench.items,3);
assert(chain.length===3&&distribute(chain,0,21)===840&&chain[1].h0===7&&gradient(chain[1],defaults)===2.5,'constant grade');
assert(scene(...chain).open.length===2,'height continuity');
chain[1].h0=6;
assert(has(scene(...chain),'接头高差')&&scene(...chain).open.length===4,'height mismatch');
const largeCar={...defaults,length:180,width:24,minR:320,bogies:120,margin:3};
const checkCar=analyze({...preset('basic'),settings:largeCar});
assert(has(checkCar,'弯道半径')&&has(checkCar,'弯道会车'),'car clearance');
assert(envelope(280,largeCar).inside>largeCar.width/2,'curve overhang');
const data=JSON.parse(JSON.stringify({...bench,settings:largeCar}));
data.items.push(gate);data.custom.push({brand:'长鸣',id:'u100',name:'实测格式测试',l:123.4});
const saved=parsePlan(data);
assert(saved.settings.minR===320&&saved.items.at(-1).bh===28&&saved.items[5].h0===6&&saved.custom[0].brand==='长鸣','roundtrip');
assert(parsePlan(preset('basic')).settings.grade===defaults.grade,'legacy plans');
let rejected=false;
try{parsePlan({...data,settings:{bogies:240,length:120}})}catch{rejected=true}
assert(rejected,'reject bad dimensions');
log('Engineering, automatic fill, inventory, compatibility and geometry checks passed');
