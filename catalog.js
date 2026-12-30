// Dimensions in millimetres. Group identical geometry across sleeper finishes.
const sources={
 t:'https://layouter.tomytec.co.jp/products/s101rail/',
 td:'https://www.tomytec.co.jp/tomix/nyumon/tomixrail/raillineup.cgi?category=rail_double&hyojimode=t',
 tp:'https://www.tomytec.co.jp/tomix/products/n/1271.html',
 tx:'https://www.tomytec.co.jp/tomix/products/n/1247.html',
 ks:'https://unitrack.katomodels.com/products/line_single/straight_line',
 kc:'https://unitrack.katomodels.com/products/line_single/curve_line',
 kd:'https://unitrack.katomodels.com/products/line_single/double_track_line',
 kh:'https://www.katomodels.com/product/n/house_with_garden_1',
 kr:'https://www.katomodels.com/product/n/diotown_townshop',
 tb:'https://www.tomytec.co.jp/diocolle/lineup/tatemono/tate064.html',
 tc:'https://www.tomytec.co.jp/tomix/products/img/20230510-6.pdf'
};
const catalog=Object.create(null);
function register(id,brand,src,props){
 catalog[id]={id,brand,src,name:id,...props};
}
const T='TOMIX',K='KATO';
for(const l of [280,140,72.5,70,99,158.5]) register('S'+l,T,'t',{l});
for(const [a,rr] of [[45,[317,280,354,391,243]],[15,[243,280,317,354,391,541]],[10,[605]]])
 for(const r of rr) register('C'+r+'-'+a,T,'t',{r,a});
for(const l of [280,140]) register('DS'+l,T,'td',{l,g:37,sku:l===280?'1812':'1811'});
for(const [r,sku] of [[391,1882],[317,1881],[465,1883]])register('DC'+r,T,'td',{name:'DC'+r+'/'+(r-37)+'-45',r:r-18.5,a:45,g:37,sku});
register('PX280',T,'tx',{l:280,g:37,px:true,sku:'1247',name:'PX280 双渡线'});
for(const hand of [-1,1])register(hand===1?'PR541':'PL541',T,'tp',{l:140,branch:hand,name:(hand===1?'右':'左')+'岔 541-15'});
for(const [l,sku] of [[248,'000'],[186,'010'],[124,'020'],[62,'040'],[64,'030']])register('S'+l,K,'ks',{l,sku:'20-'+sku});
for(const [r,a,sku] of [[216,45,170],[249,45,100],[282,45,110],[315,45,120],[348,45,132],[348,30,130],[381,30,140],[216,15,171],[249,15,101],[282,15,111],[315,15,121],[718,15,150],[481,15,160]])
 register('R'+r+'-'+a,K,'kc',{r,a,sku:'20-'+sku});
