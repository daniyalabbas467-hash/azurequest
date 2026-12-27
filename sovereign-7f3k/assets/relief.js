// A deterministic, world-anchored relief field. The ridge lines are schematic.
// Elevation and vegetation are generated from the same seed at every tile level.
window.SVRelief=(()=>{
 const Math=window.Math;
 const tileSize=192,cache=new Map(),pending=new Map(),maxTiles=88;
 let working=false,base,coasts,land,active,serial=0;
 const clamp=t=>t<0?0:t>1?1:t;
 const mix=(a,b,f)=>a+(b-a)*f;
 const fade=x=>x*x*(3-2*x);
 const values=new Float32Array(512*512);
 let seed=1711;
 for(let i=0;i<values.length;i++){seed=Math.imul(seed,1664525)+1013904223|0;values[i]=(seed>>>0)/2147483648-1}
 function noise(x,y){
  const a=Math.floor(x),b=Math.floor(y),tx=fade(x-a),ty=fade(y-b);
  const i=a&511,j=(a+1)&511,p=(b&511)*512,q=((b+1)&511)*512;
  return mix(mix(values[p+i],values[p+j],tx),mix(values[q+i],values[q+j],tx),ty);
 }
 const fieldW=1080,fieldH=540;
 function makeField(){
  if(base)return;
  base=new Float32Array(fieldW*fieldH*3);
  function paint(x,y,rx,ry,value,layer){
   const ax=(x+180)*3,ay=(90-y)*3,sx=rx*3,sy=ry*3;
   for(let j=Math.max(0,Math.floor(ay-sy));j<=Math.min(fieldH-1,ay+sy);j++){
    const b=((j-ay)/sy)**2;
    for(let i=Math.max(0,Math.floor(ax-sx));i<=Math.min(fieldW-1,ax+sx);i++){
     const a=1-b-((i-ax)/sx)**2;if(a<=0)continue;
     let n=(j*fieldW+i)*3+layer;base[n]=Math.max(base[n],a*a*value);
    }
   }
  }
  for(const [x,y,s] of Of)paint(x,y,s*1.3,s*.66,1.45,1);
  for(const [x,y,s] of If)paint(x,y,s*1.4,s*.85,1,2);
  const extra=[
   [[19,44],[20,42],[21,40],[22,38]],[[16,46],[18,44],[20,43]],[[22,43],[24,42.6],[26.7,42.7]],
   [[27.2,39.6],[29.25,39.9],[30.5,39.4],[31,38.7]],[[28,37],[30,37.2],[32,36.9],[35,37.5],[37,38.1],[40,38.3],[43,38]],
   [[39,45],[42,43.2],[44.6,42.5],[48,41.3]],[[36,35.7],[35.7,34],[35.4,32.1]],[[48,37.8],[50,36.2],[54,36.2]],
   [[10,44.3],[12.6,43.4],[14.4,41.3],[16.2,39.7]],[[22,48.8],[25,47.7],[26,46],[24,45.5],[22,45.5]],
   [[-5,43],[0,42.7],[3,42.6]],[[7,59],[8,62],[14,66],[20,69]],[[33,28],[35,25],[37,21],[43,15]],
   [[71,37],[74,38],[77,38],[80,40],[86,42]],[[68,33],[72,35],[75,36],[78,34]],[[62,29],[65,30],[67,32],[69,34]],
   [[98,31],[99,27],[99,23],[99,19]],[[114,40],[107,38],[105,35]],[[139,35],[140,39],[142,43]],[[31,0],[29,-3],[30,-8]],
   [[-129,54],[-123,49],[-122,43],[-118,37],[-116,34]], [[-79,7],[-83,9],[-88,14],[-95,17]]
  ];
  for(const [idx,line] of [...Rf,...extra].entries()){
   const w=idx===0||idx===1||idx===2?4.6:idx<Rf.length?2.65:1.85;
   for(let i=1;i<line.length;i++){
    let [x,y]=line[i-1],[X,Y]=line[i],steps=Math.ceil(Math.hypot(x-X,y-Y)*3);
    for(let j=0;j<=steps;j++){
     let a=mix(x,X,j/steps),b=mix(y,Y,j/steps);
     paint(a,b,w*1.6,w*1.3,.35,0);
     paint(a,b,w,w*.84,(w>3?1.38:.86)+.18*noise(a,b),0);
    }
   }
  }
 }
 function field(x,y,k){
  const a=Math.min(1078.999,Math.max(0,x)),b=Math.min(538.999,Math.max(0,y)),i=a|0,j=b|0;
  const p=(j*fieldW+i)*3+k,q=p+fieldW*3;
  return mix(mix(base[p],base[p+3],a-i),mix(base[q],base[q+3],a-i),b-j);
 }
 function tile(tx,ty,level){
  makeField();
  const P=tileSize+2,W=P+2,arr=new Float32Array(W*W*4);
  const bmp=document.createElement('canvas');bmp.width=bmp.height=P;
  const c=bmp.getContext('2d'),img=c.createImageData(P,P),data=img.data;
  for(let j=0;j<W;j++){
   const y=(ty*tileSize+j-1.5)/level;
   for(let i=0;i<W;i++){
    const x=(tx*tileSize+i-1.5)/level,a=(j*W+i)*4;
    const u=noise(x*.68,y*.68),v=noise(y*.88,x*.88),sx=x*3+1.38*u,sy=y*3+1.38*v;
    const relief=field(sx,sy,0),desert=field(sx,sy,1),woods=field(sx,sy,2);
    const A=x+.21*u,B=y+.21*v;
    const broad=noise(x*.26,y*.26),hills=noise(A*2.2,B*2.2),detail=noise(A*5.5,B*5.5);
    const small=level>9?noise(A*13.7,B*13.7):0,fine=level>22?noise(A*31,B*31):0;
    const ridge=1-Math.abs(hills*.65+.34*detail+.21*small+.08*fine);
    const f=.09*broad+.052*u+.025*hills+.011*detail+.004*small+.0018*fine;
    arr[a]=f+relief*(.29+.57*ridge+.12*detail+.055*small+.023*fine);
    arr[a+1]=clamp(desert+.19*broad+.07*u);
    arr[a+2]=clamp(.25+.55*woods-.16*desert+.32*broad+.18*u+.15*detail+.08*small);
    arr[a+3]=clamp((Math.abs(90-y)-59+4*broad+u)*.061);
   }
  }
  for(let j=1;j<=P;j++)for(let i=1;i<=P;i++){
   const n=(j*W+i)*4,k=((j-1)*P+i-1)*4,h=arr[n],sand=arr[n+1],woods=arr[n+2],snow=Math.max(arr[n+3],clamp((h-.73)*2.7));
   const rock=clamp((h-.11)*1.4);
   const normal=(arr[n+4]-arr[n-4]+arr[n+W*4]-arr[n-W*4])*level;
   const light=28*Math.tanh(normal*.6)+values[(Math.imul(i+tx*tileSize,997)+Math.imul(j+ty*tileSize,23111))&262143]*4;
   let r=190-woods*79,g=189-woods*40,b=136-woods*27;
   r=mix(r,220,sand);g=mix(g,186,sand);b=mix(b,130,sand);
   data[k]=mix(mix(r,151,rock),245,snow)+light;
   data[k+1]=mix(mix(g,139,rock),244,snow)+light;
   data[k+2]=mix(mix(b,111,rock),226,snow)+light*.9;data[k+3]=255;
  }
  c.putImageData(img,0,0);return bmp;
 }
 function put(t){
  cache.set(t.key,tile(t.i,t.j,t.l));
  if(cache.size>maxTiles)cache.delete(cache.keys().next().value);
 }
 function pump(){
  working=false;
  if(!active||!pending.size||document.hidden)return;
  let t=pending.values().next().value;
  pending.delete(t.key);
  if(!cache.has(t.key))put(t);
  if(!pending.size||++serial%4===0)active();
  if(pending.size)schedule();
 }
 function schedule(){if(!working){working=true;setTimeout(pump,4)}}
 function prepare(){
  if(land)return;
  land=new Path2D();coasts=new Path2D();
  const edges=new Map();
  for(const c of Rt().values())for(const p of c.polys)for(const ring of [p.outer,...p.holes]){
   let prev=null,first=ring[0];
   for(const pt of ring){
    const [x,y]=pt;
    if(!prev||Math.abs(x-prev[0])>180)land.moveTo(x,-y);
    else{
     land.lineTo(x,-y);
     const a=Math.round(prev[0]*1e5)*2e7+Math.round(prev[1]*1e5),b=Math.round(x*1e5)*2e7+Math.round(y*1e5);
     const key=a<b?a+'|'+b:b+'|'+a;
     if(edges.has(key))edges.delete(key);else edges.set(key,[prev,pt]);
    }
    prev=pt;
   }
   land.closePath();
  }
  for(const [a,b] of edges.values()){coasts.moveTo(a[0],-a[1]);coasts.lineTo(b[0],-b[1])}
 }
 function clip(d){prepare();d.clip(land,'evenodd')}
 function paint(d,cam,width,height,ratio,wake,instant=false){
  prepare();
  const z=cam.z,X=width/2-cam.lon*z,Y=height/2+cam.lat*z;
  const geo=()=>d.setTransform(z*ratio,0,0,z*ratio,X*ratio,Y*ratio);
  const screen=()=>d.setTransform(ratio,0,0,ratio,0,0);
  screen();
  const ocean=d.createLinearGradient(0,0,0,height);
  ocean.addColorStop(0,'#1c4c60');ocean.addColorStop(.55,'#286a80');ocean.addColorStop(1,'#204f63');
  d.fillStyle=ocean;d.fillRect(0,0,width,height);
  geo();d.lineJoin='round';d.lineCap='round';
  for(const [r,color] of [[22,'#5dabb623'],[11,'#75c2c946'],[5,'#acdcce75'],[2.3,'#e1e9c5c9']]){
   d.lineWidth=Math.min(r,z*r*.115+.55)/z;d.strokeStyle=color;d.stroke(coasts)
  }
  d.fillStyle='#b4b58c';d.fill(land,'evenodd');
  d.save();clip(d);screen();
  const scale=z*ratio,level=scale<5?3:scale<12?6:scale<27?12:scale<55?24:scale<105?48:96;
  const left=X-180*z,top=Y-90*z;
  const next=[];
  function layer(l){
   const span=tileSize*z/l;
   const i0=Math.max(0,Math.floor(-left/span)),i1=Math.min(Math.ceil(360*l/tileSize),Math.ceil((width-left)/span));
   const j0=Math.max(0,Math.floor(-top/span)),j1=Math.min(Math.ceil(180*l/tileSize),Math.ceil((height-top)/span));
   for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++){
    const key=l+'|'+i+'|'+j,x=left+i*span,y=top+j*span;
    let source=cache.get(key);
    if(!source&&(l===3||instant)){put({key,l,i,j});source=cache.get(key)}
    if(source){
     cache.delete(key);cache.set(key,source);
     const pad=.55/ratio;
     d.drawImage(source,1,1,tileSize,tileSize,x,y,span+pad,span+pad);
    }else if(l===level)next.push({key,i,j,l,distance:Math.hypot(x+span/2-width/2,y+span/2-height/2)});
   }
  }
  for(let l=3;l<=level;l*=2)layer(l);
  if(!instant){active=wake;pending.clear();for(const t of next.sort((a,b)=>a.distance-b.distance))pending.set(t.key,t);if(next.length)schedule()}
  geo();
  for(const stream of Mf){
   const line=stream.pts;if(line.length<2)continue;
   d.beginPath();d.moveTo(line[0][0],-line[0][1]);
   for(let i=1;i<line.length;i++){
    let [x,y]=line[i],n=line[i+1]||line[i];
    const start=line[i-1],dx=x-start[0],dy=y-start[1],len=Math.hypot(dx,dy);
    const sections=Math.max(1,Math.ceil(len/.2));
    for(let j=1;j<=sections;j++){
      const u=j/sections,ox=start[0]+dx*u,oy=start[1]+dy*u;
      const bend=.075*Math.sin(Math.PI*u)*noise(ox*2.9,oy*2.9)/(len||1);
      d.lineTo(ox+dy*bend,-oy+dx*bend);
    }
   }
   d.strokeStyle='#236780ad';d.lineWidth=Math.min(1.25,.2+z*.036)/z;d.stroke();
  }
  d.restore();geo();d.lineWidth=.65/z;d.strokeStyle='#183f46a8';d.stroke(coasts);screen();
 }
 return {paint,clip,prepare,cancel:()=>{pending.clear();active=null}};
})();
