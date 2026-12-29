function assert(t,msg){if(!t)throw new Error(msg)}
const log=typeof print==='function'?print:console.log;
for(const [name,n] of Object.entries({basic:2,show:2,high:4,kato:2,blank:0})){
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
log('Catalog '+[T,K,'TOMYTEC','通用'].map(b=>b+' '+Object.values(catalog).filter(c=>c.brand===b).length));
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
log('All checks passed');
