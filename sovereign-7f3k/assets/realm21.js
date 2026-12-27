// V21 campaign rules. State is plain data so snapshots survive a JSON round trip.
window.Realm21=(()=>{
 const Math=window.Math,clip=(n,a=0,b=100)=>Math.min(b,Math.max(a,n)),sum=a=>a.reduce((n,v)=>n+v,0);
 const eras={
 1206:['Horse pastures','Felt workshops','Tribute camp','Steppe assembly','horses','cloth'],
 1299:['Frontier grain fields','Village blacksmiths','Caravanserai','Frontier council','grain','iron'],
 1453:['Grain wharf','Bombard foundry','Imperial shipyard','Straits council','grain','gunpowder'],
 1481:['Silk gardens','Silk looms','Customs house','Customs reform','silk','cloth'],
 1512:['Granary','Powder mill','Royal mint','Treasury reform','grain','gunpowder'],
 1520:['Timber yard','Naval dockyard','Aqueduct','Waterworks charter','timber','ships'],
 1526:['Horse breeding','Matchlock works','Bazaar','Provincial charter','horses','gunpowder'],
 1566:['Stone quarry','Silk works','Civic foundation','Public works charter','stone','silk'],
 1683:['Grain depots','Artillery works','Coffee exchange','Supply commission','grain','gunpowder'],
 1800:['Coal mine','Steam mill','Merchant bank','Mechanisation','coal','cloth'],
 1914:['Coal mine','Steel mill','Rail terminal','Rail mobilisation','coal','steel'],
 1939:['Oil wells','Aircraft factory','Radar station','Air defence','oil','aircraft'],
 1947:['Cotton fields','Textile mill','Hydroelectric dam','Reconstruction','cotton','cloth'],
 2026:['Solar farm','Technology park','Container port','Grid transition','electricity','chips']
 };
 const fields={cloth:['Cloth',1.1],water:['Water',.22],meat:['Meat',.8],fuel:['Fuel',1.1],coal:['Coal',.9],steel:['Steel',1.5],oil:['Oil',1.3],equipment:['Equipment',2],aircraft:['Aircraft parts',3],cotton:['Cotton',.8],ships:['Ship fittings',1.4],chips:['Microchips',3],goods:['Household goods',1.1]};
 const era=p=>eras[p.startYear]||eras[2026],industrial=p=>p.startYear>=1800;
 const products=new WeakMap(),lists=new WeakMap();
 function goods(p,base){
  if(lists.has(p))return lists.get(p);
  const ids=new Set(['water','meat','cloth','fuel',...era(p).slice(4)]);
  if(industrial(p))for(const k of ['coal','steel','oil','equipment','goods','cotton'])ids.add(k);
  const out=base.map(item=>p.startYear<1400&&item.id==='gunpowder'?{...item,name:'Siege supplies',icon:'◆'}:item);
  for(const id of ids)if(fields[id]&&!out.some(r=>r.id===id))out.push({id,name:fields[id][0],price:fields[id][1],icon:'◆',food:['water','meat'].includes(id)});
  lists.set(p,out);return out
 }
 function production(p,base){
  if(products.has(p))return products.get(p);
  const out=base.filter(b=>p.startYear>=1400||b.id!=='powder-mill').map(b=>({...b}));
  const add=(id,name,output,input={},power=0,days=28)=>out.push({id,name,output,input,power,days,cost:.65+days/100,icon:'◆',buildCost:p.mode==='modern'?{concrete:55}:{stone:45},desc:'Adds daily output while inputs are available.'});
  if(p.mode==='empire'){add('well','Wells and cisterns',{water:55});add('weavers','Weaving houses',{cloth:16});add('charcoal','Charcoal kilns',{fuel:14},{timber:8});}
  add('herds','Livestock farms',{meat:20},{[p.mode==='modern'?'cereal':'grain']:6});
  if(industrial(p)){
   add('coalpit','Coal mine',{coal:45});
   add('steelmill','Steelworks',{steel:25},{iron:9,coal:8},-6);
   if(p.mode==='empire'){add('pump','Oil works',{oil:34});add('station','Power works',{},{coal:5},87);}
   add('refinery',p.startYear<1900?'Fuel works':'Oil refinery',{fuel:29},p.startYear<1900?{coal:8}:{oil:9},-5);
   add('cotton-fields','Cotton fields',{cotton:25});
   add('textiles','Textile mills',{cloth:24},{cotton:8},-3);
   add('goods-works','Household workshops',{goods:35},{cloth:4},-4);
   add('arsenal','Equipment works',{equipment:16},{steel:5},-8);
   if(p.mode==='modern')add('windfarm','Wind farm',{}, {},76,42)
  }
  products.set(p,out);return out
 }
 const index=new WeakMap();
 function regions(p){
  if(!index.has(p))index.set(p,p.countries.flatMap(n=>n.regions.map(r=>({...r,home:n.id}))));
  return index.get(p)
 }
 function held(g,p){return regions(p).filter(r=>g.owners[r.id]===g.countryId)}
 function sync(g,p){
  const v=g.realm21??={cities:{},history:[],log:[],months:[],opening:g.treasury,policy:'balanced',memory:{},event:null,renown:0};
  for(const r of held(g,p)){
   const old=v.cities[r.id];
   if(!old)v.cities[r.id]={loyalty:r.home===g.countryId?72:42,wealth:50,governor:'steward',levels:[0,0,0],work:null,held:true};
   else if(!old.held){old.held=true;old.loyalty=38}
  }
  for(const [id,t] of Object.entries(v.cities))if(g.owners[id]!==g.countryId&&t.held){t.held=false;t.work=null;t.levels=t.levels.map(n=>Math.max(0,n-1))}
  return v
 }
 const workforce=r=>Math.max(60,Math.floor(r.pop*350000));
 const workers=r=>Math.max(3,Math.floor(workforce(r)*.07));
 const units=t=>sum(t.levels);
 function project(g,p,r,k){
  const t=g.realm21.cities[r.id],n=t.levels[k],a=era(p),country=d1(p,g.countryId);
  const factor=1+n*.65,days=Math.ceil((14+k*7)*factor);
  const cost=country.gdp*(.004+.0015*k)*factor;
  const staff=workers(r),capacity=Math.max(2,Math.min(200,r.pop*1.3+2));
  const good=k===2?(p.startYear===1947?'electricity':p.startYear===1520?'water':'income'):a[4+k];
  const output=good==='income'?country.gdp*.012/365/Math.max(1,country.regions.length):good==='electricity'?60:capacity*(k===1?.65:1);
  const input=k!==1?null:({iron:'timber',cloth:industrial(p)?'cotton':p.startYear===1481?'silk':null,gunpowder:'iron',aircraft:'steel',steel:'coal',ships:'timber',chips:'rareEarth',silk:'water'})[good];
  const title=k===1&&p.startYear===1453&&g.countryId!=='ottoman'?'Metal foundry':a[k];
  return {title,good,output,input,staff,cost,days,n}
 }
 function active(g,p,r){
  const t=g.realm21?.cities[r.id];if(!t||!t.held)return 0;
  return (t.loyalty<25?.4:1)*(t.governor==='merchant'?1.12:1)*(g.occupied?.includes(r.id)&&!g.garrisoned?.includes(r.id)?.7:1)*(1+(g.researchCompleted?.length||0)*.012)
 }
 function local(g,p,prod,cons){
  let electricity=0;
  const give=(k,n)=>prod[k]=(prod[k]||0)+n;
  const cities=held(g,p);
  for(const k of [0,2,1])for(const r of cities){
   const t=g.realm21?.cities[r.id];if(!t?.levels[k])continue;
   const b=project(g,p,r,k);
   let q=b.output*t.levels[k]*active(g,p,r);
   if(b.input){
    const available=Math.max(0,(g.resources[b.input]||0)+(prod[b.input]||0)-(cons[b.input]||0));
    q=Math.min(q,available*2);cons[b.input]=(cons[b.input]||0)+q*.5
   }
   if(b.good==='electricity')electricity+=q;else if(b.good!=='income')give(b.good,q)
  }
  return electricity
 }
 function households(g,p,prod,cons,land,ind){
  const pop=Math.max(0,g.population),v=g.realm21,modern=p.mode==='modern';
  // Household quantities are per million residents. Land capacity stays fixed as population grows.
  const season=1+.12*Math.sin((g.day-120)*2*Math.PI/365);
  const ration=v?.policy==='ration'?.82:1;
  const need=(id,rate,yieldRate,agri=false)=>{
   cons[id]=pop*rate*(['bread','meat'].includes(id)?ration:1);
   prod[id]=land*yieldRate*(agri?season:1);
  };
  need('bread',1.6,1.49);if(v?.charterEnd>g.day)prod.bread*=1.15;need('meat',.32,.34,true);need('water',2,2.07);need('cloth',.23,.245);need('fuel',.33,.34);
  need(modern?'cereal':'grain',1.2,1.52,true);
  if(!modern){cons.gunpowder=p.startYear<1400?0:g.wars.length?ind*12:ind*3;if(p.startYear<1400)prod.gunpowder=ind*2}
  if(industrial(p)){
   need('goods',.4,.41);prod.cotton=land*.2;
   prod.coal=ind*24;cons.coal=ind*18;prod.steel=ind*13;cons.steel=ind*10;
   if(!modern){prod.oil=ind*18;cons.oil=ind*15;prod.equipment=ind*12;cons.equipment=ind*10}
   if(modern){prod.fruit=land*.51;cons.fruit=pop*.5;prod.sweets=land*.2;cons.sweets=pop*.2}
  }
  if(g.wars.length){const food=Math.min(1000,g.army*.023);cons.bread+=food;cons[industrial(p)?'fuel':'meat']+=food*.4}
 }
 function finance(g,p,gdp){
  let returns=0,upkeep=0;const v=g.realm21;
  if(v)for(const r of held(g,p)){
   const t=v.cities[r.id];if(!t)continue;
   const b=project(g,p,r,2);if(b.good==='income')returns+=b.output*t.levels[2]*active(g,p,r);
   returns+=r.pop*(t.wealth-50)*.000005;
   upkeep+=gdp*.0025*units(t)/365/Math.max(1,d1(p,g.countryId).regions.length)
  }
  return {returns,upkeep}
 }
 function note(g,text,pause=false){
  const v=g.realm21;v.log.unshift({day:g.day,text});v.log.length=Math.min(v.log.length,32);g.news.unshift(text);
  if(pause&&!g.autoPause)g.autoPause={day:g.day,reason:text}
 }
 function action(g,kind,id,k){
  const p=s3(g),v=sync(g,p),r=held(g,p).find(r=>r.id===id),t=r&&v.cities[id];
  if(kind==='balance'){
   const b=Realm21.budget(g);if(!b)return 'Review current rates in Economy.';
   g.taxes=b.taxes;g.stats.taxChanged=true;note(g,'Recurring budget balanced with rates of '+g.taxes.join(' / ')+'%.')
  }else if(kind==='build'&&t){
   const b=project(g,p,r,k);if(b.n>=3||t.work)return 'Finish the current works or select a different site.';
   if(g.treasury<b.cost)return 'Insufficient funds.';
   g.treasury-=b.cost;t.work={k,total:b.days,left:b.days};note(g,b.title+' commissioned in '+r.name);
  }else if(kind==='govern'&&t)t.governor=k;
  else if(kind==='policy')v.policy=id;
  else if(kind==='event'&&v.event){
   const ev=v.event,cost=d1(p,g.countryId).gdp*.007;
   if(id==='invest'&&g.treasury<cost)return 'Insufficient funds.';
   if(id==='invest'){g.treasury-=cost;v.renown++;g.approval=clip(g.approval+3);for(const x of Object.values(v.cities))if(x.held)x.wealth=clip(x.wealth+4)}
   else {g.stability=clip(g.stability+2);g.approval=clip(g.approval-1)}
   if(id==='invest'){v.charterEnd=g.day+150}else{v.review=g.day+90}
   v.history.push({day:g.day,name:ev.name,choice:id});v.event=null;note(g,ev.name+' · '+(id==='invest'?'funded':'deferred'));
  }else if(kind==='envoy'||kind==='fortify'){
   if(!v.threat||v.threat.id!==id)return 'The situation has changed.';
   const cost=d1(p,g.countryId).gdp*(kind==='envoy'?.008:.012);
   if(g.treasury<cost)return 'Insufficient funds.';
   g.treasury-=cost;
   if(kind==='envoy'){g.relations[id]=clip((g.relations[id]||0)+30,-100,100);v.memory[id]=g.day+100}
   else v.defence=g.day+150;
   v.threat=null;note(g,kind==='envoy'?'Envoys have secured a temporary standstill.':'Defensive works are ready for 150 days.')
  }else if(kind==='sell'){
   const offer=buyer(g,p);if(!offer||offer.resource!==id||offer.partner!==k)return 'Refresh the bid.';
   g.resources[id]-=offer.qty;g.contracts.push(offer);g.stats.deals++;v.lastSale=g.day;note(g,'Shipment dispatched to '+d1(p,k).name)
  }else if(kind==='supply'){
   const w=g.wars.find(w=>w.enemy===id);if(!w)return 'No active front.';
   const amount=Math.max(2,g.army*.2);if(g.resources.bread<amount)return 'More bread required.';
   if((w.supply??100)>=95)return 'The supply train is already full.';
   g.resources.bread-=amount;w.supply=clip(w.supply+25);note(g,'Supplies delivered to the front.')
  }else if(kind==='peace'){
   const w=g.wars.find(w=>w.enemy===id);if(!w)return 'No active front.';
   const cost=peacePrice(g,p,w);
   if(g.treasury<cost)return 'Insufficient funds for the armistice.';
   g.treasury-=cost;g.wars=g.wars.filter(a=>a.enemy!==id);g.relations[id]=-30;g.actionDays[id+':peace']=g.day;v.memory[id]=g.day+180;if(g.sv9?.blockade?.id===id)g.sv9.blockade=null;note(g,'Armistice signed with '+d1(p,id).name+'. Current borders stand.');
  }else return 'This action is no longer available.';
  return 'Decision recorded.'
 }
 function peacePrice(g,p,w){return d1(p,g.countryId).gdp*.015*clip(1+((w.enemyProgress||0)-(w.progress||0))/100-(w.weariness||0)/200,.3,2)}
 function buyer(g,p){
  if(g.day-(g.realm21?.lastSale??-30)<14)return;
  const market=x4(g).flows;
  const seller=Object.keys(market).filter(k=>market[k].net>0&&market[k].stock>market[k].cons*20+100).sort((a,b)=>market[b].net-market[a].net)[0];
  if(!seller)return;
  const partner=Object.keys(g.embassies).find(id=>oe(g,id)&&strategyTrade(g,id));
  if(!partner)return;
  const f=market[seller],quote=Jl(g,partner,seller),qty=Math.floor(Math.min(quote.limit,500,f.stock-f.cons*20)),price=quote.price*.92;
  if(qty<100)return;
  const days=_l(p,partner,g.countryId);
  return {id:'bid-'+g.day,partner,resource:seller,kind:'sell',qty,price,total:price*qty/1000,daysLeft:days,totalDays:days,signedDay:g.day}
 }
 function opening(g,p){
  const v=sync(g,p);return {cash:v.opening,stock:{...g.resources},arrivals:g.contracts.filter(c=>c.daysLeft<=1)}
 }
 function close(g,p,start,eco,flow){
  const v=sync(g,p),heldNow=held(g,p),def=flow.deficits;
  const hunger=def.includes('bread')||def.includes('water'),fatigue=v.policy==='ration';
  if(hunger){g.approval=clip(g.approval-.23);g.indicators.populationIndex*=.99986}
  if(fatigue)g.approval=clip(g.approval-.07);
  if(!def.length&&flow.flows.bread.net>0){g.indicators.populationIndex*=1.000009;g.approval=clip(g.approval+.045)}
  for(const r of heldNow){
   const t=v.cities[r.id];
   if(t.work&&--t.work.left<=0){
    const k=t.work.k;t.levels[k]++;t.work=null;g.stats.built++;
    note(g,project(g,p,r,k).title+' completed in '+r.name,true)
   }
   t.loyalty=clip(t.loyalty+(hunger?-.45:.02)+(t.governor==='warden'?.07:t.governor==='merchant'?-.04:0)+(g.approval-55)*.002);
   t.wealth=clip(t.wealth+(def.length?-.025:.008)+units(t)*.004+(t.governor==='steward'?.012:0));
   if(t.loyalty<20&&g.day%30===0){g.stability=clip(g.stability-2);note(g,r.name+' is on strike. Local output has fallen.',true)}
  }
  Realm21.rivalry(g,p);
  if(!v.event&&(g.day%180===60||v.review===g.day)){
   if(v.review===g.day)v.review=0;
   const follow=v.history.at(-1),name=follow?.choice==='invest'?'Extension of '+era(p)[3].toLowerCase():era(p)[3];
   v.event={name,day:g.day,review:follow?.choice==='wait'};note(g,name+' awaits your decision in Provinces.',true)
  }
  if(v.threat&&(v.threat.until<g.day||g.wars.some(w=>w.enemy===v.threat.id)))v.threat=null;
  const date=new Date(Date.UTC(p.startYear,0,1+g.day)),key=date.toISOString().slice(0,7);
  if(v.months[0]?.key!==key){v.months.unshift({key,open:start.cash,goods:{},exports:0,other:0,recurring:0});v.months.length=Math.min(v.months.length,12)}
  const m=v.months[0],sold=sum(start.arrivals.filter(a=>a.kind==='sell').map(a=>a.total));
  const extra=g.treasury-start.cash-eco.net;
  m.exports+=sold;m.other+=extra-sold;m.recurring+=eco.net;m.end=g.treasury;
  for(const [id,f] of Object.entries(flow.flows)){
   const row=m.goods[id]??={made:0,used:0,bought:0,sold:0};
   row.made+=f.prod;row.used+=Math.min(f.cons,(start.stock[id]||0)+f.prod);
   for(const a of start.arrivals)if(a.resource===id)row[a.kind==='buy'?'bought':'sold']+=a.qty;
  }
  const line=g.ledger.at(-1);
  Object.assign(line,{opening:start.cash,treasury:g.treasury,net:g.treasury-start.cash,income:eco.income+sold+Math.max(0,extra-sold),expenses:eco.expenses+Math.max(0,sold-extra),exports:sold,other:extra-sold});
  v.opening=g.treasury;
 }
 function hostile(g,p,c){
  const v=g.realm21;if(!c||!v)return false;
  if((v.memory[c.id]??-1)>g.day)return false;
  if(!v.threat||v.threat.id!==c.id){
   const days=24+Math.floor(Math.random()*30);
   v.threat={id:c.id,until:g.day+days+42,ready:g.day+days};
   note(g,c.name+' is mobilising. Review options in Provinces.',true);return false
  }
  return g.day>=v.threat.ready
 }
 return {goods,production,households,local,finance,sync,opening,close,hostile,action,project,held,era,workers,workforce,units,buyer,peacePrice,industrial};
})();

