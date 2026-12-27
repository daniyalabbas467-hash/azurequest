// SOVEREIGN 20 • atlas and scenario consistency
window.SVAtlas=(()=>{const Math=window.Math;
 
 function prepare(){
  const capitals={'Myanmar':['Naypyidaw',96.115,19.747],'Slovakia':['Bratislava',17.11,48.15],'Republic of Finland':['Helsinki',24.94,60.17],'Kingdom of Sweden':['Stockholm',18.07,59.33]};
  for(const p of Object.values(C3))for(const c of p.countries){
   const regions=c.regions,total=regions.reduce((a,r)=>a+Math.max(0,r.pop),0);
   if(c.pop>0&&regions.length&&Math.abs(total-c.pop)>1e-8)
    regions.forEach(r=>r.pop=c.pop*(total?Math.max(0,r.pop)/total:1/regions.length));
   const cp=y1(p.id,c.id);
   if(!cp[1]&&!cp[2]&&capitals[c.name])ol[p.id+':'+c.id]=c.name==='Myanmar'&&p.id!=='modern'?['Rangoon',96.16,16.8]:capitals[c.name];
  }
  // Stylised Altai to Khingan extent. Preserve region IDs for existing campaigns.
  const poly=outer=>[{outer,holes:[]}];
  const west=[[88,49],[92,50.8],[97,51],[101,52],[102,48],[101,43],[96,42.6],[91,45],[88,47]];
  const east=[[101,52],[107,52.5],[113,51.3],[119,49],[118,45.5],[113,43],[108,42.4],[101,43],[102,48]];
  shapes['e1206:ti-persia']=poly(west);shapes['e1206:ti-transox']=poly(east);
  shapes['e1299:ot-anatolia-w']=poly([[29.35,40.11],[29.91,40.36],[30.56,40.24],[30.72,39.79],[30,39.52],[29.49,39.75]]);
  if(!hl('x462').length)dl.set('x462',poly([[73.18,4.65],[73.68,4.65],[73.65,3.9],[73.18,3.9]]));
 }
 const shapes={};
 function geometry(pack,id){return shapes[pack.id+':'+id]||hl(id)}
 // Interior point in the largest polygon, sampling away from the coastline.
 function anchor(polys){
  let best=null;
  for(const p of polys){
   const box=m9([p]),[a,b,c,d]=box,area=Math.abs(z0(p.outer));
   if(!area||best&&best.area>=area)continue;
   let score=-1,lon,lat;
   for(let i=0;i<11;i++)for(let j=0;j<9;j++){
    const x=a+(i+.5)*(b-a)/11,y=c+(j+.5)*(d-c)/9;
    if(!u9(x,y,[p]))continue;
    let dist=Infinity,prev=p.outer.at(-1);
    for(const v of p.outer){
      const dx=v[0]-prev[0],dy=v[1]-prev[1],t=Math.max(0,Math.min(1,((x-prev[0])*dx+(y-prev[1])*dy)/(dx*dx+dy*dy||1)));
      dist=Math.min(dist,(x-prev[0]-t*dx)**2+(y-prev[1]-t*dy)**2);prev=v;
    }
    if(dist>score){score=dist;lon=x;lat=y}
   }
   if(score>=0)best={lon,lat,area,width:Math.min(b-a,Math.sqrt(score)*4+2)};
  }
  return best;
 }
 function labels(d,pack,regions,state,x,y,z,width,height,extras){
  const owners=new Map(),occupied=[],seen=new Set(),small=height<500;
  for(const r of regions){
   let id=state.owners[r.id]||r.homeId;
   if(r.anchor===undefined)r.anchor=anchor(r.polys);
   if(r.anchor&&(!owners.has(id)||owners.get(id).area<r.anchor.area))owners.set(id,r.anchor);
  }
  const list=[];
  for(const c of pack.countries){
   const pos=owners.get(c.id);if(!pos)continue;
   const selected=c.id===state.selectedId,player=c.id===state.playerId;
   const name=c.name.replace(/^(Kingdom|Republic|Principality|Sultanate|Empire|Grand Duchy) of /,'').replace('United Kingdom of Great Britain & Ireland','Britain & Ireland').replace('United States of America','United States');
   const cap=y1(pack.id,c.id);
   const priority=selected?0:player?1:state.warEnemies.includes(c.id)?2:3;
   if(priority<3||pos.width*z>22)
    list.push({text:name.toUpperCase(),...pos,priority,player});
   if((z>8||priority<2)&&c.regions.some(r=>state.owners[r.id]===c.id))list.push({text:cap[0].replace(/ \(.+\)$/,''),lon:cap[1],lat:cap[2],priority:priority+.35,city:true,area:pos.area,player});
  }
  for(const l of extras)if(l.kind==='ocean'&&z<11&&!(pack.startYear<1492&&l.lon< -34))list.push({...l,priority:6,sea:true});
  list.sort((a,b)=>a.priority-b.priority||b.area-a.area);
  d.save();d.textAlign='center';d.textBaseline='middle';d.lineJoin='round';
  for(const item of list){
   let X=x(item.lon),Y=y(item.lat),key=item.text.toLowerCase();
   if(seen.has(key)||X<48||X>width-48||Y<48||Y>height-55)continue;
   let size=item.city?12:item.sea?13:Math.max(11,Math.min(20,10+Math.sqrt(item.area)*z*.049));
   d.font=(item.city?'600 ':item.sea?'italic ':'bold ')+size+'px Georgia,serif';
   let w=d.measureText(item.text).width;
   if(!item.city&&!item.sea&&item.priority>=3&&w>item.width*z*1.75)continue;
   let top=small?55:72,bot=height-(small?66:88),left=width<510?45:58;
   const reserve=(cx,cy,r,h)=>{
    let box=[cx-r,cy-h,cx+r,cy+h];
    if(box[0]<left||box[2]>width-48||box[1]<top||box[3]>bot||occupied.some(b=>box[0]<b[2]+5&&box[2]>b[0]-5&&box[1]<b[3]+4&&box[3]>b[1]-4))return false;
    occupied.push(box);return true};
   if(item.city){
    if(occupied.some(b=>X>=b[0]-5&&X<=b[2]+5&&Y>=b[1]-5&&Y<=b[3]+5))continue;const offset=w/2+10;
    let loc=[[X+offset,Y],[X-offset,Y],[X,Y+15],[X,Y-15]].find(([a,b])=>reserve(a,b,w/2+3,8));
    if(!loc)continue;
    d.fillStyle='#193441';d.strokeStyle='#fff1c9';d.lineWidth=1.6;d.beginPath();d.arc(X,Y,item.player?5:3.6,0,7);d.fill();d.stroke();
    if(item.player){d.fillStyle='#f8c462';d.beginPath();d.arc(X,Y,2,0,7);d.fill()}
    occupied.push([X-5,Y-5,X+5,Y+5]);[X,Y]=loc;
   }else if(!reserve(X,Y,w/2+5,size*.65))continue;
   seen.add(key);d.lineWidth=item.city?3:3.5;
   d.strokeStyle=item.sea?'#144f6f99':'#fff8dddc';d.strokeText(item.text,X,Y);
   d.fillStyle=item.sea?'#d6f1f6':item.player?'#562913':'#172d30';d.fillText(item.text,X,Y);
   if(occupied.length>=Math.max(12,Math.floor(width*height/13000)))break;
  }
  d.restore();return occupied;
 }
 return {prepare,geometry,labels,anchor};
})();
// Orthographic globe. Bake ownership once per opening, then sample the sphere.
SVAtlas.open=function(){
 const bridge=window.__SOVEREIGN_BRIDGE__,game=bridge?.get(),api=window.__SV_MAP_API__;
 if(!game||!api||document.getElementById('sv-globe'))return;
 const pack=C3[game.packId],cam=api.camera(),dialog=document.createElement('dialog');
 dialog.id='sv-globe';dialog.innerHTML='<canvas aria-label="Drag to rotate the globe. Tap a destination to open the map."></canvas><header><div><small>WORLD ATLAS</small><strong></strong></div><button aria-label="Close globe">Return to map ×</button></header><footer><button>My capital</button><span>Drag to rotate · Tap to travel</span></footer>';
 document.body.append(dialog);dialog.showModal();dialog.querySelector('strong').textContent=new Date(Date.UTC(pack.startYear,0,1+game.day)).getUTCFullYear()+'  ·  '+pack.countries.find(c=>c.id===game.countryId).name;
 const canvas=dialog.querySelector('canvas'),g=canvas.getContext('2d'),map=document.createElement('canvas'),D=Math.PI/180;
 map.width=1440;map.height=720;
 const ink=map.getContext('2d',{willReadFrequently:true});
 ink.fillStyle='#236280';ink.fillRect(0,0,1440,720);
 SVRelief.paint(ink,{lon:0,lat:0,z:4},1440,720,1,null,true);
 ink.save();ink.setTransform(4,0,0,4,720,360);SVRelief.clip(ink);
 const nations=new Map(pack.countries.map(c=>[c.id,c])),points=[];
 ink.lineWidth=.22;ink.strokeStyle='#f8ecc6';
 for(const c of pack.countries)for(const r of c.regions){
  const id=game.owners[r.id]||c.id,polys=SVFrontiers.geometry(pack,r.id),path=vl(polys);
  ink.fillStyle=id===game.countryId?'#f5b64c':nations.get(id)?.color||'#a7be94';ink.globalAlpha=id===game.countryId?.87:.51;ink.fill(path,'evenodd');ink.globalAlpha=.8;ink.stroke(path);
 }
 ink.restore();
 ink.save();ink.setTransform(4,0,0,-4,720,360);
 for(const trip of game.contracts||[]){
  const start=y1(pack.id,trip.kind==='buy'?trip.partner:game.countryId),end=y1(pack.id,trip.kind==='buy'?game.countryId:trip.partner);
  const dx=((end[1]-start[1]+540)%360)-180,t=1-trip.daysLeft/Math.max(1,trip.totalDays||trip.daysLeft);
  for(const shift of [-360,0,360]){
   const x=start[1]+shift;ink.beginPath();ink.moveTo(x,start[2]);ink.lineTo(x+dx,end[2]);ink.lineWidth=.39;ink.strokeStyle='#f9cf78';ink.stroke();
   ink.beginPath();ink.arc(x+t*dx,start[2]+(end[2]-start[2])*t,1.1,0,Math.PI*2);ink.fillStyle='#fff0ac';ink.fill()
  }
 }
 ink.restore();
 const unknown=pack.startYear+Math.floor(game.day/365)<1492;
 if(unknown){
  ink.save();ink.setTransform(4,0,0,4,720,360);ink.fillStyle='#ddd0aa';
  for(const c of Rt().values())if(c.centroid[0]<-28||c.centroid[0]>110&&c.centroid[1]<-8)ink.fill(vl(c.polys),'evenodd');
  ink.restore();
 }
 for(const c of pack.countries){
  const [name,lon,lat]=y1(pack.id,c.id);
  if(unknown&&(lon< -28||lon>110&&lat< -8))continue;
  if((lon||lat)&&c.regions.some(r=>game.owners[r.id]===c.id))points.push({name,lon,lat,me:c.id===game.countryId,size:c.gdp});
 }
 points.sort((a,b)=>Number(b.me)-Number(a.me)||b.size-a.size);
 const pixels=ink.getImageData(0,0,1440,720).data;
 let lon=cam.lon,lat=cam.lat,R,W,H,drag=null,raf=0,spin=0,prev=0;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function world(x,y){
  let zz=1-x*x-y*y;if(zz<0)return null;
  const z=Math.sqrt(zz),s=Math.sin(lat*D),c=Math.cos(lat*D);
  return [((lon+Math.atan2(x,z*c-y*s)/D+540)%360)-180,Math.asin(y*c+z*s)/D];
 }
 const buffer=document.createElement('canvas'),bc=buffer.getContext('2d');
 function paint(){
  const n=Math.min(drag||spin?320:840,Math.ceil(R*2*1.5)),half=n/2;
  buffer.width=buffer.height=n;
  const img=bc.createImageData(n,n),out=img.data,s=Math.sin(lat*D),c=Math.cos(lat*D);
  for(let j=0;j<n;j++){
   const y=1-(j+.5)/half,limit=Math.sqrt(1-y*y);
   for(let i=Math.max(0,Math.ceil((1-limit)*half-.5));i<(1+limit)*half-.5;i++){
    const x=(i+.5)/half-1,z=Math.sqrt(Math.max(0,1-x*x-y*y));
    const u=(2160+4*lon+Math.atan2(x,z*c-y*s)*4/D)%1440|0,v=Math.min(719,360-Math.asin(y*c+z*s)*4/D|0);
    const a=(j*n+i)*4,b=(v*1440+u)*4,light=.55+.57*Math.max(0,-.45*x+.5*y+.78*z),rim=70*(1-z)**4;
    out[a]=pixels[b]*light+rim*.7;out[a+1]=pixels[b+1]*light+rim;out[a+2]=pixels[b+2]*light+rim*1.5;out[a+3]=255;
   }
  }
  bc.putImageData(img,0,0);g.clearRect(0,0,W,H);g.save();g.translate(W/2,H/2);
  g.shadowColor='#62c8ed99';g.shadowBlur=22;g.drawImage(buffer,-R,-R,R*2,R*2);g.shadowBlur=0;
  g.strokeStyle='#bfe8f6aa';g.beginPath();g.arc(0,0,R,0,7);g.stroke();
  const boxes=[];g.font='600 12px Georgia';g.textAlign='center';g.lineJoin='round';
  for(const p of points){
   const a=(p.lon-lon)*D,b=p.lat*D,v=Math.cos(b)*Math.cos(a);
   if(v*c+Math.sin(b)*s<.33)continue;
   const x=R*Math.cos(b)*Math.sin(a),y=-R*(Math.sin(b)*c-v*s),w=g.measureText(p.name).width/2;
   if(boxes.some(t=>Math.abs(x-t.x)<w+t.w+10&&Math.abs(y-t.y)<31))continue;
   boxes.push({x,y,w});g.fillStyle=p.me?'#ffd77b':'#fffaf0';g.strokeStyle='#122a38';g.lineWidth=3;g.beginPath();g.arc(x,y,p.me?4:2,0,7);g.stroke();g.fill();
   g.strokeText(p.name,x,y-8);g.fillText(p.name,x,y-8);if(boxes.length>10)break;
  }
  g.restore();
 }
 function resize(){W=canvas.clientWidth;H=canvas.clientHeight;R=Math.max(30,Math.min(W*.46,H*.5-55));let ratio=Math.min(2,devicePixelRatio||1);canvas.width=W*ratio;canvas.height=H*ratio;g.setTransform(ratio,0,0,ratio,0,0);paint()}
 function frame(now){raf=0;const dt=Math.min(40,now-prev);prev=now;
  if(spin){lon-=spin*dt;spin*=Math.exp(-dt/220);if(Math.abs(spin)<.002)spin=0}
  lon=(lon%360+540)%360-180;paint();if(spin)queue()}
 function queue(){if(!raf)raf=requestAnimationFrame(frame)}
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);spin=0;drag={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp,moved:0,speed:0}};
 canvas.onpointermove=e=>{if(drag?.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  drag.moved+=Math.hypot(dx,dy);lon-=dx*63/R;lat=Math.min(85,Math.max(-85,lat+dy*63/R));drag.speed=Math.max(-.21,Math.min(.21,dx*63/R/Math.max(10,e.timeStamp-drag.time)));drag.x=e.clientX;drag.y=e.clientY;drag.time=e.timeStamp;queue()};
 canvas.onpointercancel=()=>{drag=null;queue()};
 canvas.onpointerup=e=>{if(drag?.id!==e.pointerId)return;const last=drag;drag=null;
  if(last.moved<6){const rect=canvas.getBoundingClientRect(),dest=world((e.clientX-rect.left-W/2)/R,(H/2-e.clientY+rect.top)/R);
   if(dest){dialog.close();api.focus(...dest,Math.max(cam.z,10));return}}
  else if(!reduced&&e.timeStamp-last.time<85)spin=last.speed;queue()};
 dialog.querySelector('header button').onclick=()=>dialog.close();
 dialog.querySelector('footer button').onclick=()=>{const cp=y1(pack.id,game.countryId);lon=cp[1];lat=cp[2];spin=0;queue()};
 dialog.onclose=()=>{cancelAnimationFrame(raf);window.removeEventListener('resize',resize);dialog.remove()};
 window.addEventListener('resize',resize);resize();
};
SVAtlas.prepare();
