// The visual controls and native hit targets share the same dimensions.
// A single owner for all map controls avoids competing floating toolbars.
window.SVHud=(()=>{
 const Math=window.Math, gold='#ebcc8c',white='#fff5df',mist='#afc8c6';
 const lines={
  provinces:'M2 21H22M4 21V8H9V21M15 21V8H20V21M9 12H15M3 8L6.5 3L10 8ZM14 8L17.5 3L21 8ZM12 21V17',
  home:'M3 11L12 3L21 11M5 10V21H19V10 M10 21V15H14V21',
  govern:'M3 6L7 11L12 4L17 11L21 6L19 17H5ZM6 20H18',
  economy:'M3 7C3 3 16 3 16 7C16 11 3 11 3 7ZM3 7V15C3 18 11 19 13 17M3 11C4 14 13 15 16 11V7 M20 10V17M16 14L20 10L24 14',
  research:'M12 7Q7 3 2 5V18Q7 16 12 20Q17 16 22 18V5Q17 3 12 7V20M5 9L9 10M15 10L19 9',
  diplomacy:'M5 22V3M5 5C11 -1 14 9 21 4V15C15 20 10 10 5 15',
  military:'M4 3L8 4L19 15L15 19L4 8ZM13 20L20 13M17 17L21 21M14 7L17 4L21 3L20 8L17 11M4 13L11 20M3 21L7 17M7 15L10 12M9 17L12 14',
  army:'M12 2L21 6V11C21 16 17 20 12 22C7 20 3 16 3 11V6ZM12 6V18M7 10H17',
  search:'M16 16L22 22M18 10.5A7.5 7.5 0 1 1 3 10.5A7.5 7.5 0 1 1 18 10.5Z',
  alerts:'M2 5H22V19H2ZM2 6L12 14L22 6M3 18L9 12M21 18L15 12',
  layers:'M2 8L12 3L22 8L12 13ZM2 12L12 17L22 12M2 16L12 21L22 16',
  locate:'M20 12A8 8 0 1 1 4 12A8 8 0 1 1 20 12M12 1V6M12 18V23M1 12H6M18 12H23M14 12A2 2 0 1 1 10 12A2 2 0 1 1 14 12',
  plus:'M4 12H20M12 4V20',minus:'M4 12H20',play:'M7 4L20 12L7 20Z',pause:'M6 4H10V20H6ZM14 4H18V20H14Z',
  more:'M5 11H7V13H5ZM11 11H13V13H11ZM17 11H19V13H17Z',
  money:'M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12M12 6L16 12L12 18L8 12Z',
  approval:'M2 9L7 4H17L22 9L12 21ZM2 9H22M9 9L12 4L15 9L12 21Z',
  people:'M16 7A4 4 0 1 1 8 7A4 4 0 1 1 16 7M4 20C4 11 20 11 20 20Z'
 };
 const cache={};
 function icon(d,id,x,y,size,color=gold){
  if(!lines[id])return;
  const path=cache[id]||(cache[id]=new Path2D(lines[id]));
  d.save();d.translate(x-size/2,y-size/2);d.scale(size/24,size/24);
  d.lineWidth=1.8;d.strokeStyle=d.fillStyle=color;d.lineCap=d.lineJoin='round';
  if(['play','pause','more'].includes(id))d.fill(path);
  d.stroke(path);d.restore();
 }
 function model(e){
  const g=e.game,p=e.pack,old=p.mode==='empire',date=new Date(Date.UTC(p.startYear,0,1+g.day));
  const fmt=v=>{let a=Math.abs(v),k=a>=1e12?1e12:a>=1e9?1e9:a>=1e6?1e6:a>=1e3?1e3:1;return (v/k).toFixed(k>1&&a/k<100?1:0).replace(/\.0$/,'')+({'1000':'k','1000000':'M','1000000000':'B','1000000000000':'T'}[k]||'')};
  const scale=old?1000:1e9,net=S2(g).net*scale;
  return {old,year:date.getUTCFullYear(),date:date.getUTCDate()+' '+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][date.getUTCMonth()]+' '+date.getUTCFullYear(),
   name:g.leaderName,title:g.leaderTitle||'President',speed:e.speed,alerts:(window.__SV_CHIPS__||[]).length,
   treasury:(old?'':'$')+fmt(g.treasury*scale),net:(net>=0?'+':'')+fmt(net)+'/day',
   approval:Math.round(g.approval)+'%',army:fmt(Math.round(g.army*(old?900:14000))),population:fmt(g.population*1e6),mode:e.mode};
 }
 function layout(W,H,s,m){
  const L=s.left,R=W-s.right,w=R-L,h=46,b=52,top=s.top,base=H-s.bottom-b,buttons=[];
  const add=(id,label,x,y,width,height,group,extra={})=>buttons.push({id,label,x,y,width,height,group,...extra});
  const wide=w>=570,metrics=w>=800?4:w>=570?3:w>=435?2:1;
  const ew=w<370?40:45,leader=Math.min(wide?180:137,Math.floor(w*(wide?.25:.31)));
  add('home','Return to main menu',L,top,ew,h,'top');
  add('world','Briefing and missions',L+ew,top,leader,h,'leader');
  const start=L+ew+leader,end=R-2*ew,span=(end-start)/(metrics+.36);
  let x=start;
  [['money','Treasury',m.treasury],['approval','Approval',m.approval],['army','Army',m.army],['people','Population',m.population]].slice(0,metrics).forEach(([id,title,value],i)=>{
   const width=span*(i?1:1.36);
   add(id,title+' '+value+(i?'':', '+m.net),x,top,width,h,'metric',{value,title});x+=width;
  });
  add('search','Find a realm',end,top,ew,h,'top');add('alerts','Dispatches and decisions',end+ew,top,ew,h,'top');
  const nav=[['govern',m.old?'Court':'Govern'],['economy','Economy'],['research','Research'],['diplomacy','Diplomacy'],['military','Military'],['more','More']];
  if(w>=630)nav.splice(2,0,['provinces','Provinces']);
  if(w<492)nav.splice(2,1);
  if(w<378)nav.splice(2,1);
  const play=w<470?44:52,time=Math.min(138,Math.max(w<390?82:96,w*.19)),button=(w-time-play)/nav.length;
  nav.forEach(([id,label],i)=>add(id,label,L+i*button,base,button,b,'action'));
  add('time','Time controls, '+m.date,R-time-play,base,time,b,'time');
  add(m.speed?'pause':'play',m.speed?'Pause':'Resume',R-play,base,play,b,'run');
  const count=base-top-h>=211?5:base-top-h>=169?4:base-top-h>=127?3:1;
  const sz=40,Y=(top+h+base-sz*count)/2;
  const tools=[['layers','Map layers and 3D globe'],['plus','Zoom in'],['minus','Zoom out'],['locate','Return to your capital'],['globe','Open 3D globe']];
  tools.slice(0,count).forEach(([id,label],i)=>add(id,label,R-sz-7,Y+i*sz,sz,sz,'tool'));
  return {W,H,L,R,m,top,base,buttons,wide,h};
 }
 function paint(d,F,r){
  const {W,H,L,R,m,top,base,buttons,wide,h}=F;
  d.save();d.setTransform(r,0,0,r,0,0);d.textAlign='center';d.textBaseline='middle';
  function text(s,x,y,size,color,max,serif=false){
   d.font=(serif?'bold ':'600 ')+size+(serif?'px Georgia, "Liberation Serif", serif':'px -apple-system, system-ui, Arial, sans-serif');
   d.fillStyle=color;d.fillText(String(s),x,y,Math.max(1,max));
  }
  function bar(y,t,flip){
   const bg=d.createLinearGradient(0,y,0,y+t);bg.addColorStop(flip?1:0,'#0a1921');bg.addColorStop(flip?0:1,'#142f35');
   d.fillStyle=bg;d.fillRect(0,y,W,t);d.fillStyle='#c2a569';d.fillRect(0,flip?y:y+t-1,W,1);
   d.fillStyle='#050c1b35';d.fillRect(0,flip?y-2:y+t,W,2);
  }
  function box(x,y,w,h,bg,stroke){
   d.beginPath();if(d.roundRect)d.roundRect(x,y,w,h,9);else d.rect(x,y,w,h);
   d.fillStyle=bg;d.fill();d.strokeStyle=stroke;d.lineWidth=1;d.stroke()
  }
  function rule(x,y,h){d.fillStyle='#d5b77948';d.fillRect(x,y,1,h)}
  bar(0,top+h,false);bar(base,H-base,true);
  const tools=buttons.filter(t=>t.group==='tool');
  box(tools[0].x,tools[0].y,40,tools.length*40,'#0b242cf2','#d8be85');
  for(const t of buttons){
   const {id,x,y,width:w,height:h,group:g}=t,cx=x+w/2,cy=y+h/2;
   if(g==='top'){
    icon(d,id,cx,cy,21,id==='home'?gold:white);
    if(id==='alerts'&&m.alerts){
     d.beginPath();d.arc(cx+9,cy-8,7,0,Math.PI*2);d.fillStyle='#b84835';d.fill();d.strokeStyle=white;d.lineWidth=.8;d.stroke();
     text(Math.min(m.alerts,99),cx+9,cy-8,9,white,11)
    }
   }else if(g==='leader'){
    d.textAlign='left';text(m.name,x+5,cy-6,16,white,w-12,true);text(m.title+'  ·  '+m.year,x+5,cy+10,10.5,gold,w-12);d.textAlign='center';
   }else if(g==='metric'){
    rule(x,cy-12,24);const show=w>=79,dx=show?10:0;
    if(show)icon(d,id,x+14,cy,17,id==='approval'?'#8ecfc8':gold);
    text(t.value,cx+dx,cy-6,14.5,white,w-2*dx-9,true);
    text(id==='money'?m.net:t.title,cx+dx,cy+9,10,id==='money'?(m.net.startsWith('-')?'#ff9986':'#96debc'):mist,w-2*dx-6)
   }else if(g==='action'){
    icon(d,id,cx,y+17,20);text(t.label,cx,y+38,w<57?9:10.5,white,w-4);
   }else if(g==='time'){
    rule(x,cy-16,32);text(m.date,cx,cy-6,14,white,w-8,true);
    text(m.speed?m.speed+'×  ·  '+8/m.speed+'s/day':'Paused  ▾',cx,cy+10,10,m.speed?'#96debc':gold,w-6);
   }else if(g==='run'){
    box(cx-18,cy-18,36,36,'#e4c079','#ffe1a4');icon(d,id,cx,cy,18,'#12252a');
   }else if(g==='tool'){
    if(t!==tools[0]){d.fillStyle='#eac98342';d.fillRect(x+7,y,26,1)}
    if(id==='globe')text('3D',cx,cy,14,gold,31,true);else icon(d,id,cx,cy,20,id==='layers'||id==='locate'?gold:white);
   }
  }
  d.restore();
 }
 const modules=[
 ['War room','pc-rail-war'],['Council','pc-rail-council'],['Letters and petitions','pc-rail-inbox'],['Ambient sound','pc-rail-sound'],
 ['Chronicle','sv6-chronicle-btn'],['Dynasty','sv6-dynasty-btn'],['Rivals','sv6-rivals-btn'],['Council, settings and saves','sv7-btn'],
 ['Adviser','sv8-btn'],['Fleet, spies, tolls, wonders and tutorial','sv9-btn'],['Faith, vassals, scenarios and performance','sv10-btn'],
 ['Difficulty, exploration, industry and save codes','sv11-btn'],['Victory and rankings','sv12-btn']
 ];
 function View(e){
  const [page,setPage]=D(''),[query,filter]=D(''),surface=y2(null),holder=y2(null),last=y2(1);
  const [size,resize]=D(()=>({W:window.innerWidth,H:window.innerHeight,left:0,top:0,right:0,bottom:0}));
  const {pack:p,game:g}=e,info=model(e);
  const frame=layout(size.W,size.H,size,info);
  O1(()=>{
   const el=holder.current;
   function measure(){
    const css=window.getComputedStyle(el),{width:W,height:H}=el.getBoundingClientRect();
    const s={W,H};for(const a of ['Left','Right','Top','Bottom'])s[a.toLowerCase()]=parseFloat(css['padding'+a])||0;
    window.__SV_INSETS__=s;resize(s);e.api.current?.redraw?.()
   }
   measure();const obs=new ResizeObserver(measure);obs.observe(el);window.addEventListener('resize',measure);
   return ()=>{obs.disconnect();window.removeEventListener('resize',measure)};
  },[]);
  O1(()=>{
   const cv=surface.current,r=Math.min(2,window.devicePixelRatio||1);
   cv.width=Math.round(size.W*r);cv.height=Math.round(size.H*r);paint(cv.getContext('2d'),frame,r);
  },[JSON.stringify(frame)]);
  O1(()=>{
   if(!page)return;
   const prior=document.activeElement,dialog=holder.current.querySelector('[role=dialog]');
   dialog?.focus({preventScroll:true});
   function keys(ev){
    if(ev.key==='Escape'){ev.preventDefault();setPage('')}
    if(ev.key==='Tab'){
     const list=dialog.querySelectorAll('input,button'),i=Array.from(list).indexOf(document.activeElement);
     if(i<0||ev.shiftKey&&i===0||!ev.shiftKey&&i===list.length-1){ev.preventDefault();list[ev.shiftKey?list.length-1:0]?.focus()}
    }
   }
   window.addEventListener('keydown',keys);return ()=>{window.removeEventListener('keydown',keys);prior?.focus?.({preventScroll:true})};
  },[page]);
  function show(key){filter('');setPage(key)}
  function go(tab){if(tab==='provinces')e.setSpeed(0);show('');e.setTab(tab)}
  function legacy(id){const node=document.getElementById(id);if(node){show('');node.click()}else e.setToast('This tool is still loading. Try again in a moment.')}
  function speed(n){if(n)last.current=n;show('');e.setSpeed(n)}
  const sounds=y2({count:g.wars.length,built:g.stats.built});
  O1(()=>{
   const prior=sounds.current;
   if(g.wars.length>prior.count)Realm21.cue('war',e.sound,p.startYear);
   else if(g.stats.built>prior.built)Realm21.cue('built',e.sound,p.startYear);
   sounds.current={count:g.wars.length,built:g.stats.built};
  },[g.wars.length,g.stats.built]);
  function run(id){
   Realm21.cue('tap',e.sound,p.startYear);
   if(id==='play'||id==='pause')return speed(id==='play'?last.current:0);
   if(id==='plus'||id==='minus')return e.api.current?.zoomBy(id==='plus'?.67:1.5);
   if(id==='locate'){e.setSelected(null);return e.api.current?.resetView()}
   if(id==='globe'){e.setSpeed(0);SVAtlas.open();return}
   if(id==='home')return e.onHome();
   if(['more','search','alerts','layers','time'].includes(id))return show(id);
   go(({army:'military',approval:'govern',money:'economy',people:'ledger'})[id]||id)
  }
  const actions=frame.buttons.map(t=>c('button',{className:'sv20-tap',type:'button','aria-label':t.label,title:t.label,tabIndex:page?-1:0,
    style:{left:t.x,top:t.y,width:t.width,height:t.height},onClick:()=>run(t.id)},t.id));
  function sheet(){
   const titles={more:'Realm menu',search:'Find a realm',time:info.date,layers:'Map and globe',alerts:'Dispatches',help:'How to play'};
   const rows=[],searchable=page==='more'||page==='search';
   function item(title,fn,caption='',active=false){
    const clean=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i');
    if(searchable&&query&&!clean(title+' '+caption).includes(clean(query.trim())))return;
    rows.push(c('button',{type:'button',className:'sv20-row'+(active?' chosen':''),onClick:fn,children:[c('span',{children:title},'name'),caption&&c('small',{children:caption},'detail')]},title+rows.length));
   }
   if(page==='more'){
    for(const [id,title] of Object.entries({provinces:'Provinces and supply',world:'Briefing and missions',ministries:'Ministries and construction',trade:'Trade',ledger:'Ledger',stats:'Country statistics',govern:info.old?'Court':'Govern',economy:'Economy',research:'Research',diplomacy:'Diplomacy',military:'Military'}))item(title,()=>go(id));
    item('Map and globe',()=>show('layers'));item('Dispatches',()=>show('alerts'));item('How to play',()=>show('help'));
    item('Download campaign backup',()=>Realm21.backup(g));item('Save now',()=>{show('');e.onSaveNow()});item('Sound effects',e.toggleSound,e.sound?'On':'Off');
    item('Fullscreen and installation',()=>{show('');e.fullscreen()});
    for(const [title,id] of modules)item(title,()=>legacy(id));
   }
   if(page==='help'){
    for(const [a,b] of [
     ['Explore','Drag to pan. Pinch or double-tap to zoom. Use the crosshair to return to your capital.'],
     ['Inspect a realm','Tap a border, a name or a city. The magnifier finds a realm by its name, ruler or capital.'],
     ['Choose a map','Open Layers on the right for terrain, politics and resources. Choose 3D for a globe. Tap the globe to move the map.'],
     ['Rule','Tap your ruler for missions. The envelope lists decisions and shortages. Open More to build, trade and save.'],
     ['Manage a province','Open Provinces, choose a district and commission a project. Tap its crane on the map to reopen it. Use the date to advance. Watch the envelope for threats.'],
     ['Back up a campaign','In More, download the campaign backup. To restore, paste the text into the save code importer and confirm.'],
     ['Advance time','Tap Play to begin. Tap the date for speeds or to advance up to 30 days. Major events can pause time.'],
     ['Read the map','Gold marks your realm. Neutral areas may have no playable court. Historical borders and relief are illustrative.']
    ])rows.push(f('div',{className:'sv20-help',children:[c('strong',{children:a}),c('p',{children:b})]},a));
    item('Back to menu',()=>show('more'));
   }
   if(page==='alerts'){item('Provinces and supply',()=>go('provinces'));
    for(const a of window.__SV_CHIPS__||[])item(a.label,()=>go(a.go));
    item('Briefing and missions',()=>go('world'));item('Letters and petitions',()=>legacy('pc-rail-inbox'));
    for(const a of (g.news||[]).slice(0,5))item(String(a),()=>legacy('sv6-chronicle-btn'),'Chronicle');
   }
   if(page==='search'){
    for(const country of [...p.countries].sort((a,b)=>a.name.localeCompare(b.name))){
     const [capital,lon,lat]=y1(p.id,country.id);
     item(country.name,()=>{e.setSelected(country.id);e.api.current?.focus(lon,lat,Math.min(46,size.W/27));show('')},[capital,country.ruler].filter(Boolean).join(' · '));
    }
   }
   if(page==='layers'){
    for(const [key,title,detail] of [['terrain','Terrain','Relief and frontiers'],['political','Political','Control and occupation'],['provinces','Provincial loyalty','Tap a site · red below 25%, amber below 55%'],['resources','Resources','Deposits and ports']])item(title,()=>{e.setMode(key);show('')},detail,e.mode===key);
    item('3D globe',()=>{show('');e.setSpeed(0);SVAtlas.open()},'Rotate and tap to travel');
    item('Map names',()=>e.setMinimal(!e.minimal),e.minimal?'Realms only':'Cities and seas');
    item('World view',()=>{show('');e.api.current?.focus(0,12,Math.max(1.1,Math.min(size.W/360,(size.H-98)/157)))});
    item('My capital',()=>{show('');run('locate')},y1(p.id,g.countryId)[0]);
    item('Find a realm',()=>show('search'));item('Fullscreen',()=>{show('');e.fullscreen()});
   }
   if(page==='time'){
    [0,1,2,4].forEach(n=>item(n?n+'× speed':'Pause',()=>speed(n),n?'One day every '+8/n+' seconds':'Day '+g.day,e.speed===n));
    [1,7,30].forEach(n=>item('Advance '+n+(n===1?' day':' days'),()=>{show('');e.skipDays(n)}));
   }
   return c('div',{className:'sv20-overlay',onClick:()=>show(''),children:c('section',{className:'sv20-sheet',role:'dialog','aria-modal':true,'aria-label':titles[page],tabIndex:-1,onClick:ev=>ev.stopPropagation(),children:[
    f('div',{className:'sv20-heading',children:[c('h2',{children:titles[page]}),c('button',{type:'button','aria-label':'Close',onClick:()=>show(''),children:'×'})]},'head'),
    searchable&&c('input',{type:'search',placeholder:page==='more'?'Search actions':'Realm, capital or ruler',value:query,'aria-label':'Search',onChange:ev=>filter(ev.target.value)},'input'),
    c('div',{className:'sv20-list',children:rows.length?rows:'No matches'},'rows')]},page)});
  }
  return c('div',{ref:holder,id:'sv20-shell',children:[c('canvas',{ref:surface,'aria-hidden':true},'surface'),...actions,page&&sheet()]});
 }
 return {model,layout,paint,View};
})();
SVFrontiers.configure();
window.sv20start?.();