// Mount in the normal session panel so map, fullscreen and back navigation stay intact.
Realm21.Panel=function Provinces({g,p,update,go,focus}){
 const R=Realm21,v=g.realm21,all=R.held(g,p),[rid,setRid]=D(window.__province21||all[0]?.id),[tab,setTab]=D('District'),[month,setMonth]=D(0);
 const r=all.find(a=>a.id===rid)||all[0];
 if(!v||!r)return c('p',{children:'No controlled provinces.'});
 const culture=R.theme(p,g.countryId),t=v.cities[r.id],flow=x4(g),money=n=>j(p,n,g.countryId),fmt=n=>Number(n.toFixed(2)).toLocaleString('en-US'),signed=n=>(n>0?'+':'')+fmt(n);
 const title=id=>L1(p,id)?.name||({income:'revenue',electricity:'MW'})[id]||id;
 const doIt=(...args)=>()=>update(next=>R.action(next,...args));
 let key=0;
 const el=(type,cls,...children)=>c(type,{className:cls,children:children.flat(2)},key++);
 const box=(...items)=>el('article','r21box',items),h=s=>el('h3','',s),line=s=>el('p','',s),row=(...xs)=>el('div','r21row',xs);
 const button=(label,fn,active=false,disabled=false)=>c('button',{type:'button',className:active?'on':'',disabled,onClick:fn,children:label},key++);
 const metric=(label,val,tone='')=>el('div','r21metric '+tone,el('small','',label),el('b','',val));
 const table=(heads,body)=>el('div','r21scroll',el('table','',el('thead','',el('tr','',heads.map(q=>el('th','',q)))),el('tbody','',body.map(a=>el('tr','',a.map((q,i)=>el('td',i===0?'first':typeof q==='number'&&q<0?'red':'',typeof q==='number'?fmt(q):q)))))));
 const sections=[],cards=[],tabs=['District','Supplies','Routes','Council','Accounts'];
 const dates=n=>g9(p,n);
 if(v.threat){
  const id=v.threat.id,n=d1(p,id),base=d1(p,g.countryId).gdp;
  sections.push(box(h(n.name+' is mobilising'),line('Possible attack from '+dates(v.threat.ready)+'. Relations '+Math.round(g.relations[id])+'. A pact or stronger army may also deter them.'),
   row(button('Send envoys · '+money(base*.008),doIt('envoy',id)),button('Fortify · '+money(base*.012),doIt('fortify',id)),button('Diplomacy',()=>go('diplomacy')))))
 }
 if(v.event)sections.push(box(h(v.event.name),line((v.event.review?'Your earlier petition returns. ':'')+(R.history[p.startYear]||R.history[2026])),line('Invest for +15% bread output for 150 days, +3 approval and +4 prosperity across your provinces. Deferring grants +2 stability at the cost of 1 approval.'),
  row(button('Invest · '+money(d1(p,g.countryId).gdp*.007),doIt('event','invest')),button('Defer',doIt('event','wait')))));
 if(tab==='District'){
  const anchor=SVAtlas.anchor(SVFrontiers.geometry(p,r.id)),place=r.home===g.countryId&&all.length===1?y1(p.id,g.countryId)[0]:r.name;
  const residentCount=g.population*r.pop/Math.max(.00001,all.reduce((a,b)=>a+b.pop,0));
  sections.push(el('div','r21select',c('select',{'aria-label':'Choose province',value:r.id,onChange:e=>setRid(window.__province21=e.target.value),children:all.map(a=>c('option',{value:a.id,children:a.name},a.id))},key++),anchor&&button('Find on map',()=>focus(anchor.lon,anchor.lat))));
  sections.push(box(h(place),el('div','r21stats',metric('Residents',a2(residentCount*1e6)),metric('Loyalty',Math.round(t.loyalty)+'%',t.loyalty<25?'red':''),metric('Prosperity',Math.round(t.wealth)+'/100'),metric('Local jobs',a2(R.workers(r)*R.units(t)))),row(...['steward','merchant','warden'].map(a=>button(a[0].toUpperCase()+a.slice(1),doIt('govern',r.id,a),t.governor===a))),
    line(culture[1]+' · '+({steward:'A steward raises prosperity and local tax receipts.',merchant:'A merchant raises local output by 12% at a cost to loyalty.',warden:'A warden improves loyalty. Strikes below 20 loyalty disrupt production.'}[t.governor]))));
  if(g.day<10&&!t.work&&!R.units(t))sections.push(line('Start by commissioning a local project. Return to the map, tap the date and advance time. Check Supplies to see what changed.'));
  for(let k=0;k<3;k++){
   const b=R.project(g,p,r,k),work=t.work?.k===k?t.work:null,up=b.good==='income'?money(b.output):fmt(b.output)+' '+title(b.good);
   cards.push(box(el('small','tag','LEVEL '+b.n+' / 3'),h(b.title),line('+'+up+' per day at full output'+(b.input?' · needs '+fmt(b.output/2)+' '+title(b.input):'')),line(a2(b.staff)+' jobs per level · '+b.days+' days'),work?[c('progress',{max:work.total,value:work.total-work.left},key++),line(work.left+' days remaining')]:button(b.n===3?'Fully upgraded':(b.n?'Upgrade':'Build')+' · '+money(b.cost),doIt('build',r.id,k),false,b.n===3||!!t.work||g.treasury<b.cost)))
  }
  sections.push(el('div','r21grid',cards),line('All provincial maintenance · '+money(S2(g).upkeep)+'/day. Losing a province cancels local work and damages one level of each site.'),row(button('National construction',()=>go('ministries')),button('Research',()=>go('research'))))
 }
 if(tab==='Supplies'){
  const need=Object.entries(flow.flows).filter(([id,f])=>f.daysLeft<12&&f.net<0);
  sections.push(box(h('Daily balance'),line('Reserves below 12 days trigger a warning. A missed ration affects your population only when supplies run out.'),line(need.length?need.map(([id,f])=>title(id)+' · '+Math.floor(f.daysLeft)+' days').join('   /   '):'No imminent shortages.'),row(button('Normal portions',doIt('policy','balanced'),v.policy==='balanced'),button('Ration bread and meat',doIt('policy','ration'),v.policy==='ration')),line('Rationing saves 18% of bread and meat demand and costs daily approval.')));
  if(R.industrial(p))sections.push(row(metric('Supply',fmt(flow.powerSupply)+' MW'),metric('Demand',fmt(flow.powerDemand)+' MW'),metric('Spare',signed(flow.powerNet)+' MW',flow.powerNet<0?'red':'')));
  sections.push(table(['Goods','Made','Demand','Net','Stock','Cover'],Object.entries(flow.flows).map(([id,f])=>[title(id),f.prod,f.cons,el('span',f.net<0?'red':'green',signed(f.net)),f.stock,f.net>=0?'Stable':flow.deficits.includes(id)?'Unmet':Math.floor(f.daysLeft)+' d'])),row(button('Order imports',()=>go('trade')),button('Build capacity',()=>go('ministries'))));
 }
 if(tab==='Routes'){
  const a=R.buyer(g,p);
  sections.push(box(h('Buyers for your surplus'),a?[line(d1(p,a.partner).name+' offers '+money(a.total)+' for '+a.qty+' '+title(a.resource)+'. Payment on delivery in '+a.daysLeft+' days.'),button('Dispatch goods',doIt('sell',a.resource,a.partner))]:line('No eligible bid. Keep 20 days of domestic demand plus 100 units, an open embassy and 14 days between bids.'),button('Trade market',()=>go('trade'))));
  for(const q of g.contracts)cards.push(box(h(d1(p,q.partner).name),line((q.kind==='buy'?'Import · ':'Export · ')+q.qty+' '+title(q.resource)),c('progress',{max:q.totalDays||q.daysLeft,value:(q.totalDays||q.daysLeft)-q.daysLeft},key++),line(dates(g.day+q.daysLeft)+' · '+money(q.total)+' · '+(q.kind==='buy'?'prepaid':'due on arrival'))));
  sections.push(cards.length?el('div','r21grid',cards):line('No shipments in transit.'));
 }
 if(tab==='Council'){
  sections.push(box(h(culture[0]+' · Frontier intelligence'),line(v.league?.length>1?'Defensive league · '+v.league.map(id=>d1(p,id).name).join(', ')+' · 15% stronger defence.':'No active defensive league.'),line(v.defence>g.day?'Defensive works active until '+dates(v.defence):'The council will warn you of a hostile mobilisation.'),line('Fleet · '+(g.sv9?.fleet||0)+' ships'+(g.sv9?.blockade?' · Blockading '+g.sv9.blockade.name:'')),line('Funded initiatives · '+v.renown+'   /   Mandate review · '+dates(g.mandate.nextDay)),row(button('Diplomacy',()=>go('diplomacy')),button('Military command',()=>go('military')),button('Laws',()=>go('govern')))));
  for(const w of g.wars)sections.push(box(h(d1(p,w.enemy).name),line('Supply '+Math.round(w.supply??100)+'% · enemy advance '+Math.round(w.enemyProgress||0)+'%'),row(button('Resupply · '+fmt(Math.max(2,g.army*.2))+' bread',doIt('supply',w.enemy)),button('Armistice · '+money(R.peacePrice(g,p,w)),doIt('peace',w.enemy))),line('An armistice preserves current borders and deters a new attack for 180 days.')));
  const rivals=p.countries.filter(a=>a.id!==g.countryId).sort((a,b)=>g.relations[a.id]-g.relations[b.id]).slice(0,6);
  sections.push(table(['Rival','Posture','Relations','Army'],rivals.map(a=>[a.name,g.world?.nations?.[a.id]?.posture||a.personality,g.relations[a.id]||0,g.aiArmy[a.id]||0])),box(h('Council records'),v.log.length?v.log.slice(0,10).map(a=>line(dates(a.day)+' · '+a.text)):line('Decisions and warnings will appear here.')))
 }
 if(tab==='Accounts'){
  const budget=R.budget(g);
  if(budget)sections.push(box(h('Budget outlook'),line('At today’s rate the treasury covers '+budget.days+' days. Raising rates to '+budget.taxes.join(' / ')+'% would leave '+money(budget.net)+' per day. Higher taxes can reduce approval.'),row(button('Apply these rates',doIt('balance')),button('Adjust manually',()=>go('economy')))));
  else if(S2(g).net<0)sections.push(box(h('Recurring shortfall'),line('Taxes alone may not cover daily costs. Review services and military commitments.'),button('Review spending',()=>go('economy'))));
  const m=v.months[month]||v.months[0];
  if(!m)sections.push(line('Advance one day to close the first accounts.'));
  else sections.push(row(button('Earlier',()=>setMonth(month+1),false,month+1>=v.months.length),h(m.key),button('Later',()=>setMonth(month-1),false,!month)),
   el('div','r21stats',metric('Opening',money(m.open)),metric('Recurring net',money(m.recurring)),metric('Export receipts',money(m.exports)),metric('Other changes',money(m.other)),metric('Closing',money(m.end)),metric('Net change',money(m.end-m.open))),
   line('Other changes include purchases, projects, aid, loans and campaign settlements. New orders post on the next day. Quantities below count delivered trade.'),
   table(['Goods','Made','Used','Imports','Exports'],Object.entries(m.goods).map(([id,a])=>[title(id),a.made,a.used,a.bought,a.sold])));
  sections.push(button('Daily ledger',()=>go('ledger')))
 }
 return el('div','realm21',el('nav','r21tabs',tabs.map(a=>button(a,()=>setTab(a),a===tab))),sections)
};

