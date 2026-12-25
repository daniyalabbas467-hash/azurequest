
/* SOVEREIGN v-passc-4 — painted map sprites + heraldic banners.
   Moving things on the map are drawn as proper little paintings (filled
   silhouettes, shading, ground shadow, direction flip, leg/oar motion),
   never stick figures or emoji. Every empire realm carries its own banner. */
(function(){
"use strict";
function P(d,pts,fill){d.beginPath();d.moveTo(pts[0],pts[1]);
 for(var i=2;i<pts.length;i+=2)d.lineTo(pts[i],pts[i+1]);
 d.closePath();d.fillStyle=fill;d.fill();}
function E(d,x,y,rx,ry,fill,rot){d.beginPath();d.ellipse(x,y,rx,ry,rot||0,0,7);d.fillStyle=fill;d.fill();}
function shadow(d,x,y,w){E(d,x,y,w,w*0.20,"rgba(20,30,10,0.30)");E(d,x,y,w*0.7,w*0.13,"rgba(20,30,10,0.22)");}
function leg(d,x,y,len,ang,w,fill){var x2=x+Math.sin(ang)*len,y2=y+Math.cos(ang)*len;
 d.strokeStyle=fill;d.lineWidth=w;d.lineCap="round";d.beginPath();d.moveTo(x,y);
 d.quadraticCurveTo(x+Math.sin(ang)*len*0.55+ (ang>0?1.6:-1.6),y+len*0.55,x2,y2);d.stroke();
 E(d,x2,y2,w*0.62,w*0.4,"#2b1c0e");}
function horse(d,x,y,s,ph,coat,blanket,rider){
 d.save();d.translate(x,y);d.scale(s,s);
 var bob=Math.sin(ph*2)*0.9;d.translate(0,bob);
 /* tail */
 d.strokeStyle="#241407";d.lineWidth=3.4;d.lineCap="round";d.beginPath();
 d.moveTo(-15,-6);d.quadraticCurveTo(-21,-2+Math.sin(ph)*2,-20,7);d.stroke();
 /* far legs */
 leg(d,-10,3,13,Math.sin(ph+2.6)*0.75,3.1,"#4a2c12");
 leg(d,10,3,13,Math.sin(ph+0.4)*0.75,3.1,"#4a2c12");
 /* body: filled, shaded */
 var g=d.createLinearGradient(0,-11,0,7);g.addColorStop(0,coat[0]);g.addColorStop(0.55,coat[1]);g.addColorStop(1,coat[2]);
 d.beginPath();d.moveTo(-16,-4);d.quadraticCurveTo(-17,-10,-9,-10.5);
 d.quadraticCurveTo(2,-12,10,-9);d.quadraticCurveTo(15,-7,14.5,-1);
 d.quadraticCurveTo(14,5,7,6);d.quadraticCurveTo(-6,7.5,-13,4.5);
 d.quadraticCurveTo(-16.5,2,-16,-4);d.closePath();d.fillStyle=g;d.fill();
 E(d,-11,-3,6.5,5.6,coat[1]);E(d,10,-3,6,5.4,coat[1]);
 /* neck + head */
 d.beginPath();d.moveTo(8,-9);d.quadraticCurveTo(14,-16,19,-17.5);
 d.lineTo(25,-14.5);d.quadraticCurveTo(26.5,-12.5,24,-11.5);d.lineTo(19,-11);
 d.quadraticCurveTo(16,-6,14,-1);d.quadraticCurveTo(10,-3,8,-9);d.closePath();d.fillStyle=g;d.fill();
 P(d,[17.5,-17.5,19,-21,20.5,-17.8],coat[2]); /* ear */
 E(d,21.5,-14.6,1.05,1.05,"#160d04"); /* eye */
 E(d,24.6,-12.4,0.8,0.65,"#2b1c0e"); /* muzzle */
 /* mane */
 d.strokeStyle="#241407";d.lineWidth=3.6;d.beginPath();d.moveTo(18.5,-18);
 d.quadraticCurveTo(12,-15,9.5,-8.5);d.stroke();
 d.lineWidth=2.4;d.beginPath();d.moveTo(16,-16.5);d.quadraticCurveTo(11,-13,9,-7);d.stroke();
 /* near legs */
 leg(d,-11,4,13.5,Math.sin(ph)*0.85,3.6,coat[2]);
 leg(d,11,4,13.5,Math.sin(ph+3.1)*0.85,3.6,coat[2]);
 /* saddle blanket + saddle */
 P(d,[-7,-9.5,6,-9.5,7.5,-1,-6,-0.5],blanket);
 d.strokeStyle="#f6dc8a";d.lineWidth=1.1;d.beginPath();d.moveTo(-6.4,-1.6);d.lineTo(7,-2.2);d.stroke();
 E(d,0,-10,5.4,2.4,"#5a3418");
 if(rider){
  /* rider leg + boot */
  d.strokeStyle="#3a2a16";d.lineWidth=3.4;d.beginPath();d.moveTo(1,-9);
  d.quadraticCurveTo(5,-4,4.5,1.5);d.stroke();E(d,5.2,2.4,2.2,1.2,"#1d1206");
  /* torso (kaftan / armour) */
  var tg=d.createLinearGradient(0,-24,0,-9);tg.addColorStop(0,rider[0]);tg.addColorStop(1,rider[1]);
  d.beginPath();d.moveTo(-4.5,-9);d.quadraticCurveTo(-5.5,-19,-2,-23);
  d.quadraticCurveTo(2.5,-24.5,4.5,-21);d.quadraticCurveTo(5.5,-14,4,-9);
  d.closePath();d.fillStyle=tg;d.fill();
  d.strokeStyle="#f6dc8a";d.lineWidth=1.2;d.beginPath();d.moveTo(-4.2,-13);d.lineTo(4.4,-13.4);d.stroke();
  /* arm to reins */
  d.strokeStyle=rider[1];d.lineWidth=3;d.beginPath();d.moveTo(3.5,-20);
  d.quadraticCurveTo(9,-17,13,-14.5);d.stroke();E(d,13.4,-14.4,1.5,1.5,"#c68642");
  d.strokeStyle="rgba(40,24,8,0.8)";d.lineWidth=0.9;d.beginPath();d.moveTo(13.4,-14.4);
  d.quadraticCurveTo(19,-13.4,23.6,-12.6);d.stroke();
  /* head + turban/helmet */
  E(d,0.8,-26.5,3.4,3.7,"#c68642");
  if(rider[2]==="turban"){E(d,0.8,-29.6,4.3,3.1,"#f3e9c8");E(d,0.8,-31.4,2.9,2,"#fff8e2");
   d.strokeStyle="#d8c690";d.lineWidth=1;d.beginPath();d.arc(0.8,-29.4,3.6,0.3,2.8);d.stroke();}
  else if(rider[2]==="helm"){E(d,0.8,-28.8,4.1,3.6,"#b8bcc4");
   P(d,[-3.3,-29.2,4.9,-29.2,4.4,-25.8,-2.8,-25.8],"#8a8f96");
   d.fillStyle="#20242a";d.fillRect(1.2,-28.4,3.2,1.2);d.fillRect(2.4,-28.4,1.1,3.4);
   P(d,[0.2,-32.6,5.4,-35.2,6.2,-31.8,1.2,-31],"#b03a2e");
   /* heater shield + couched lance */
   P(d,[-8.6,-22,-2.6,-22,-2.8,-13.4,-5.6,-10.6,-8.4,-13.4],"#2471a3");
   d.strokeStyle="#f6dc8a";d.lineWidth=1.1;d.beginPath();d.moveTo(-5.6,-21.4);d.lineTo(-5.6,-12);d.stroke();
   d.strokeStyle="#5a3d16";d.lineWidth=2;d.beginPath();d.moveTo(-2,-19);d.lineTo(24,-24);d.stroke();
   P(d,[24,-24,29,-25,24.6,-21.8],"#c8ccd2");P(d,[2,-20.6,8,-19,2.4,-17.6],"#b03a2e");}
  else if(rider[2]==="kabuto"){P(d,[-4.4,-27.8,6,-27.8,3.8,-31.8,-2.2,-31.8],"#3a3f4a");
   P(d,[-6.8,-31.4,-0.6,-29.6,-5.2,-26.6],"#c9a227");P(d,[8.4,-31.4,2.2,-29.6,6.8,-26.6],"#c9a227");
   E(d,0.8,-32.8,1.8,1.8,"#f6dc8a");
   /* sashimono back-banner, cloth waving */
   d.strokeStyle="#3a2a10";d.lineWidth=1.6;d.beginPath();d.moveTo(-4.4,-14);d.lineTo(-5.4,-36);d.stroke();
   var wv2=Math.sin(ph*1.8)*1.8;
   P(d,[-5.4,-36,3.6,-34.6+wv2,3.2,-26.4+wv2*0.6,-5,-27.4],"#b03a2e");
   E(d,-0.8,-31+wv2*0.5,2.2,2.2,"#f6dc8a");}
  else if(rider[2]==="fur"){E(d,0.8,-29.4,4.2,2.9,"#6d4a26");E(d,0.8,-31,3,2,"#8a6224");
   /* recurve bow in hand */
   d.strokeStyle="#4a2c10";d.lineWidth=2;d.beginPath();
   d.moveTo(12,-24);d.quadraticCurveTo(17.4,-17,12,-10.6);d.stroke();
   d.strokeStyle="rgba(243,233,200,0.9)";d.lineWidth=0.9;d.beginPath();
   d.moveTo(12,-24);d.lineTo(12,-10.6);d.stroke();}
  else{E(d,0.8,-29.2,4,2.9,"#8a8f96");P(d,[-3.2,-29.4,4.8,-29.4,4.2,-27.6,-2.6,-27.6],"#6d7278");
   P(d,[0.2,-32.4,1.6,-32.4,1.2,-29.6,0.5,-29.6],"#c9a227");}
 }
 d.restore();}
function camel(d,x,y,s,ph,coat,pack){
 d.save();d.translate(x,y);d.scale(s,s);d.translate(0,Math.sin(ph*2)*0.6);
 d.strokeStyle="#5a3d16";d.lineWidth=2.6;d.lineCap="round";d.beginPath();
 d.moveTo(-14,-7);d.quadraticCurveTo(-17,-2,-16,4);d.stroke();
 leg(d,-9,3,14,Math.sin(ph+0.3)*0.55,3,"#8a6224");
 leg(d,9,3,14,Math.sin(ph+3.4)*0.55,3,"#8a6224");
 var g=d.createLinearGradient(0,-13,0,7);g.addColorStop(0,coat[0]);g.addColorStop(1,coat[1]);
 d.beginPath();d.moveTo(-15,-4);d.quadraticCurveTo(-14,-10,-7,-10);
 d.quadraticCurveTo(-4,-16.5,1.5,-16);d.quadraticCurveTo(6,-15.5,7,-10);
 d.quadraticCurveTo(13,-9.5,13.5,-3);d.quadraticCurveTo(13,4,6,5.5);
 d.quadraticCurveTo(-8,6.5,-13.5,3);d.quadraticCurveTo(-15.5,0,-15,-4);
 d.closePath();d.fillStyle=g;d.fill();
 /* long neck + head */
 d.beginPath();d.moveTo(9,-8);d.quadraticCurveTo(15,-13,16.5,-19);
 d.lineTo(22,-19.5);d.quadraticCurveTo(24,-18,22,-16.6);d.lineTo(18.5,-15.8);
 d.quadraticCurveTo(16.5,-10,14,-4);d.quadraticCurveTo(11,-5,9,-8);d.closePath();d.fillStyle=g;d.fill();
 E(d,19.6,-18.2,0.95,0.95,"#160d04");P(d,[15.8,-19.6,16.8,-22.4,18,-19.8],coat[1]);
 leg(d,-10,4,14.5,Math.sin(ph+3.1)*0.6,3.4,coat[1]);
 leg(d,10,4,14.5,Math.sin(ph)*0.6,3.4,coat[1]);
 /* cargo packs + carpet */
 P(d,[-8.5,-14.5,4.5,-14.5,5.5,-7,-7.5,-6.5],pack);
 d.strokeStyle="#f6dc8a";d.lineWidth=1;d.beginPath();d.moveTo(-8,-10.6);d.lineTo(5,-10.6);d.stroke();
 E(d,-4.5,-16.4,3.6,2.6,"#e8d9ae");E(d,2.5,-16.2,3.2,2.4,"#c9b078");
 d.strokeStyle="#5a3d16";d.lineWidth=1.1;d.beginPath();d.moveTo(-8,-14);d.lineTo(4,-7);
 d.moveTo(4,-14);d.lineTo(-7,-7);d.stroke();
 d.restore();}
function galley(d,x,y,s,ph,sailCol){
 d.save();d.translate(x,y);d.scale(s,s);d.translate(0,Math.sin(ph*1.4)*0.8);
 /* wake */
 d.strokeStyle="rgba(255,255,255,0.55)";d.lineWidth=1.6;d.lineCap="round";
 for(var i=0;i<3;i++){d.beginPath();d.moveTo(-16-i*5,7.5+i*1.6);
  d.quadraticCurveTo(-24-i*6,9+i*1.6,-30-i*7,7+i*1.8);d.stroke();}
 /* oars */
 d.strokeStyle="#6d4a22";d.lineWidth=1.7;
 for(var o=0;o<5;o++){var ox=-11+o*5.4,sw=Math.sin(ph*2.2+o*0.35)*2.4;
  d.beginPath();d.moveTo(ox,2.5);d.lineTo(ox-3.4+sw,8.6);d.stroke();}
 /* hull */
 var g=d.createLinearGradient(0,-4,0,9);g.addColorStop(0,"#8a5a2c");g.addColorStop(1,"#4a2c10");
 d.beginPath();d.moveTo(-19,-3);d.quadraticCurveTo(-20,4,-12,7.5);
 d.quadraticCurveTo(2,10,14,6.5);d.quadraticCurveTo(20,3.5,21,-4.5);
 d.quadraticCurveTo(14,-1.5,4,-1);d.quadraticCurveTo(-10,-0.5,-19,-3);
 d.closePath();d.fillStyle=g;d.fill();
 d.strokeStyle="#f6dc8a";d.lineWidth=1.3;d.beginPath();d.moveTo(-18.4,-2.2);
 d.quadraticCurveTo(0,1.6,20.2,-3.8);d.stroke();
 P(d,[-19,-3,-21.5,-8.5,-16.5,-7,-15,-2.5],"#6d421e"); /* stern castle */
 P(d,[17,-3.4,22.5,-7,21,-4.4,16,-1.8],"#6d421e"); /* prow */
 /* mast + lateen sail */
 d.strokeStyle="#4a2c10";d.lineWidth=2;d.beginPath();d.moveTo(1,0);d.lineTo(1,-24);d.stroke();
 d.beginPath();d.moveTo(-13,-6);d.lineTo(13,-25);d.lineWidth=1.8;d.stroke();
 var sg=d.createLinearGradient(-10,-22,12,-6);sg.addColorStop(0,"#fff6dc");sg.addColorStop(1,"#e3cf9e");
 d.beginPath();d.moveTo(-11.5,-7.5);d.quadraticCurveTo(0,-13,11.5,-23.5);
 d.quadraticCurveTo(6,-12,3,-4.5);d.quadraticCurveTo(-4,-3.4,-11.5,-7.5);
 d.closePath();d.fillStyle=sg;d.fill();
 d.strokeStyle=sailCol;d.lineWidth=2.2;d.beginPath();d.moveTo(-6,-9.6);
 d.quadraticCurveTo(1,-14.4,8,-20.6);d.stroke();
 /* pennant */
 var wv=Math.sin(ph*3)*1.6;
 P(d,[1,-24,10,-22.6+wv,1,-21.2],sailCol);
 d.restore();}
function armour(d,x,y,s,ph){
 d.save();d.translate(x,y);d.scale(s,s);
 d.fillStyle="rgba(210,190,150,0.35)";
 E(d,-20,6,7,3,"rgba(210,190,150,0.35)");E(d,-27,7,5,2.4,"rgba(210,190,150,0.28)");
 var g=d.createLinearGradient(0,-14,0,6);g.addColorStop(0,"#5d6b4a");g.addColorStop(1,"#33402a");
 P(d,[-17,2,-14,-5,8,-5.5,17,1,15,5,-14,5.5],g);
 E(d,-1,-9.5,8.5,4.6,"#4a5a3c");P(d,[4,-11,24,-13.5,24.5,-11.4,5,-8.6],"#2c3624");
 E(d,-1,-14.6,2.6,1.8,"#5d6b4a");
 d.fillStyle="#1d2418";d.beginPath();d.roundRect(-16,3.4,32,6.4,3.2);d.fill();
 d.fillStyle="#3d4a34";for(var i=0;i<6;i++)E(d,-12.5+i*5.1,6.6,2.1,2.1,"#3d4a34");
 d.strokeStyle="#c9a227";d.lineWidth=1.2;d.beginPath();d.moveTo(-14,-4.6);d.lineTo(9,-5.2);d.stroke();
 d.restore();}
function cargoShip(d,x,y,s,ph){
 d.save();d.translate(x,y);d.scale(s,s);d.translate(0,Math.sin(ph*1.3)*0.7);
 d.strokeStyle="rgba(255,255,255,0.5)";d.lineWidth=1.6;d.lineCap="round";
 d.beginPath();d.moveTo(-18,8);d.quadraticCurveTo(-28,10,-36,8);d.stroke();
 P(d,[-20,-1,19,-1,15,7.5,-15,7.5],"#274b63");
 P(d,[-20,-1,19,-1,18,1.6,-19,1.6],"#b03a2e");
 var cols=["#c96a2c","#2e7d6b","#2e5aa8","#b03a2e","#c9a227"];
 for(var i=0;i<5;i++){d.fillStyle=cols[i];d.fillRect(-16+i*6.4,-7.5-(i%2)*4.6,5.8,6.2);}
 d.fillStyle="#eef2f4";d.fillRect(12.5,-13,5.6,12);
 d.fillStyle="#274b63";d.fillRect(13.4,-11.6,3.8,2.2);d.fillRect(13.4,-8.4,3.8,2.2);
 d.restore();}
/* ---- v-passc-5: per-civilization hosts ---- */
function footman(d,x,y,s,ph,coat,hat,shieldCol){
 d.save();d.translate(x,y);d.scale(s,s);d.translate(0,Math.abs(Math.sin(ph))* -0.8);
 leg(d,-1.5,-6,10,Math.sin(ph)*0.7,2.6,"#3a2a16");
 leg(d,1.5,-6,10,Math.sin(ph+3.1)*0.7,2.6,"#2e2010");
 var g=d.createLinearGradient(0,-18,0,-5);g.addColorStop(0,coat[0]);g.addColorStop(1,coat[1]);
 P(d,[-4,-6,-4.6,-16,0,-18.4,4.4,-16,4,-6,1.4,-4.6,-1.6,-4.6],g);
 d.strokeStyle="#f6dc8a";d.lineWidth=1;d.beginPath();d.moveTo(-4.2,-9);d.lineTo(4.2,-9);d.stroke();
 /* spear */
 d.strokeStyle="#5a3d16";d.lineWidth=1.7;d.lineCap="round";d.beginPath();
 d.moveTo(5.4,-2);d.lineTo(7.6,-27);d.stroke();
 P(d,[7.6,-31,9.4,-26.4,6.2,-26.2],"#c8ccd2");
 d.strokeStyle=coat[1];d.lineWidth=2.6;d.beginPath();d.moveTo(3.6,-14.6);
 d.quadraticCurveTo(6,-12,6.2,-9.4);d.stroke();
 if(shieldCol){P(d,[-8.6,-16,-3.4,-16,-3.6,-6.4,-6,-3.6,-8.4,-6.4],shieldCol);
  d.strokeStyle="#f6dc8a";d.lineWidth=0.9;d.beginPath();d.moveTo(-6,-15.4);d.lineTo(-6,-5);d.stroke();}
 E(d,0.4,-20.6,3,3.3,"#c68642");
 if(hat==="bork"){P(d,[-2.8,-22.6,3.6,-22.6,2.8,-31.4,-1.8,-31.4],"#f3e9c8");
  d.strokeStyle="#c9a227";d.lineWidth=1.1;d.beginPath();d.moveTo(-2.4,-24.6);d.lineTo(3.2,-24.6);d.stroke();
  P(d,[2.8,-31.2,7.4,-29.4,3,-28.2],"#0e7a5f");}
 else if(hat==="helm"){E(d,0.4,-22.4,3.6,3.4,"#9aa0a8");
  P(d,[-3.2,-22.8,4,-22.8,3.6,-19.6,-2.8,-19.6],"#767c84");
  d.fillStyle="#20242a";d.fillRect(0.6,-21.8,3,1.1);
  P(d,[0,-26,4.6,-28.6,5.4,-25.6,1,-24.4],"#b03a2e");}
 else if(hat==="kabuto"){P(d,[-4.6,-21.4,5.4,-21.4,3.4,-25.4,-2.6,-25.4],"#3a3f4a");
  P(d,[-6.4,-25, -1,-23.4,-4.8,-20.4],"#c9a227");P(d,[7.2,-25,1.8,-23.4,5.6,-20.4],"#c9a227");
  E(d,0.4,-26.4,1.7,1.7,"#f6dc8a");}
 else if(hat==="fur"){E(d,0.4,-23.2,3.8,2.6,"#6d4a26");E(d,0.4,-24.8,2.8,1.9,"#8a6224");}
 else{E(d,0.4,-23.4,4,2.8,"#f3e9c8");E(d,0.4,-25,2.6,1.8,"#fff8e2");}
 d.restore();}
function infantryColumn(d,x,y,s,ph,coat,hat,shieldCol){
 footman(d,x-15*s,y+3*s,s*0.86,ph+2.1,coat,hat,shieldCol);
 footman(d,x-4*s,y-1*s,s*0.94,ph+0.9,coat,hat,shieldCol);
 footman(d,x+8*s,y+2*s,s,ph,coat,hat,shieldCol);}
function siegeTrain(d,x,y,s,ph){
 d.save();d.translate(x,y);d.scale(s,s);d.translate(0,Math.sin(ph*2)*0.4);
 /* oxen pair */
 [-30,-17].forEach(function(ox,i){
  E(d,ox,-3,8.4,5.2,i?"#7d6248":"#8a7050");E(d,ox+8.6,-6,3.6,3,"#6d543c");
  d.strokeStyle="#e8dcc0";d.lineWidth=1.8;d.lineCap="round";d.beginPath();
  d.moveTo(ox+7,-9);d.quadraticCurveTo(ox+4,-13,ox+1,-12);d.moveTo(ox+10,-9);
  d.quadraticCurveTo(ox+12,-13,ox+15,-12);d.stroke();
  leg(d,ox-5,1,9,Math.sin(ph+i*2)*0.5,2.8,"#5a4630");
  leg(d,ox+5,1,9,Math.sin(ph+3+i*2)*0.5,2.8,"#5a4630");});
 d.strokeStyle="#5a3d16";d.lineWidth=2.2;d.beginPath();d.moveTo(-9,-4);d.lineTo(2,-4);d.stroke();
 /* cart + bombard */
 P(d,[0,-6,30,-6,28,2,2,2],"#6d4a22");
 d.strokeStyle="#4a2c10";d.lineWidth=1.4;d.beginPath();d.moveTo(2,-2);d.lineTo(28,-2);d.stroke();
 [6,24].forEach(function(wx){E(d,wx,5,6.4,6.4,"#4a2c10");E(d,wx,5,4.6,4.6,"#8a6224");
  d.strokeStyle="#4a2c10";d.lineWidth=1.6;d.beginPath();
  d.moveTo(wx-4.4,5);d.lineTo(wx+4.4,5);d.moveTo(wx,0.6);d.lineTo(wx,9.4);d.stroke();
  E(d,wx,5,1.5,1.5,"#2b1c0e");});
 var g=d.createLinearGradient(0,-16,0,-4);g.addColorStop(0,"#7a6a3a");g.addColorStop(1,"#4a3d1c");
 d.save();d.translate(15,-9);d.rotate(-0.1);
 P(d,[-13,-4.6,14,-3.4,15,1.6,-12,3],g);
 E(d,15,-0.9,3.2,3,"#2b2410");E(d,15,-0.9,1.9,1.8,"#0e0a04");
 E(d,-13,-0.8,3.6,3.8,"#5d4e26");
 [-7,0,7].forEach(function(rx){d.strokeStyle="#c9a227";d.lineWidth=1.8;
  d.beginPath();d.moveTo(rx,-4.4);d.lineTo(rx,2.6);d.stroke();});
 d.restore();
 d.restore();}
function supplyWagon(d,x,y,s,ph,cover){
 d.save();d.translate(x,y);d.scale(s,s);d.translate(0,Math.sin(ph*2)*0.4);
 horse(d,-24,-3,s*0+0.78,ph,["#8a5a34","#6d421e","#4a2c12"],"#7d3c1a",null);
 d.strokeStyle="#5a3d16";d.lineWidth=2;d.beginPath();d.moveTo(-11,-5);d.lineTo(0,-4);d.stroke();
 P(d,[0,-5,32,-5,30,3,2,3],"#7d5526");
 var g=d.createLinearGradient(0,-19,0,-5);g.addColorStop(0,cover[0]);g.addColorStop(1,cover[1]);
 d.beginPath();d.moveTo(1,-5);d.quadraticCurveTo(3,-18,16,-18.6);
 d.quadraticCurveTo(29,-18,31,-5);d.closePath();d.fillStyle=g;d.fill();
 d.strokeStyle="rgba(90,61,22,0.75)";d.lineWidth=1.3;
 [8,16,24].forEach(function(rx){d.beginPath();d.moveTo(rx,-5);
  d.quadraticCurveTo(rx+1,-14,rx,-17.6);d.stroke();});
 [7,25].forEach(function(wx){E(d,wx,6,6,6,"#4a2c10");E(d,wx,6,4.2,4.2,"#a87c3c");
  d.strokeStyle="#4a2c10";d.lineWidth=1.5;d.beginPath();
  d.moveTo(wx-4,6);d.lineTo(wx+4,6);d.moveTo(wx,2);d.lineTo(wx,10);d.stroke();});
 P(d,[27,-12,34,-12,34,-5,27,-5],"#b98a44");P(d,[28,-17,33,-17,33,-12,28,-12],"#8a6224");
 d.restore();}
function carrack(d,x,y,s,ph,sailCol){
 d.save();d.translate(x,y);d.scale(s,s);d.translate(0,Math.sin(ph*1.3)*0.8);
 d.strokeStyle="rgba(255,255,255,0.55)";d.lineWidth=1.6;d.lineCap="round";
 for(var i=0;i<3;i++){d.beginPath();d.moveTo(-17-i*5,8+i*1.6);
  d.quadraticCurveTo(-25-i*6,10+i*1.6,-31-i*7,8+i*1.8);d.stroke();}
 var g=d.createLinearGradient(0,-8,0,10);g.addColorStop(0,"#8a5a2c");g.addColorStop(1,"#3d2410");
 d.beginPath();d.moveTo(-19,-7);d.lineTo(-15,6);d.quadraticCurveTo(0,10,13,6);
 d.lineTo(20,-3);d.quadraticCurveTo(8,0,-6,-1);d.quadraticCurveTo(-15,-2,-19,-7);
 d.closePath();d.fillStyle=g;d.fill();
 P(d,[-19,-7,-20,-15,-12,-15,-11,-4],"#6d421e"); /* sterncastle */
 P(d,[14,-3,21,-8,20,-2,15,1],"#6d421e");
 d.fillStyle="#f6dc8a";[-17,-14.4].forEach(function(wx){d.fillRect(wx,-12.6,1.9,2.6);});
 d.strokeStyle="#f6dc8a";d.lineWidth=1.2;d.beginPath();d.moveTo(-18,-5.4);
 d.quadraticCurveTo(0,-1,19,-4);d.stroke();
 /* masts + square sails */
 [[-13,-30],[2,-36],[15,-24]].forEach(function(m,mi){
  d.strokeStyle="#4a2c10";d.lineWidth=1.9;d.beginPath();
  d.moveTo(m[0],-4);d.lineTo(m[0],m[1]);d.stroke();
  var w=mi===1?11:8.4,top=m[1]+2,bot=m[1]+(mi===1?17:13);
  var sg=d.createLinearGradient(m[0]-w,top,m[0]+w,bot);
  sg.addColorStop(0,"#fff6dc");sg.addColorStop(1,"#dfc894");
  d.beginPath();d.moveTo(m[0]-w,top);d.quadraticCurveTo(m[0],top+2.6,m[0]+w,top);
  d.quadraticCurveTo(m[0]+w-1.4,(top+bot)/2,m[0]+w-2.6,bot);
  d.quadraticCurveTo(m[0],bot+2.4,m[0]-w+2.6,bot);
  d.quadraticCurveTo(m[0]-w+1.4,(top+bot)/2,m[0]-w,top);d.closePath();
  d.fillStyle=sg;d.fill();d.strokeStyle="rgba(122,90,40,0.6)";d.lineWidth=0.9;d.stroke();
  if(mi===1){d.strokeStyle=sailCol;d.lineWidth=2.4;d.beginPath();
   d.moveTo(m[0],top+2);d.lineTo(m[0],bot-1);
   d.moveTo(m[0]-w+3,(top+bot)/2);d.lineTo(m[0]+w-3,(top+bot)/2);d.stroke();}
  var wv=Math.sin(ph*3+mi)*1.4;
  P(d,[m[0],m[1],m[0]+8,m[1]+1.4+wv,m[0],m[1]+3],sailCol);});
 d.restore();}
function dhow(d,x,y,s,ph,sailCol){
 d.save();d.translate(x,y);d.scale(s,s);d.translate(0,Math.sin(ph*1.4)*0.8);
 d.strokeStyle="rgba(255,255,255,0.55)";d.lineWidth=1.6;d.lineCap="round";
 for(var i=0;i<3;i++){d.beginPath();d.moveTo(-16-i*5,7.6+i*1.6);
  d.quadraticCurveTo(-24-i*6,9.6+i*1.6,-30-i*7,7.6+i*1.8);d.stroke();}
 var g=d.createLinearGradient(0,-5,0,9);g.addColorStop(0,"#9a6a34");g.addColorStop(1,"#54320f");
 d.beginPath();d.moveTo(-18,-4);d.quadraticCurveTo(-19,4,-11,7);
 d.quadraticCurveTo(4,9.6,15,5);d.quadraticCurveTo(21,1,22,-7);
 d.quadraticCurveTo(15,-2,4,-1.4);d.quadraticCurveTo(-11,-0.8,-18,-4);
 d.closePath();d.fillStyle=g;d.fill();
 d.strokeStyle="#f6dc8a";d.lineWidth=1.2;d.beginPath();d.moveTo(-17.4,-3);
 d.quadraticCurveTo(0,0.6,21,-6);d.stroke();
 /* cargo jars + bales */
 E(d,-9,-4.4,3,3.6,"#b06a34");E(d,-3.4,-4.8,2.7,3.2,"#8a4e22");
 P(d,[3,-7.6,10,-7.6,10,-2.4,3,-2.4],"#c9b078");
 d.strokeStyle="#4a2c10";d.lineWidth=2;d.beginPath();d.moveTo(0,0);d.lineTo(-2,-25);d.stroke();
 d.beginPath();d.moveTo(-16,-5);d.lineTo(14,-27);d.lineWidth=1.8;d.stroke();
 var sg=d.createLinearGradient(-14,-24,13,-6);sg.addColorStop(0,"#fff8e6");sg.addColorStop(1,"#e8d5a4");
 d.beginPath();d.moveTo(-14.6,-6.4);d.quadraticCurveTo(-1,-12,12.6,-25.6);
 d.quadraticCurveTo(7,-13,4.4,-4.6);d.quadraticCurveTo(-5,-3.2,-14.6,-6.4);
 d.closePath();d.fillStyle=sg;d.fill();
 d.strokeStyle=sailCol;d.lineWidth=2.1;d.beginPath();d.moveTo(-8,-8.6);
 d.quadraticCurveTo(0,-13.6,8,-21.4);d.stroke();
 var wv=Math.sin(ph*3)*1.5;
 P(d,[-2,-25,6.4,-23.6+wv,-2,-22.2],sailCol);
 d.restore();}
function civOf(from,to){
 var p=(from&&isFinite(from[0]))?from:(to||[30,40]),lon=p[0],lat=p[1];
 if(lon>95)return "east";
 if(lon>=66&&lon<=95&&lat<36)return "india";
 if(lon>=44&&lon<66&&lat>=42)return "steppe";
 if(lon>=44&&lon<66)return "persia";
 if(lon>=28&&lon<44&&lat<36)return "mamluk";
 if(lon>=24&&lon<44&&lat>=36)return "ottoman";
 if(lat<24&&lon<36)return "africa";
 if(lon<24)return "europe";
 return "ottoman";}
var CIV={
 ottoman:{coat:["#1d8a6a","#06302a"],hat:"bork",rider:["#14685a","#06302a","turban"],blanket:"#0e7a5f",shield:"#0e7a5f",banner:"#0e7a5f"},
 europe:{coat:["#b8bcc4","#6d7278"],hat:"helm",rider:["#c8ccd2","#7a808a","helm"],blanket:"#8a2a3a",shield:"#2471a3",banner:"#8a2a3a"},
 mamluk:{coat:["#e8c33a","#9a7a14"],hat:"turban",rider:["#e8c33a","#8a6d14","turban"],blanket:"#7c2d12",shield:"#e8c33a",banner:"#e8c33a"},
 persia:{coat:["#c0392b","#6e1f16"],hat:"turban",rider:["#c0392b","#6e1f16","turban"],blanket:"#117a4a",shield:"#117a4a",banner:"#117a4a"},
 steppe:{coat:["#8a6224","#54320f"],hat:"fur",rider:["#7d5526","#4a2c10","fur"],blanket:"#5e3a1a",shield:null,banner:"#5e3a1a"},
 india:{coat:["#e67e22","#9a4e0e"],hat:"turban",rider:["#e67e22","#8a4408","turban"],blanket:"#6c3483",shield:"#e67e22",banner:"#e67e22"},
 east:{coat:["#3a4a6e","#1d2740"],hat:"kabuto",rider:["#3a4a6e","#1d2740","kabuto"],blanket:"#b03a2e",shield:null,banner:"#b03a2e"},
 africa:{coat:["#c96a2c","#7d3c1a"],hat:"turban",rider:["#c96a2c","#6e3410","turban"],blanket:"#0e7a5f",shield:"#c96a2c",banner:"#c96a2c"}};
window.__SV_SPRITE__=function(d,kind,empire,x,y,scale,dir,t,from,to){
 var ph=t*7+(x*0.013);
 d.save();d.translate(x,y);d.scale(dir,1);
 shadow(d,0,13*scale,20*scale);
 var civ=CIV[civOf(from,to)]||CIV.ottoman;
 if(kind==="caravan"){
  var desert=from&&from[1]<36&&from[0]>-18&&from[0]<66;
  if(desert||!empire&&false){
   camel(d,-19*scale,2*scale,scale*0.82,ph+2.2,["#d9ae6a","#a87c3c"],"#7d3c5e");
   camel(d,2*scale,-1*scale,scale,ph,["#e6c07c","#b98a44"],"#0e7a5f");
  }else{
   supplyWagon(d,-16*scale,1*scale,scale*0.86,ph+1.8,["#e8dcc0","#b8a678"]);
   horse(d,20*scale,-2*scale,scale*0.9,ph,["#a06a3a","#7d4e22","#54320f"],civ.blanket,civ.rider);
  }
 }else if(kind==="war"&&empire){
  /* the whole host: siege train + wagons behind, infantry column,
     civ cavalry at the head under a waving standard */
  siegeTrain(d,-34*scale,4*scale,scale*0.72,ph+2.6);
  infantryColumn(d,-8*scale,3*scale,scale*0.8,ph+1.2,civ.coat,civ.hat,civ.shield);
  horse(d,16*scale,-2*scale,scale,ph,["#a06a3a","#7d4e22","#54320f"],civ.blanket,civ.rider);
  d.save();d.translate(16*scale,-2*scale);d.scale(scale,scale);
  d.strokeStyle="#4a2c10";d.lineWidth=1.8;d.lineCap="round";d.beginPath();
  d.moveTo(-3,-12);d.lineTo(-5,-40);d.stroke();
  E(d,-5,-41,1.7,1.7,"#f6dc8a");
  for(var sl=0;sl<5;sl++){var sx=-5+sl*2.9,sw=Math.sin(ph*1.7+sl*0.9)*1.9*(sl/4+0.25);
   d.fillStyle=sl%2?civ.banner:civ.coat[1];
   d.beginPath();d.moveTo(sx,-40+sw*0.4);d.lineTo(sx+3,-40+Math.sin(ph*1.7+(sl+1)*0.9)*1.9*((sl+1)/4+0.25)*0.4);
   d.lineTo(sx+3,-33.4+Math.sin(ph*1.7+(sl+1)*0.9)*1.9*((sl+1)/4+0.25));
   d.lineTo(sx,-33.4+sw);d.closePath();d.fill();}
  E(d,0.4,-36.6+Math.sin(ph*1.7+1.8)*1.1,2.3,2.3,"#f6dc8a");
  d.restore();
 }else if(kind==="war"){
  armour(d,-6*scale,0,scale*0.9,ph);
 }else if(empire){
  var lon=from?from[0]:30,lat=from?from[1]:38;
  if(lon<2||lat>43)carrack(d,0,2*scale,scale,ph,civ.banner);
  else if(lon>42||lat<27)dhow(d,0,2*scale,scale,ph,civ.banner);
  else galley(d,0,2*scale,scale,ph,civ.banner);
 }else{
  cargoShip(d,0,1*scale,scale,ph);
 }
 d.restore();};

/* ---------- heraldic banners: one distinct banner per realm ---------- */
var BANNERS={
 ottoman:["#0e7a5f","crescent","#f6dc8a"], mamluks:["#e8c33a","cup","#7c2d12"],
 timurids:["#1a5276","tamga","#f6dc8a"], babur:["#274b63","tamga","#e8d9ae"],
 aqqoyunlu:["#148f77","sheep","#ffffff"], qaraqoyunlu:["#26262e","sheep","#17171d"],
 safavid:["#117a4a","lionsun","#f6dc8a"], lodi:["#1d6f4e","crescent","#e8d9ae"],
 byzantium:["#6c3483","eagle2","#f6dc8a"], habsburg:["#f3e9c8","eagle2","#26262e"],
 albania:["#b03a2e","eagle2","#1d1d24"], poland:["#c0392b","eagle1","#ffffff"],
 venice:["#8a2a3a","lion","#f6dc8a"], france:["#2471a3","fleur","#f6dc8a"],
 england:["#a93226","lions3","#f6dc8a"], hungary:["#f3e9c8","stripes","#b03a2e"],
 wallachia:["#e8c33a","aurochs","#5a3418"], castile:["#8a2a3a","castle","#f6dc8a"],
 portugal:["#f3e9c8","quinas","#2471a3"], papal:["#f6dc8a","keys","#8a6d14"],
 rhodes:["#b03a2e","cross","#ffffff"], moscow:["#a93226","rider","#f3e9c8"],
 georgia:["#f3e9c8","crosses","#b03a2e"]
};
function emblemSVG(kind,col){
 switch(kind){
 case "crescent":return '<path d="M30 14a13 13 0 1 0 8 22A15 15 0 1 1 30 14Z" fill="'+col+'"/><path d="M42 22l1.8 4.4 4.7.4-3.6 3.1 1.1 4.6-4-2.5-4 2.5 1.1-4.6-3.6-3.1 4.7-.4Z" fill="'+col+'"/>';
 case "sheep":return '<g fill="'+col+'" stroke="rgba(40,26,4,.55)" stroke-width="1.4"><ellipse cx="30" cy="34" rx="14" ry="9"/><circle cx="21" cy="29" r="6"/><circle cx="30" cy="26" r="7"/><circle cx="39" cy="29" r="6"/><path d="M42 30q8-6 9 1 0 6-6 6l-4-2Z"/><path d="M46 25q5-6 8-2-3 1-4 5" fill="none" stroke="'+col+'" stroke-width="3"/></g><g stroke="rgba(40,26,4,.7)" stroke-width="2.6" stroke-linecap="round"><path d="M23 41v7M37 41v7"/></g><circle cx="47" cy="31" r="1.6" fill="#241407"/>';
 case "tamga":return '<g fill="'+col+'"><circle cx="30" cy="22" r="6"/><circle cx="21" cy="37" r="6"/><circle cx="39" cy="37" r="6"/></g>';
 case "cup":return '<path d="M20 20h20l-3 12a7 7 0 0 1-14 0Z" fill="'+col+'"/><path d="M30 39v6M22 47h16" stroke="'+col+'" stroke-width="3.4" stroke-linecap="round"/>';
 case "lionsun":return '<circle cx="30" cy="20" r="7" fill="'+col+'"/><g stroke="'+col+'" stroke-width="2"><path d="M30 8v4M19 12l3 3M41 12l-3 3"/></g><path d="M16 44q4-12 14-12 11 0 14 8l3-6 3 8-6 3H20Z" fill="'+col+'"/>';
 case "eagle2":return '<g fill="'+col+'"><path d="M30 26l-15-11 3 13-6-3 8 12h20l8-12-6 3 3-13Z"/><circle cx="23" cy="17" r="4"/><circle cx="37" cy="17" r="4"/><path d="M25 37h10l-2 9h-6Z"/></g>';
 case "eagle1":return '<g fill="'+col+'"><path d="M30 24L14 12l4 14-7-3 10 13h18l10-13-7 3 4-14Z"/><circle cx="30" cy="16" r="4.4"/><path d="M25 36h10l-2 10h-6Z"/></g>';
 case "lion":return '<g fill="'+col+'"><path d="M14 42q2-13 13-15l-4-9 12 5 8-8 1 12q7 3 5 9l-8 2q1 5-3 8H20q-6-1-6-4Z"/><circle cx="41" cy="20" r="5"/></g>';
 case "fleur":return '<g fill="'+col+'"><path d="M30 10q6 9 0 17-6-8 0-17Z"/><path d="M17 22q10 1 11 11-10 0-11-11ZM43 22q-10 1-11 11 10 0 11-11Z"/><rect x="22" y="34" width="16" height="4.4" rx="2"/><path d="M26 40h8l-4 9Z"/></g>';
 case "lions3":return '<g fill="'+col+'"><path d="M14 18q8-6 16-2l10-4-2 8H18Z"/><path d="M14 31q8-6 16-2l10-4-2 8H18Z"/><path d="M14 44q8-6 16-2l10-4-2 8H18Z"/></g>';
 case "stripes":return '<g fill="'+col+'"><rect x="10" y="14" width="40" height="8"/><rect x="10" y="30" width="40" height="8"/><rect x="10" y="46" width="40" height="6"/></g>';
 case "aurochs":return '<g fill="'+col+'"><path d="M18 16q-8-4-9 4 6 1 9 5M42 16q8-4 9 4-6 1-9 5"/><path d="M20 20h20l-3 18q-7 8-14 0Z"/></g><circle cx="25" cy="31" r="2" fill="#f3e9c8"/><circle cx="35" cy="31" r="2" fill="#f3e9c8"/>';
 case "castle":return '<g fill="'+col+'"><path d="M18 50V24h6v-7h7v7h8v-7h7v7h6v26Z"/></g><path d="M27 50V38a3 3 0 0 1 6 0v12Z" fill="rgba(40,26,4,.65)"/>';
 case "quinas":return '<g fill="'+col+'"><circle cx="30" cy="18" r="5"/><circle cx="19" cy="30" r="5"/><circle cx="41" cy="30" r="5"/><circle cx="30" cy="42" r="5"/><circle cx="30" cy="30" r="5"/></g>';
 case "keys":return '<g stroke="'+col+'" stroke-width="4" fill="none" stroke-linecap="round"><path d="M20 14l18 26M40 14L22 40"/></g><g fill="'+col+'"><circle cx="18" cy="13" r="5"/><circle cx="42" cy="13" r="5"/><rect x="35" y="38" width="8" height="4"/><rect x="17" y="38" width="8" height="4"/></g>';
 case "cross":return '<path d="M26 12h8v12h12v8H34v20h-8V32H14v-8h12Z" fill="'+col+'"/>';
 case "crosses":return '<path d="M27 10h6v14h14v6H33v22h-6V30H13v-6h14Z" fill="'+col+'"/><g fill="'+col+'"><rect x="14" y="13" width="6" height="6"/><rect x="40" y="13" width="6" height="6"/><rect x="14" y="41" width="6" height="6"/><rect x="40" y="41" width="6" height="6"/></g>';
 case "rider":return '<g fill="'+col+'"><ellipse cx="30" cy="38" rx="13" ry="6"/><path d="M40 34l7-8 4 3-6 8ZM24 30l3-12 6 2-2 11Z"/><circle cx="30" cy="14" r="4"/></g><path d="M36 18l13 14" stroke="'+col+'" stroke-width="3" stroke-linecap="round"/>';
 default:return '<circle cx="30" cy="30" r="11" fill="'+col+'"/>';
 }}
window.__SV_BANNER_SVG__=function(id,fallbackColor){
 var b=BANNERS[id]||[fallbackColor||"#14685a","crescent","#f6dc8a"];
 return '<svg viewBox="0 0 60 60" width="100%" height="100%" aria-hidden="true" style="display:block">'
  +'<path d="M6 4h48v34q0 12-24 18Q6 50 6 38Z" fill="'+b[0]+'" stroke="#c9a227" stroke-width="2.4"/>'
  +emblemSVG(b[1],b[2])+'</svg>';};
/* canvas banner (map pins + army markers): waving cloth on a pole */
var _bannerCache={};
window.__SV_BANNER__=function(d,id,color,x,y,size,wave){
 var key=id+"|"+color,img=_bannerCache[key];
 if(!img){img=new Image();
  img.onload=function(){setTimeout(function(){if(window.__SV_MAP_WAKE__)window.__SV_MAP_WAKE__();},260);};
  img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(window.__SV_BANNER_SVG__(id,color));
  _bannerCache[key]=img;}
 d.save();d.translate(x,y);
 d.strokeStyle="#3a2a10";d.lineWidth=Math.max(1.6,size*0.07);d.lineCap="round";
 d.beginPath();d.moveTo(0,size*0.62);d.lineTo(0,-size*0.72);d.stroke();
 E(d,0,-size*0.76,size*0.09,size*0.09,"#f6dc8a");
 var skew=Math.sin(wave||0)*0.06;
 d.transform(1,skew,0,1,0,0);
 if(img.complete&&img.naturalWidth){
  var slices=6,swd=size/slices,iw=img.naturalWidth/slices;
  for(var si=0;si<slices;si++){
   var off=Math.sin((wave||0)+si*0.85)*size*0.045*(si/slices+0.2);
   d.drawImage(img,si*iw,0,iw+1,img.naturalHeight,1+si*swd,-size*0.72+off,swd+0.6,size);
  }
  d.fillStyle="rgba(255,246,220,0.13)";
  d.fillRect(1+size*0.32,-size*0.72,size*0.14,size*0.92);
 }
 else{d.beginPath();d.moveTo(2,-size*0.72);d.lineTo(size*0.96,-size*0.72);
  d.lineTo(size*0.96,-size*0.08);d.quadraticCurveTo(size*0.96,size*0.16,size*0.5,size*0.3);
  d.quadraticCurveTo(2,size*0.16,2,-size*0.08);d.closePath();
  d.fillStyle=color||"#14685a";d.fill();d.strokeStyle="#c9a227";d.lineWidth=1.8;d.stroke();
  E(d,size*0.5,-size*0.3,size*0.17,size*0.17,"#f6dc8a");}
 d.restore();};
})();