for(const [l,sku] of [[124,'023'],[186,'012'],[248,'004']])register('DS'+l,K,'kd',{l,g:33,sku:'20-'+sku});
for(const [r,sku] of [[315,183],[414,181],[480,185]])register('DR'+r,K,'kd',{name:'R'+r+'/'+(r-33)+'-45',r:r-16.5,a:45,g:33,sku:'20-'+sku});
for(const [id,name,w,d,h,style,src,brand] of [
 ['island','岛式站台',700,35,30,'platform'],['hall','跨线站房',180,90,68,'hall'],
 ['shed','机车库',300,105,65,'shed'],['tower','城市公寓',112,86,164,'tower'],
 ['street','双车道',280,56,1,'road'],['park','街心绿地',135,80,22,'park'],
 ['display','展示底板',600,100,55,'display'],
 ['23-403A','庭院住宅',100,80,51,'house','kh',K],
 ['diner','家庭餐厅 A',186,124,65,'diner','kr',K],
 ['dinerB','家庭餐厅 B',186,162,66,'diner','kr',K],
 ['shops','站前商铺含底板',124,81,43,'shop','kr',K],
 ['store','便利店及停车场',140,145,40,'shop','tc',T],
 ['cafe','站前食堂',50,70,60,'shop','tb','TOMYTEC'],
 ['bank','站前银行',50,70,70,'tower','tb','TOMYTEC'],
 ['estate','房产店',50,70,60,'shop','tb','TOMYTEC'],
 ['laundry','洗衣店',50,70,60,'shop','tb','TOMYTEC']
]) register(id,brand||'通用',src,{name,w,d,h,style,approx:!src||src==='tb'||id==='shops'||id==='store'});
const category=c=>c.w?'场景':c.branch||c.px||c.cross?'道岔':c.g?'复线':c.r?'弯轨':'直轨';
Object.assign(sources,{
 std:'https://www.tomytec.co.jp/tomix/nyumon/tomixrail/raillineup.cgi?category=rail_std&hyojimode=t',
 wide:'https://www.tomytec.co.jp/tomix/nyumon/tomixrail/raillineup.cgi?category=rail_wpc&hyojimode=t',
 slab:'https://www.tomytec.co.jp/tomix/nyumon/tomixrail/raillineup.cgi?category=rail_slab&hyojimode=t',
 mini:'https://www.tomytec.co.jp/tomix/nyumon/tomixrail/raillineup.cgi?category=rail_mini',
 dc:'https://www.tomytec.co.jp/diocolle/lineup/tatemono/index.html',
 ke:'https://unitrack.katomodels.com/products/line_single/elevated_line',
 kf:'https://unitrack.katomodels.com/products/station_yard/railway_facility',
 kp:'https://unitrack.katomodels.com/products/station_yard/station_home',
 kl:'https://unitrack.katomodels.com/products/station_yard/local_station_home'
});
for(const [sku,id,src,l,r,a,g] of [
["1011","S140-PC","std",140,0,0,0],
["1012","S280-PC","std",280,0,0,0],
["1013","S72.5-PC","std",72.5,0,0,0],
["1014","S70-PC","std",70,0,0,0],
["1015","S99-PC","std",99,0,0,0],
["1016","S158.5-PC","std",158.5,0,0,0],
["1863","C243-15-PC","std",0,243,15,0],
["1864","C354-15-PC","std",0,354,15,0],
["1865","C391-15-PC","std",0,391,15,0],
["1190","C605-10-PC","std",0,605,10,0],
["1191","C280-45-PC","std",0,280,45,0],
["1192","C317-45-PC","std",0,317,45,0],
["1193","C541-15-PC","std",0,541,15,0],
["1194","C280-15-PC","std",0,280,15,0],
["1195","C243-45-PC","std",0,243,45,0],
["1196","C354-45-PC","std",0,354,45,0],
["1197","C317-15-PC","std",0,317,15,0],
["1198","C391-45-PC","std",0,391,45,0],
["1821","HS140-PC","std",140,0,0,0],
["1822","HS280-PC","std",280,0,0,0],
["1825","HS99-PC","std",99,0,0,0],
["1826","HS158.5-PC","std",158.5,0,0,0],
["1871","HC280-45-PC","std",0,280,45,0],
["1872","HC317-45-PC","std",0,317,45,0],
["1873","HC243-45-PC","std",0,243,45,0],
["1874","HC354-45-PC","std",0,354,45,0],
["1875","HC391-45-PC","std",0,391,45,0],
["1876","HC541-15-PC","std",0,541,15,0],
["1801","S140","std",140,0,0,0],
["1802","S280","std",280,0,0,0],
["1803","S72.5","std",72.5,0,0,0],
["1804","S70","std",70,0,0,0],
["1805","S99","std",99,0,0,0],
["1806","S158.5","std",158.5,0,0,0],
["1099","S18.5","std",18.5,0,0,0],
["1099","S33","std",33,0,0,0],
["1851","C280-45","std",0,280,45,0],
["1852","C317-45","std",0,317,45,0],
["1853","C541-15","std",0,541,15,0],
["1854","C280-15","std",0,280,15,0],
["1855","C243-45","std",0,243,45,0],
["1856","C354-45","std",0,354,45,0],
["1858","C391-45","std",0,391,45,0],
["1870","C605-10","std",0,605,10,0],
["1761","S140-WP","wide",140,0,0,0],
["1762","S280-WP","wide",280,0,0,0],
["1763","S72.5-WP","wide",72.5,0,0,0],
["1764","S70-WP","wide",70,0,0,0],
["1735","S99-WP","wide",99,0,0,0],
["1736","S158.5-WP","wide",158.5,0,0,0],
["1738","S18.5-WP","wide",18.5,0,0,0],
["1738","S33-WP","wide",33,0,0,0],
["1770","C541-15-WP","wide",0,541,15,0],
["1771","C280-45-WP","wide",0,280,45,0],
["1772","C317-45-WP","wide",0,317,45,0],
["1773","C354-45-WP","wide",0,354,45,0],
["1774","C391-45-WP","wide",0,391,45,0],
["1750","C605-10-WP","wide",0,605,10,0],
["1047","S140-SL","slab",140,0,0,0],
["1048","S280-SL","slab",280,0,0,0],
["1066","DS140-SL","slab",140,0,0,37],
["1067","DS280-SL","slab",280,0,0,37],
["1070","DS1120-SL","slab",1120,0,0,37],
["1168","DC465/428-45-SL","slab",0,446.5,45,37],
["1169","DC539/502-22.5-SL","slab",0,520.5,22.5,37]
]) register(id,T,src,{l,r,a,g,sku,high:id.startsWith('H')});
for(const [r,sku] of [[103,1111],[140,1112],[177,1113]])for(const a of [30,60])register('C'+r+'-'+a,T,'mini',{r,a,sku});
for(const [r,sku] of [[117,176],[150,174],[183,172]])register('R'+r+'-45',K,'kc',{r,a:45,sku:'20-'+sku});
for(const [src,prefix,rows] of [
 ['ke','高架',[[400,248],[410,186],[420,124],[440,62],[505,249,45],[510,282,45],[520,315,45],[530,348,45],[531,348,30],[540,381,30],[401,248,0,33],[411,186,0,33],[422,124,0,33],[544,414,45,33]]],
 ['ke','高架PC',[[403,248],[413,186],[424,124],[441,62],[511,282,45],[521,315,45],[532,348,45]]],
 ['ks','PC',[[54,62],[28,124],[17,186],[7,248],[38,64]]],
 ['kc','PC',[[124,315,45],[114,282,45],[135,348,45],[152,718,15]]],
 ['kd','板式',[[6,248,0,33],[14,186,0,33],[25,124,0,33],[44,62,0,33]]],
 ['ks','供电',[[41,62],[55,62]]]
]) for(const [code,v,a,g=0] of rows){
 const sku='20-'+String(code).padStart(3,'0');
 register(sku,K,src,{name:prefix+' '+(g?'D':'')+(a?'R'+v+'-'+a:'S'+v),sku,g,high:src==='ke',...(a?{r:v-g/2,a}:{l:v})});
}
for(const [sku,name,w,d,h] of [
["019-3","车站B",470,40,50],
["018-3","车站A",390,60,50],
["055-3","长屋店铺B",80,80,50],
["054-3","长屋店铺A",80,80,50],
["168","在建楼D",30,50,120],
["167","在建楼C",60,50,150],
["005-4","农舍E",110,110,60],
["003-4","农舍C",110,110,60],
["001-4","农舍A",110,110,60],
["160-2","设计公寓",100,70,90],
["166","城市街区B 1",80,60,60],
["166","城市街区B 2",90,60,40],
["166","城市街区B 3",70,60,60],
["165","城市街区A 1",90,60,60],
["165","城市街区A 2",110,70,30],
["165","城市街区A 3",80,60,50],
["164","薄型楼B",140,60,220],
["163","薄型楼A",140,60,190],
["162","神社附属 1",50,50,40],
["162","神社附属 2",60,40,40],
["162","神社附属 3",20,50,30],
["162","神社附属 4",20,50,40],
["161","神社B",110,200,60],
["134-2","路口楼B",60,60,90],
["133-2","路口楼A",60,60,80],
["039-3","圆筒大楼",110,70,120],
["076-3","站前楼",80,60,60],
["075-3","出租车站",70,60,40],
["074-3","公交候车室",60,90,40],
["041-4","住宅B",60,50,50],
["040-4","住宅A",60,50,60],
["160","设计公寓",100,70,90],
["070-3","活动办公室",50,30,20],
["063-2","昭和楼C",80,70,170],
["159","电车库B",37,170,60],
["156","废墟",150,210,100],
["158","商店街B 1",60,50,70],
["158","商店街B 2",50,60,60],
["158","商店街B 3",50,60,60],
["157","商店街A 1",50,70,70],
["157","商店街A 2",50,60,60],
["157","商店街A 3",50,60,60],
["057-3","面馆与茶馆 1",90,60,50],
["057-3","面馆与茶馆 2",70,60,50],
["017-4","窄住宅B",40,50,60],
["016-4","窄住宅A",40,50,60],
["082-3","消防署B",120,110,90],
["131-2","店铺组合",50,60,50],
["155","办公工场B 1",60,50,30],
["155","办公工场B 2",40,50,30],
["154","办公工场A 1",50,50,30],
["154","办公工场A 2",60,50,40],
["130-2","商铺组合",45,55,55],
["034-3","公共浴场",90,120,80],
["122-2","三线砖车库",140,180,90],
["080-3","住宅D",60,70,70],
["079-3","住宅C",70,80,60],
["094-2","警署",120,130,100],
["065-2","医院B",200,90,110],
["072-2","在建楼B",60,60,60],
["071-2","在建楼A",60,50,50],
["062-2","昭和楼B",60,70,140],
["061-2","昭和楼A",60,70,140],
["051-3","教堂B",60,120,90],
["050-3","教堂A",70,120,70],
["024-3","渔港B",150,130,70],
["023-3","渔港A",190,130,80],
["073-3","站前组合 1",260,40,50],
["073-3","站前组合 2",110,70,50],
["004-4","农舍D",110,110,70],
["002-3","农舍B",110,110,60],
["128-2","特产店B",50,60,60],
["127-2","特产店A",60,60,60],
["111-3","木长屋杂货店 1",70,60,60],
["111-3","木长屋杂货店 2",80,60,60],
["110-3","平房与餐馆 1",110,70,60],
["110-3","平房与餐馆 2",80,60,70],
["109-3","洋房与诊所 1",90,60,40],
["109-3","洋房与诊所 2",90,60,60],
["152","拆除楼B",130,70,90],
["151","拆除楼A",70,70,150],
["153","百元店",150,150,90],
["095-2","电器与杂货店",70,60,50],
["150","货运站B",110,100,90],
["147","城市餐厅B",180,130,80],
["146","城市餐厅A",180,130,80],
["149","车站F",190,40,30],
["148","车站H",390,60,40],
["145","公交车库",200,150,50],
["144","巴士站",200,150,50],
["058-3","旅店 1",90,60,50],
["058-3","旅店 2",70,60,50],
["056-3","酱油店与仓库 1",70,60,50],
["056-3","酱油店与仓库 2",70,60,50],
["046-4","理发店与照相馆 1",45,55,55],
["046-4","理发店与照相馆 2",60,50,70],
["045-4","钟表店与酒铺 1",50,65,60],
["045-4","钟表店与酒铺 2",45,55,55],
["044-4","邮局与药房 1",45,55,55],
["044-4","邮局与药房 2",50,60,55],
["082-2","消防署B",120,110,90]
])register('TC'+sku+'-'+(name.split(' ')[1]||1), 'TOMYTEC','dc',{sku,name,w,d,h,approx:true,style:/楼|医院|公寓/.test(name)?'tower':/住宅|农舍/.test(name)?'house':/车库/.test(name)?'shed':'shop'});
for(const [src,rows] of [
 ['kp',[[200,'桥上站房',338,137],[210,'地面站房',125,73],[234,'近郊跨线桥',111,119],['245A','瑞士站房',181,92],['245B','高原站房',181,92],['211C','近郊站房橙顶',167,248],['211D','近郊站房灰顶',167,248]]],
 ['kl',[[241,'地方小站',124,97.3],[220,'地方站房',248,123],[221,'农业仓库',140,94],[221,'货运站台',278,41.5],[224,'地方跨线桥',98,79]]],
 ['kf',[[225,'木造机车库',184,94],[300,'电车库',187,96],[310,'值班室',150,75],[315,'站务室',58,28],[315,'信号所',61.5,40],[320,'单侧登车台',44,7],[321,'双侧登车台',49,9],[233,'乘务室',48,84],[233,'工具仓库',45,66],[233,'物资仓库',41,54],[233,'浴室',36,62],[233,'油库',33,42],[226,'休息室',35,85],[226,'工务室',40,101],[226,'工作室',35,85],[226,'储物间',24,34],[235,'铁路宿舍',62,81],[229,'煤台A',30,123],[229,'煤台B',32,79],[229,'灰场',30,62],[229,'砂场',30,62],[229,'水井',30,60],[227,'排水沟宽',4,123],[227,'排水沟窄',3,123]]]
])for(const [sku,name,w,d] of rows)register('23-'+sku+name,K,src,{sku:'23-'+sku,name,w,d,h:0,style:/站台|登车|排水/.test(name)?'platform':/车库/.test(name)?'shed':'hall'});
Object.assign(sources,{
 kpnt:'https://www.katomodels.com/product/n/unitrack_point',
 ku:'https://katousa.com/wp-content/uploads/2021/03/Download-N-Tracklist.pdf',
 tcross:'https://layouter.tomytec.co.jp/manual/tomix/s204crossing/index.html',
 tbig:'https://www.tomytec.co.jp/tomix/products/n/1273.html',
 fl:'https://www.fleischmann.de/uploads/Unternehmen/2/Relaunch_Website/Technik-Info_N-Gleis_mit_Schotterbett.pdf',
 at:'https://shop.atlasrr.com/c-705-n53.aspx'
});
for(const side of [-1,1]){
 const dir=side===1?'R':'L',txt=side===1?'右':'左';
 for(const [r,l,src,code] of [[280,140,'tbig',1273],[140,70,'mini',1231]])
  register('P'+dir+r,T,src,{name:txt+'岔 '+r+'-30',branch:side,br:r,ba:30,l,sku:code+(side<0?1:0)});
 for(const [r,l,no,code] of [[481,126,4,220],[718,186,6,202]])
  register('EP'+r+dir,K,'kpnt',{name:no+'号'+txt+'岔 EP'+r,branch:side,br:r,ba:15,l,sku:'20-'+(code+(side>0?1:0)),approx:true});
 register('X'+dir+'140-15',T,'tcross',{l:140,cross:145,ca:side*15,approx:true});
}
register('X37-90',T,'tcross',{l:37,cross:37,ca:90});
register('X90',K,'ku',{l:124,cross:124,ca:90,sku:'20-320'});
register('WX310',K,'ku',{name:'WX310 双渡线',px:true,g:33,l:310,sku:'20-210'});
for(const [code,name] of [['042','DS62'],['043','DS62 供电']])register('20-'+code,K,'ku',{sku:'20-'+code,g:33,l:62,name});
for(const [start,colors,l,g] of [[430,['红','绿','灰','银','黑'],248,0],[435,['绿','浅蓝','银','黑'],248,33],[460,['红','绿','灰','黑'],124,0]]){
 colors.forEach((col,i)=>{
  const id='20-'+(start+i+(start===460&&i===3?1:0));
  register(id,K,'ku',{sku:id,g,l,high:true,name:col+(g?'双线':'单线')+(l===248?'桁架桥':'板梁桥')})
 })
}
for(const [id,l,n] of [[9100,222],[9101,111],[9102,57.5],[9103,55.5],[9104,27.5],[9108,111,'供电'],[9112,111,'解钩'],[9114,111,'手动解钩'],[9115,55.5,'触点']])register('FL'+id,'Fleischmann','fl',{l,sku:id,name:(n||'直线')+' '+l});
for(const [r,angles,ids] of [[192,[45,15,7.5],[9120,9122,9123]],[225.6,[45,15,7.5],[9125,9127,9128]],[396.4,[30,15],[9130,9131]],[430,[30,15],[9135,9136]]])
 angles.forEach((a,i)=>register('FL'+ids[i],'Fleischmann','fl',{r,a,sku:ids[i],name:'R'+r+'-'+a}));