// Local, non-musical cues. Sound is unlocked by a user gesture only.
Realm21.cue=(()=>{
 let audio;
 return (kind,enabled,year)=>{
  if(!enabled||document.hidden)return;
  try{
   const Audio=window.AudioContext||window.webkitAudioContext;
   if(!Audio)return;
   if(!audio&&kind!=='tap')return;
   audio??=new Audio();if(audio.state==='suspended'&&kind==='tap')audio.resume().catch(()=>{});
   if(audio.state!=='running')return;
   const now=audio.currentTime,war=kind==='war',dur=war?.39:kind==='built'?.15:.055;
   const osc=audio.createOscillator(),gain=audio.createGain();
   osc.type=war?'triangle':'sine';
   osc.frequency.setValueAtTime(war?155:kind==='built'?1350:year<1800?460:760,now);
   osc.frequency.exponentialRampToValueAtTime(war?35:kind==='built'?580:130,now+dur);
   gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(war?.115:.046,now+.004);
   gain.gain.exponentialRampToValueAtTime(.0001,now+dur);osc.connect(gain);gain.connect(audio.destination);
   osc.start(now);osc.stop(now+dur+.005);osc.onended=()=>{osc.disconnect();gain.disconnect()}
  }catch{}
 }
})();
Realm21.theme=function(p,id){
 const lex={ottoman:['Divan','Beylerbeyi','Guilds'],byzantium:['Imperial court','Strategos','Merchants'],babur:['Durbar','Subahdar','Guilds'],timurids:['Council','Commander','Caravans'],papal:['Curia','Legate','Guilds'],austria:['Court','Governor','Estates']};
 if(p.startYear>=1900)return ['Cabinet','Governor','Industry'];
 return lex[id]||['Council','Governor','Merchants']
};
Realm21.rivalry=function(g,p){
 const v=g.realm21;
 if(g.day%30)return;
 const near=p.countries.filter(c=>c.id!==g.countryId&&g.aiArmy[c.id]>0).sort((a,b)=>g.relations[a.id]-g.relations[b.id]);
 const enemies=near.filter(c=>g.relations[c.id]<-40&&!g.treaties[c.id]?.some(t=>['nap','alliance','marriage'].includes(t))&&!(v.memory[c.id]>g.day));
 const last=v.league||[];
 v.league=(g.stats.captured||0)>=2?enemies.slice(0,3).map(c=>c.id):[];
 if(v.league.length>1&&last.length<2){
  const msg='A defensive league forms · '+v.league.map(id=>d1(p,id).name).join(', ');
  g.news.unshift(msg);v.log.unshift({day:g.day,text:msg});g.autoPause??={day:g.day,reason:msg};
 }
};
Realm21.history={
 1206:'A gathering of clans requests new remount stations along the steppe routes.',
 1299:'Merchants seek an escort and a sheltered market on the frontier.',
 1453:'Shipwrights seek a supply depot for the contested straits.',
 1481:'Silk traders offer to finance a customs network under a new charter.',
 1512:'Provincial officers ask for inspectors to oversee mint accounts.',
 1520:'Builders petition for waterworks to support growing districts.',
 1526:'Newly settled households seek irrigation and access to the markets.',
 1566:'Master builders propose a public foundation for the next generation.',
 1683:'Quartermasters propose a chain of depots before the campaigning season.',
 1800:'Artisans seek training as steam-powered machinery reaches more workshops.',
 1914:'Railway operators ask for a civilian freight reserve during mobilisation.',
 1939:'Municipal engineers propose emergency transport and civil protection.',
 1947:'Local committees seek reconstruction loans for displaced families.',
 2026:'Regional utilities propose a grid upgrade to reduce outages.'
};

// Quote the smallest uniform, capped tax adjustment that covers recurring costs.
Realm21.budget=function(g){
 const current=S2(g);if(current.net>=0)return null;
 for(let delta=1;delta<=8;delta++){
  const taxes=g.taxes.map(x=>Math.min(45,x+delta));
  if(taxes.some((v,i)=>v<g.taxes[i]))return null;
  const quote=S2({...g,taxes});
  if(quote.net>=0)return {taxes,delta,net:quote.net,days:Math.max(0,Math.floor(g.treasury/-current.net))};
 }
 return null
};
