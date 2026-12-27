// Shared vector map renderer for gameplay, touch selection and offscreen checks.
window.SVChart=(()=>{
 const Math=window.Math,ta=Math.PI*2;
 const calm=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const ink='#172e33', cream='#fff2cf', dark='#1a363d';
 const cities=[
 ['Bursa',29.06,40.19],['Nicaea',29.72,40.43],['Nicomedia',29.93,40.76],['Smyrna',27.14,38.42],['Ephesus',27.34,37.94],['Adrianople',26.56,41.68],['Athens',23.73,37.98],['Thessalonica',22.94,40.64],['Trebizond',39.72,41.0],['Konya',32.49,37.87],['Angora',32.86,39.93],['Sivas',37.02,39.75],['Antalya',30.7,36.88],['Kütahya',29.98,39.42],['Belgrade',20.46,44.82],['Vienna',16.37,48.21],['Genoa',8.95,44.41],['Rome',12.5,41.9],['Damascus',36.29,33.51],['Aleppo',37.16,36.2],['Baghdad',44.36,33.31],['Jerusalem',35.21,31.78],['Tabriz',46.29,38.08],['Mecca',39.83,21.42],['Alexandria',29.91,31.2],['Delhi',77.21,28.61],['Lahore',74.34,31.55],['Multan',71.48,30.2],['Kabul',69.21,34.53],['Samarkand',66.97,39.65],['Isfahan',51.68,32.65],['Shiraz',52.54,29.61],['Bukhara',64.42,39.77],['Herat',62.2,34.35],['Gao',-.05,16.27],['Timbuktu',-3.0,16.77],['Lisbon',-9.14,38.72],['Florence',11.25,43.77],['Prague',14.42,50.08],['Novgorod',31.27,58.52],['Rhodes',28.22,36.44],['Mystras',22.37,37.07],['Nicosia',33.38,35.17],['Sofia',23.32,42.7],['Vidin',22.87,43.99],['Acre',35.07,32.93],['Antioch',36.16,36.2],['Sinop',35.15,42.03],['Erzurum',41.28,39.91],['Kayseri',35.49,38.72],['Amasya',35.83,40.65],['Gallipoli',26.67,40.41],['Chios',26.13,38.37],['Manisa',27.42,38.61],['Bilecik',29.98,40.14],['Eskişehir',30.52,39.77],
 ];
 const modern=[['Istanbul',28.97,41.01],['Karachi',67.01,24.86],['Lahore',74.34,31.55],['Mumbai',72.88,19.08],['New York',-74.0,40.7],['Los Angeles',-118.24,34.05],['Chicago',-87.63,41.88],['São Paulo',-46.63,-23.55],['Sydney',151.2,-33.87],['Shanghai',121.47,31.23],['Dubai',55.27,25.2],['Barcelona',2.17,41.4],['Manchester',-2.24,53.48],['Bursa',29.06,40.19],['Izmir',27.14,38.42],['Konya',32.49,37.87],['Aleppo',37.16,36.2],['Kolkata',88.36,22.57],['Munich',11.58,48.14],['San Francisco',-122.42,37.77],['Milan',9.19,45.46],['Cape Town',18.42,-33.92],['Toronto',-79.38,43.65],['Marseille',5.37,43.3],['Osaka',135.5,34.69],['Guangzhou',113.26,23.13]];
 const resources={'🧶':'Textiles','🧂':'Salt','🪙':'Silver','🥇':'Gold','🌾':'Grain','🐎':'Horses','🐘':'Elephants','🟠':'Copper','🍷':'Wine','🫒':'Olives','🌲':'Timber','⚙️':'Iron','🦪':'Pearls','🪔':'Oil','🪟':'Glass','🐑':'Wool','🦫':'Furs','💎':'Gems','🍇':'Grapes','⚓':'Port','🏰':'Fort','🛢️':'Oil','⛽':'Gas','🍚':'Rice','☕':'Coffee','🍵':'Tea','☢️':'Uranium','🐟':'Fish','🪨':'Coal','🌴':'Palm','🚢':'Shipping','💻':'Technology','🏭':'Industry','🌽':'Maize'};
 const palette=['#bd8465','#dcaa50','#689da4','#aa879e','#be9655','#85a874','#809ac4','#8d85b2','#cd8378','#b0a464','#68a48b'];
 const colors={ottoman:'#428d79',byzantium:'#9e68a1',mamluks:'#d3a658',wallachia:'#799bba',albania:'#c7815b',aqqoyunlu:'#bc7e65',timurids:'#7898be',hungary:'#c28074',england:'#b96164',france:'#6395be'};
 function pigment(id){let h=0;for(let ch of id)h=(Math.imul(h,31)+ch.charCodeAt(0))|0;return colors[id]||palette[Math.abs(h)%palette.length]}
 function bound(v,a,b){return Math.max(a,Math.min(b,v))}
 function line(d,points,color,w){d.beginPath();points.forEach(([x,y],i)=>i?d.lineTo(x,y):d.moveTo(x,y));d.strokeStyle=color;d.lineWidth=w;d.stroke()}
 function station(d,x,y,primary,home,year,large){
  d.save();d.translate(x,y);d.lineJoin='round';
  if(!primary||!large){
   d.beginPath();d.arc(0,0,primary?4.5:2.8,0,ta);d.fillStyle=home?'#f7ca67':'#fff5d1';d.fill();d.lineWidth=1.5;d.strokeStyle='#25312e';d.stroke();
   if(primary){d.fillStyle=home?'#8b371e':ink;d.beginPath();d.arc(0,0,1.9,0,ta);d.fill()}
  }else{
   d.fillStyle='#0c262e40';d.beginPath();d.ellipse(1,2,10,3,0,0,ta);d.fill();
   d.strokeStyle='#403528';d.lineWidth=1;
   d.fillStyle=home?'#14473f':'#384c5c';d.beginPath();d.arc(0,-2,8.7,0,ta);d.fill();d.strokeStyle=home?'#ffdb77':'#fff2d4';d.lineWidth=1.6;d.stroke();
   d.fillStyle=home?'#ffdc85':'#fff4d6';
   if(year<1800){
    for(const i of [-5,-1,3])d.fillRect(i,-6,2,3);d.fillRect(-5,-4,10,6);d.fillStyle=home?'#14473f':'#384c5c';d.beginPath();d.arc(0,.4,1.6,Math.PI,ta);d.fill();d.fillRect(-1.6,0,3.2,2.5)
   }else{d.fillRect(-5,-2,2.6,5);d.fillRect(-1.3,-7,2.6,10);d.fillRect(2.4,-4,2.6,7)}
  }
  d.restore();
 }
 function create(pack,regions){
  const nations=new Map(pack.countries.map(c=>[c.id,c])),old=pack.startYear<1800;
  const initial=pack.startYear;
  let staticKey='',back=null,cachedHits=[],labels=[],lastCam,ownerIndex={};
  const data=regions||pack.countries.flatMap(c=>c.regions.map(r=>{
    const polys=SVFrontiers.geometry(pack,r.id);
    return {id:r.id,homeId:c.id,polys,path:vl(polys),bbox:m9(polys)};
  }));
  for(const r of data)r.custom=SVFrontiers.custom(pack,r.id);
  const caps=pack.countries.map(c=>{const [name,lon,lat]=y1(pack.id,c.id);return {name:name.replace(/ \(.+\)$/,''),lon,lat,id:c.id}});
  // Keep internal scenario cuts out of the highlighted national frontier.
  let boundaryKey='',groups=new Map(),surfaceData=data;
  const iso={pakistan:'586',turkiye:'792',usa:'840',india:'356',china:'156',russia:'643',uk:'826',france:'250',germany:'276',saudi:'682',iran:'364',egypt:'818',brazil:'076',japan:'392',canada:'124',indonesia:'360',australia:'036'};
  // Modern regions were cut from national polygons using overlapping rectangles.
  // Paint the original outline until a campaign splits its ownership.
  function mergeWholeNations(){
   if(pack.id!=='modern')return data;
   const homes=new Map();
   for(const r of data){
    if(!homes.has(r.homeId))homes.set(r.homeId,[]);
    homes.get(r.homeId).push(r)
   }
   return [...homes].flatMap(([home,rs])=>{
    const key=iso[home]||home.slice(1);
    const c=Rt().get(key);
    if(rs.length<2||!c||!rs.every(r=>(ownerIndex[r.id]||home)===(ownerIndex[rs[0].id]||home)))return rs;
    return [{homeId:home,id:rs[0].id,polys:c.polys,bbox:m9(c.polys),path:vl(c.polys)}];
   });
  }
  function boundary(r){
   if(r.outline)return r.outline;
   const siblings=groups.get(ownerIndex[r.id]||r.homeId).filter(other=>other!==r);
   if(!siblings.length)return r.path;
   const path=new Path2D();
   for(const poly of r.polys)for(const ring of [poly.outer,...poly.holes]){
    let start=ring[ring.length-1];
    for(const end of ring){
     const dx=end[0]-start[0],dy=end[1]-start[1],dist=Math.hypot(dx,dy);
     if(!dist){start=end;continue}
     const x=(start[0]+end[0])/2,y=(start[1]+end[1])/2,nx=.001*dy/dist,ny=.001*dx/dist;
     if(!siblings.some(s=>x>s.bbox[0]-.002&&x<s.bbox[1]+.002&&y>s.bbox[2]-.002&&y<s.bbox[3]+.002&&(u9(x-nx,y+ny,s.polys)||u9(x+nx,y-ny,s.polys)))){
      path.moveTo(start[0],-start[1]);path.lineTo(end[0],-end[1]);
     }
     start=end;
    }
   }
   return r.outline=path;
  }
  function countryAt(lon,lat){
   const hit=surfaceData.find(r=>{
    const [a,b,c,e]=r.bbox;
    return lon>=a&&lon<=b&&lat>=c&&lat<=e&&u9(lon,lat,r.polys)
   });
   if(hit?.custom&&!Array.from(Rt().values()).some(c=>u9(lon,lat,c.polys)))return null;
   return hit?ownerIndex[hit.id]||hit.homeId:null;
  }
  function draw(d,cam,W,H,ratio,state,now,wake,instant=false){
   const {z,lon,lat}=cam,X=u=>W/2+(u-lon)*z,Y=v=>H/2-(v-lat)*z;
   const year=initial+Math.floor((state.elapsed||0)/365);
   const districts=state.mapMode==='provinces',fog=year<1492,pol=state.mapMode==='political',resource=state.mapMode==='resources',player=state.playerId;
   const key=[window.SVGraphics?.getLevel()??0,lon,lat,z,W,H,ratio,state.selectedId,player,state.mapMode,state.warEnemies.join(','),fog,state.cities?state.elapsed:0,state.minimal,state.inset,state.top,state.bottom,...data.map(r=>state.owners[r.id])].join('|');
   const fit=(r)=>X(r.bbox[1])>=-2&&X(r.bbox[0])<=W+2&&Y(r.bbox[3])<=H+2&&Y(r.bbox[2])>=-2;
   const screen=g=>g.setTransform(ratio,0,0,ratio,0,0),geo=g=>g.setTransform(z*ratio,0,0,z*ratio,X(0)*ratio,Y(0)*ratio);
   ownerIndex=state.owners;lastCam={z,lon,lat,W,H};
   const liveKey=data.map(r=>ownerIndex[r.id]||r.homeId).join('/');
   if(liveKey!==boundaryKey){
    groups.clear();boundaryKey=liveKey;surfaceData=mergeWholeNations();
    for(const r of surfaceData){const id=ownerIndex[r.id]||r.homeId;if(!groups.has(id))groups.set(id,[]);groups.get(id).push(r);r.outline=null}
   }
   if(!back||key!==staticKey){
    staticKey=key;
    if(!back)back=document.createElement('canvas');
    if(back.width!==Math.round(W*ratio)||back.height!==Math.round(H*ratio)){back.width=Math.round(W*ratio);back.height=Math.round(H*ratio)}
    const g=back.getContext('2d');g.save();g.lineJoin='round';g.lineCap='round';
    SVRelief.paint(g,cam,W,H,ratio,()=>{staticKey='';wake?.()},instant);
    geo(g);g.save();SVRelief.clip(g);
    const present=surfaceData.filter(fit);
    for(const r of present){
     let id=state.owners[r.id]||r.homeId,me=id===player,war=state.warEnemies.includes(id);
     g.fillStyle=me?'#147965':war?'#bf4a40':pigment(id);
     g.globalAlpha=me?(pol?.8:.53):war?.57:pol?.68:old?.29:.15;g.fill(r.path,'evenodd');
    }
    for(const r of present){
     const id=state.owners[r.id]||r.homeId;
     g.globalAlpha=1;
     if(z>=16&&groups.get(id).length>1){g.lineWidth=.68/z;g.strokeStyle='#44351c43';g.stroke(r.path)}
     g.strokeStyle=old?'#594330aa':'#25373994';g.lineWidth=(pol?1.38:z>14?1.1:.7)/z;g.stroke(boundary(r));
     if(z>11){g.strokeStyle='#ffedb425';g.lineWidth=2.7/z;g.stroke(boundary(r))}
    }
    for(const r of present){
     const id=state.owners[r.id]||r.homeId;
     if(id!==player&&id!==state.selectedId&&!state.warEnemies.includes(id))continue;
     g.lineWidth=3.35/z;g.strokeStyle=state.warEnemies.includes(id)?'#7c2e1a':'#143938';g.stroke(boundary(r));
     g.lineWidth=1.5/z;g.strokeStyle=id===player?'#ffdc82':id===state.selectedId?'#fcf6db':'#ec9471';g.stroke(boundary(r))
    }
    if(districts&&state.cities){
     for(const r of data.filter(fit)){
      const t=state.cities[r.id];if(!t?.held)continue;
      g.fillStyle=t.loyalty<25?'#bd433b':t.loyalty<55?'#d79140':'#2d9580';g.globalAlpha=.73;g.fill(r.path,'evenodd');
      g.globalAlpha=1;g.lineWidth=1/z;g.strokeStyle='#fee9ba';g.stroke(r.path)
     }
    }
    if(fog){
     g.fillStyle='#ddd0aa';
     for(const c of Rt().values())if(c.centroid[0]<-28||c.centroid[0]>110&&c.centroid[1]<-8)g.fill(vl(c.polys),'evenodd')
    }
    try{window.SVGraphics?.decorate(g,X,Y,z,W,H,cam,year)}catch(e){}
    g.restore();screen(g);
    cachedHits=[];labels=[];
    const left=(state.inset||0)+7,top=state.free?6:50+(state.top||0),bottom=state.free?H-6:H-61-(state.bottom||0);
    const occupied=state.free?[]:[[W-left-45,H/2-118,W,H/2+108]];
    const inside=(x,y,r,b)=>x-r>=left&&x+r<=W-left&&y-b>top&&y+b<bottom;
    function reserve(x,y,r,b,pad=3){
     if(!inside(x,y,r,b)||occupied.some(([a,c,m,n])=>x+r>a-pad&&x-r<m+pad&&y+b>c-pad&&y-b<n+pad))return false;
     occupied.push([x-r,y-b,x+r,y+b]);return true;
    }
    g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
    function name(text,x,y,size,kind,options={}){
     const city=kind==='city',sea=kind==='water',small=kind==='zone',home=options.id===player;
     g.font=(sea||small?'italic ':city?'600 ':'bold ')+size+'px Georgia, "Liberation Serif", serif';
     const w=g.measureText(text).width;
     if(options.max&&w>options.max)return false;
     const a=(options.spots||[[0,0]]).find(([dx,dy])=>reserve(x+dx,y+dy,w/2+1,size*.57));
     if(!a)return false;
     x+=a[0];y+=a[1];
     g.lineWidth=sea?2.5:city?3:3.3;
     g.strokeStyle=sea?'#183c5190':home&&!city?'#10332fe8':'#fff2d6c7';g.strokeText(text,x,y);
     g.fillStyle=sea?'#c5e3e7':small?'#755d3d':city?'#222f31':home?'#ffdf93':'#2d3134';
     g.fillText(text,x,y);labels.push({text,x,y,w,kind});if(options.id)cachedHits.push([x,y,w/2+3,size*.65,options.id]);return true
    }
    const leaders=new Map();
    for(const r of surfaceData){
     const id=state.owners[r.id]||r.homeId;
     if(!r.anchor)r.anchor=SVAtlas.anchor(r.polys)||{area:0,width:0,lon:0,lat:0};
     if(!leaders.has(id)||leaders.get(id).area<r.anchor.area)leaders.set(id,r.anchor)
    }
    const ordered=[...leaders].sort(([a,r],[b,s])=>Number(b===player)-Number(a===player)||Number(b===state.selectedId)-Number(a===state.selectedId)||s.area-r.area);
    const places=[],usedNames=new Set(),localCaps=[];
    for(const p of caps){
     if(!leaders.has(p.id)||p.name==='Capital'||(fog&&(p.lon< -28||p.lon>110&&p.lat< -8)))continue;
     // A coastal capital can fall outside simplified coastlines. Prefer its own
     // scenario province to a neighbouring polygon that happens to overlap.
     if(!p.seat){
      const homes=data.filter(a=>a.homeId===p.id);
      const distance=a=>Math.hypot(Math.max(0,a.bbox[0]-p.lon,p.lon-a.bbox[1]),Math.max(0,a.bbox[2]-p.lat,p.lat-a.bbox[3]));
      p.seat=(homes.find(a=>u9(p.lon,p.lat,a.polys))||homes.sort((a,b)=>distance(a)-distance(b))[0])?.id;
     }
     const owner=state.owners[p.seat]||p.id;
     const me=owner===player,high=me||owner===state.selectedId;
     if(!high&&z<(old?10:13))continue;
     if(!inside(X(p.lon),Y(p.lat),6,7))continue;
     localCaps.push({...p,id:owner,me,high,main:p.id===owner});
    }
    localCaps.sort((a,b)=>Number(b.high)-Number(a.high));
    function place(p,city=false){
     const x=X(p.lon),y=Y(p.lat),big=p.main&&z>=24,sz=big?10:p.main?5:3;
     if(!reserve(x,y-(big?2:0),sz,sz,4))return;
     if(!city||z>=17)station(g,x,y,p.main,p.me,year,big);
     if(p.id)cachedHits.push([x,y,Math.max(10,sz),Math.max(10,sz),p.id]);
     places.push({...p,x,y,sz,city});usedNames.add(p.name.toLowerCase());
    }
    for(const p of localCaps)if(p.high||!state.minimal&&p.main&&z>=20)place(p);
    if(state.cities&&z>=9&&!state.minimal){
     for(const r of data.filter(fit)){
      const city=state.cities[r.id];if(!city?.held||!districts&&!city.work&&!city.levels.some(Boolean))continue;
      const loc=r.anchor||SVAtlas.anchor(r.polys);if(!loc)continue;
      for(const [dx,dy] of [[0,0],[-29,0],[29,0],[0,29],[0,-29],[-29,23],[29,23]]){
       const x=X(loc.lon)+dx,y=Y(loc.lat)+dy;
       if(!reserve(x,y,12,11))continue;
       g.save();g.translate(x,y);g.fillStyle='#122f35';g.fillRect(-10,-8,20,17);
       g.strokeStyle='#ffdb89';g.lineWidth=1;g.strokeRect(-10,-8,20,17);
       g.fillStyle='#efca78';
       if(city.work){
        g.beginPath();g.moveTo(-7,4);g.lineTo(-4,-5);g.lineTo(-1,4);g.moveTo(-7,-5);g.lineTo(7,-5);g.lineTo(7,-1);g.stroke();g.fillRect(4,-1,5,4);
       }else if(year<1800){
        g.fillRect(-7,-1,14,6);g.fillRect(-6,-5,2,5);g.fillRect(4,-5,2,5);
        g.beginPath();g.arc(0,-1,3,Math.PI,2*Math.PI);g.fill();
        g.fillStyle='#102733';g.fillRect(-1,1,2,4)
       }else for(let i=0;i<3;i++)g.fillRect(-7+i*5,4-(4+city.levels[i]*2),4,4+city.levels[i]*2);
       if(city.work){g.fillStyle='#80ebc3';g.fillRect(-9,6,18*(1-city.work.left/city.work.total),2)}g.restore();cachedHits.push([x,y,12,12,'@district/'+r.id]);break
      }
     }
    }
    const realmCount=W<500?12:25;
    const titleCity=p=>{
      const size=p.high?13:p.city?11.5:12,txt=p.name;
      g.font='600 '+size+'px Georgia, "Liberation Serif", serif';
      const off=g.measureText(txt).width/2+p.sz+6,dy=p.sz+12;
      p.named=name(txt,p.x,p.y,size,'city',{id:p.id,spots:[[off,0],[-off,0],[0,dy],[0,-dy],[off,dy],[-off,dy]]});
    };
    for(const p of places)if(p.high&&z>=8)titleCity(p);
    
    for(const [id,r] of ordered){
     const c=nations.get(id);if(!c)continue;
     const me=id===player,hot=me||id===state.selectedId;
     if(!hot&&(labels.length>=realmCount||r.width*z<14||r.area*z*z<285))continue;
     let text=c.name.replace(/^(Kingdom|Republic|Principality|Sultanate|Grand Duchy|Tsardom|Duchy|Crown|Empire) of /,'').replace('United Kingdom of Great Britain & Ireland','Britain & Ireland').replace('United States of America','United States');
     if(id==='ottoman'&&initial===1299)text=z<12?'Osmanlı':'Osmanlı Beyliği';
     if(z<8)text=text.replace('Mamluk Sultanate','Mamluks');
     if(z<14)text=text.replace("Ethiopian Empire","Ethiopia").replace("Mamluk Sultanate","Mamluk Realm").replace(/ (Empire|Sultanate|Khanate)$/,m=>m===' Empire'&&text==='Byzantine Empire'?' Empire':'');
     const size=bound(10.5+Math.sqrt(r.area)*z*.022+(me?2:0),11,W>920?19:16);
     const home=me&&localCaps.find(cp=>cp.me&&cp.main);
     const offset=home&&Math.hypot(home.lon-r.lon,home.lat-r.lat)*z>Math.min(W,H)*.42;
     const x=X(offset?home.lon:r.lon),y=Y(offset?home.lat:r.lat);
     const opts={id,max:hot?200:Math.max(z<7?72:0,r.width*z*1.38+13),spots:hot?(z<8?[[0,17],[0,-17],[0,0]]:[[0,-25],[0,25],[0,0],[0,-41],[0,41]]):[[0,0],[0,-14],[0,14]]};
     if(!name(id==='ottoman'&&initial===1299?text.toLocaleUpperCase('tr'):text.toUpperCase(),x,y,size,'realm',opts)&&!hot&&text.includes(' ')){
      const short=text.replace(/ (Empire|Sultanate|Kingdom|Khanate)$/,'');if(short!==text)name(short.toUpperCase(),x,y,size-1,'realm',opts)
     }
    }
    if(!state.minimal||resource){
     for(const p of places)if(!p.named&&p.main&&z>=20)titleCity(p);
     for(const p of localCaps)if(!p.high&&(!p.main||z<20))place(p);
     if(resource){
      for(const [title,lon,lat] of pl[old?'empire':'modern']||[]){
       const x=X(lon),y=Y(lat);if(fog&&(lon< -28||lon>110&&lat< -8)||!reserve(x,y,7,7))continue;
       g.fillStyle=dark;g.beginPath();g.arc(x,y,6,0,ta);g.fill();g.strokeStyle=cream;g.lineWidth=1;g.stroke();g.fillStyle='#edc163';g.save();g.translate(x,y);g.rotate(Math.PI/4);g.fillRect(-2.4,-2.4,4.8,4.8);g.restore();
       const caption=resources[title];if(caption&&z>=7)name(caption,x,y,11,'city',{spots:[[0,17],[0,-17]]});
      }
     }
     if(z>=17&&!resource&&!districts){
      for(let [text,lon,lat] of year<1900?cities:modern){
       if(!inside(X(lon),Y(lat),4,4)||usedNames.has(text.toLowerCase())||localCaps.some(c=>Math.hypot(c.lon-lon,c.lat-lat)<.16))continue;
       if(text==='Adrianople'&&year>=1365)text='Edirne';
       if(text==='Thessalonica'&&year>1450)text='Thessaloniki';
       if(year<1300&&text==='Mystras'&&year<1250)continue;
       place({name:text,lon,lat,id:countryAt(lon,lat),main:false},true);
      }
     }
    }
    for(const p of places){
      if(p.city&&z<18&&p.name!=='Karachi'&&p.name!=='Lahore')continue;
      if(!p.named&&z>=7)titleCity(p);
    }
    if(!state.minimal){
     if((z>=26&&resource)||(z>=9&&districts))for(const r of data.filter(fit)){
      if(!state.cities?.[r.id]?.held)continue;
      const loc=r.anchor||SVAtlas.anchor(r.polys);if(!loc)continue;
      const region=nations.get(r.homeId)?.regions.find(a=>a.id===r.id);
      if(region)name(region.name.split(' — ')[0]+(districts?' · '+Math.round(state.cities[r.id].loyalty)+'%':''),X(loc.lon),Y(loc.lat),11,'city',{id:'@district/'+r.id,spots:[[0,17],[0,-20],[0,33]]})
     }
     if(z<2.85){
      for(const [title,u,v] of [['ASIA',93,48],['AFRICA',17,8],['EUROPE',15,55]])name(title,X(u),Y(v),11,'zone')
     }
     if(fog&&z>=2.85){
      const spots=[[-104,39],[-60,-14],[134,-25]].sort(([a,b],[c,d])=>Math.hypot(a-lon,b-lat)-Math.hypot(c-lon,d-lat));
      for(const [u,v] of spots)if(name('Uncharted lands',X(u),Y(v),13,'zone'))break
     }
     const seas=[...ml,{name:'Sea of Marmara',lon:28.15,lat:40.68},{name:'Levantine Sea',lon:31,lat:34.55}];
     for(const sea of seas){
      const ocean=sea.name.includes('   ');
      if(fog&&sea.lon< -34||ocean&&z>12||!ocean&&z<7)continue;
      let text=sea.name.replaceAll('   ','|').replaceAll(' ','').replaceAll('|',' ');
      if(!ocean)text=sea.name;
      let min={'Black Sea':10,'Mediterranean Sea':11,'Sea of Marmara':50,'Adriatic Sea':32,'Aegean Sea':29,'Red Sea':33,'Persian Gulf':25,'Caspian Sea':21,'Levantine Sea':25,'Baltic Sea':16}[text]||9;
      if(!ocean&&z<min)continue;
      if(ocean&&z<2.4)continue;
      const v=text==='Black Sea'?42.85:sea.lat;
      name(text,X(sea.lon),Y(v),ocean?13:bound(10+z*.11,11.5,15),'water')
     }
    }
    g.restore();
   }
   screen(d);d.drawImage(back,0,0,W,H);d.save();
   for(const a of state.arcs||[]){
    const x=X(a.from[0]),y=Y(a.from[1]),u=X(a.to[0]),v=Y(a.to[1]),length=Math.hypot(x-u,y-v);
    if(length<20||Math.max(x,u)<0||Math.min(x,u)>W)continue;
    const mid=(x+u)/2,top=(y+v)/2-Math.min(90,length*.17),war=a.kind==='war';
    d.lineWidth=1.6;d.strokeStyle=war?'#983a2dca':'#593f23c4';d.setLineDash([4,5]);d.beginPath();d.moveTo(x,y);d.quadraticCurveTo(mid,top,u,v);d.stroke();d.setLineDash([]);
    const t=a.shipment!=null?bound(a.shipment,.02,.99):calm()?.55:((now/14000+(a.from[0]+a.to[0]+360)*.01)%1),cx=x+(u-x)*t,cy=y*(1-t)**2+2*top*t*(1-t)+v*t*t;
    if(!labels.some(l=>Math.abs(l.x-cx)<l.w/2+10&&Math.abs(l.y-cy)<16)){
     d.save();d.translate(cx,cy);d.rotate(Math.atan2(2*((1-t)*(top-y)+t*(v-top)),u-x));
     if(a.shipment!=null&&!war){
      if(year<1800){
       d.fillStyle='#fee9b0';d.strokeStyle='#543421';d.lineWidth=1;
       d.beginPath();d.moveTo(-7,2);d.lineTo(-6,-3);d.lineTo(-2,-5);d.lineTo(3,-3);d.lineTo(4,2);d.closePath();d.fill();d.stroke();
       for(const axle of [-4,2]){d.beginPath();d.arc(axle,3,2,0,ta);d.fillStyle='#8d6039';d.fill();d.stroke()}
       d.beginPath();d.moveTo(3,0);d.lineTo(8,0);d.lineTo(10,-4);d.lineTo(12,-3);d.stroke();d.restore();continue
      }
      d.fillStyle='#ffe3a2';d.strokeStyle='#423427';d.lineWidth=1.2;
      d.fillRect(-6,-4,10,7);d.strokeRect(-6,-4,10,7);
      d.fillRect(4,-2,4,5);d.strokeRect(4,-2,4,5);
      for(const axle of [-4,5]){d.beginPath();d.arc(axle,4,1.8,0,ta);d.fillStyle='#36241a';d.fill()}
      d.restore();continue
     }
     d.beginPath();d.moveTo(7,0);d.lineTo(-5,-4);d.lineTo(-3,0);d.lineTo(-5,4);d.closePath();d.fillStyle=war?'#a13929':'#ffdf83';d.fill();d.lineWidth=1.2;d.strokeStyle='#51391c';d.stroke();d.restore()
    }
   }
   d.restore();
   try{window.SVGraphics?.overlay(d,W,H,z,now,state,year)}catch(e){}
  }
  function hit(x,y){return cachedHits.find(([a,b,w,h])=>Math.abs(a-x)<=w&&Math.abs(b-y)<=h)?.[4]}
  return {draw,hit,countryAt,getLabels:()=>labels,dispose(){back=null;SVRelief.cancel()}};
 }
 return {create,pigment};
})();