register('AT2501','Atlas','at',{l:127,sku:2501,name:'Code 80 直轨 5″'});

// Additional nominal geometries. A SKU may contain more than one component.
Object.assign(sources,{
 ps:'https://www.ccbrailroad.com.ar/manuales/peco_2002.pdf#page=20',
 ps2:'https://trainpanel.com/en/blog/peco-code-80-tracks',
 ks2:'https://www.katomodels.com/unitrackplan/common_parts_namelist.pdf',
 kt:'https://www.katomodels.com/product/n/unitram_expand_tvs',
 kb:'https://www.katomodels.com/product/n/diotown_bldg',
 tbr:'https://www.tomytec.co.jp/tomix/nyumon/tomixrail/img/tomixrail_standard.pdf',
 tre:'https://www.tomytec.co.jp/tomix/products/n/3277.html',
 tf:'https://www.tomytec.co.jp/tomix/products/img/20240411-8.pdf'
});
const brands=[T,K,'PECO','长鸣','TOMYTEC','Fleischmann','Atlas','通用','自定义'];
for(const [no,l] of [[1,87],[2,58],[10,87],[11,174]]){
 const id='ST-'+no;
 register(id,'PECO',no===10?'ps2':'ps',{name:id+(no===10?' 供电':' 直轨'),sku:id,l,special:no===10})
}
for(const [no,r,a] of [[3,228,22.5],[4,228,11.25],[12,228,45],[14,263.5,22.5],[15,263.5,45],[16,298.5,22.5],[17,298.5,45],[18,333.4,22.5],[19,333.4,45]]){
 const id='ST-'+no;
 register(id,'PECO',no>=16?'ps2':'ps',{sku:id,r,a})
}
for(const branch of [-1,1]){
 const side=branch===1?'右':'左',id=branch===1?'ST-5':'ST-6';
 register(id,'PECO','ps',{sku:id,name:id+' '+side+'岔',branch,l:87,br:228,ba:22.5,approx:true});
 const xid=branch===1?'ST-50':'ST-51';
 register(xid,'PECO','ps2',{sku:xid,name:xid+' '+side+'交叉',l:87,cross:87,ca:22.5*branch,approx:true})
}
for(const [num,name,w,d,slug] of [
 [203,'机车库',95,48,'engine-shed'],[208,'双坡站台雨棚',200,43,'apex-platform-canopy'],
 [210,'站台坡道（单件）',120,40,'platform-ramps-2-per-pack'],[229,'煤场',66,23,'coal-depot'],
 [204,'英式站房',110,32,'station-building'],[207,'车站雨棚',153,82,'gwr-station-train-shed'],
 [220,'石造货仓',90,70,'stone-goods-shed'],[223,'木造信号楼',60,25,'gwr-wooden-signal-box-inc-interior']]){
 const id='Ratio'+num;
 sources[id]='https://peco-uk.com/products/'+num+'-ratio-n-'+slug;
 register(id,'PECO',id,{sku:'RATIO '+num,name,w,d,h:0,style:'hall'})
}
for(const [l,sku] of [[29,'091'],[45.5,'091'],[33,'092'],[38,'092']])
 register('KS'+l,K,'ks2',{name:'S'+l+' 调整轨',sku:'20-'+sku,l});
for(const [num,l,name] of [['021',124,'平交道'],['026',124,'上轨器'],['032',64,'解钩轨'],['045',62,'转接轨'],['220/221L',60,'4 号左补轨'],['220/221R',60,'4 号右补轨']])
 register('K'+num,K,'ks2',{name,sku:'20-'+num,l,special:true});
register('R381-10',K,'ks2',{r:381,a:10,sku:'20-141'});
for(const [n,l] of [['014',186],['024',124],['033',62]]) register('40-'+n,K,'kt',{l,g:25,sku:'40-'+n,name:'UNITRAM '+l,system:'tram',special:true});
for(const [num,name,w] of [[436,'租户楼',112],[437,'时装大厦',112],[438,'商办楼 A',124],[439,'商办楼 B',124]]){
 for(const suffix of ['',num===439?'B':'C']){
  const sku='23-'+num+suffix;
  register(sku,K,'kb',{sku,name,w,d:112,h:0,style:'tower'})
 }
}
for(const [name,l,g,colors] of [
 ['曲弦大桁架桥',560,37,['红','绿']],['单线桁架桥',280,0,['蓝','红','深绿']],
 ['复线桁架桥',280,37,['蓝','绿','米白']],['复线混凝土桥',280,37,['灰']],
 ['低桁架桥',140,0,['蓝','红']],['上承板梁桥',140,0,['红','深绿']],
 ['下承板梁桥',140,0,['蓝']],['混凝土拱桥',140,0,['灰']],['槽形梁桥',70,0,['红','深绿']],
 ['栈桥',280,0,['象牙白']]]){
 for(const col of colors){
  const key=name+' '+col;
  register('T-'+key,T,name==='栈桥'?'tre':'tbr',{l,g,high:true,name:key,bridge:true,sku:name==='栈桥'?3277:undefined})
 }
}
for(const [l,variants] of [[140,['普通','石板']],[70,['普通','石板','绿化']]])
 for(const type of variants)register('WT'+l+type,T,'tbr',{l,name:'路面 S'+l+' '+type,special:true,system:'tram'});
for(const [n,title] of [[4236,'Seicomart'],[4237,'全家']]){
 const src=n===4236?'tc':'tf';
 for(const [key,name,d] of [['A','店面',70],['B','停车区',75],['C','含停车区',145]])
 register('T'+n+key,T,src,{sku:n,name:title+' '+name,w:140,d,h:0,style:key==='B'?'road':'shop'})
}
Object.assign(catalog.store,{sku:4235,h:0});
catalog.shops.h=0;
register('pier','通用',null,{name:'单柱桥墩',w:22,d:18,h:52,style:'pier',approx:true});
register('portal','通用',null,{name:'门式桥墩',w:84,d:18,h:52,style:'pier',opening:60,approx:true});
for(const c of Object.values(catalog)){
 if(c.id.startsWith('20-4')&&c.name.includes('桥'))c.bridge=true;
 if(!c.w&&(c.px||c.cross||c.branch))c.approx=true;
}
