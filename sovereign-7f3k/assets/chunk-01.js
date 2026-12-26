
/* SOVEREIGN v-passc-3 culture law: every court keeps its own names.
   Ottoman: Divan/Grand Vizier/akce. Habsburg: Imperial Council/Chancellor/florin.
   Byzantium: Imperial Court/Megas Logothetes/hyperpyra. Papal: Curia/Cardinal
   Secretary/ducat. Safavid: Divan/Vazir-e Azam/toman. And so on, per ruler. */
(function(){
var T={
 ottoman:{court:"Divan",courtTitle:"The Divan",advisor:"Grand Vizier",address:"My Sultan",currency:"akçe",rail:"Divan",council:"Divan of Rulers"},
 habsburg:{court:"Imperial Council",courtTitle:"Imperial Council",advisor:"Chancellor",address:"Your Imperial Majesty",currency:"florin",rail:"Council",council:"Council of Sovereigns"},
 france:{court:"Royal Council",courtTitle:"Royal Council",advisor:"Chancellor",address:"Your Majesty",currency:"livre",rail:"Council",council:"Council of Sovereigns"},
 england:{court:"Privy Council",courtTitle:"Privy Council",advisor:"Lord Chancellor",address:"Your Majesty",currency:"pounds sterling",rail:"Council",council:"Council of Sovereigns"},
 byzantium:{court:"Imperial Court",courtTitle:"Imperial Court",advisor:"Megas Logothetes",address:"Your Imperial Majesty",currency:"hyperpyra",rail:"Court",council:"Council of Sovereigns"},
 papal:{court:"Curia",courtTitle:"The Curia",advisor:"Cardinal Secretary",address:"Your Holiness",currency:"ducat",rail:"Curia",council:"Council of Sovereigns"},
 safavid:{court:"Divan",courtTitle:"The Divan",advisor:"Grand Vizier (Vazir-e Azam)",address:"My Shah",currency:"toman",rail:"Divan",council:"Divan of Rulers"},
 mamluks:{court:"Diwan",courtTitle:"The Diwan",advisor:"Dawadar",address:"My Sultan",currency:"dinar",rail:"Diwan",council:"Diwan of Rulers"},
 timurids:{court:"Diwan",courtTitle:"The Diwan",advisor:"Wazir",address:"My Sultan",currency:"tanka",rail:"Diwan",council:"Diwan of Rulers"},
 babur:{court:"Diwan",courtTitle:"The Diwan",advisor:"Wazir",address:"My Padishah",currency:"tanka",rail:"Diwan",council:"Diwan of Rulers"},
 lodi:{court:"Diwan",courtTitle:"The Diwan",advisor:"Wazir",address:"My Sultan",currency:"tanka",rail:"Diwan",council:"Diwan of Rulers"},
 aqqoyunlu:{court:"Divan",courtTitle:"The Divan",advisor:"Wazir",address:"My Sultan",currency:"akçe",rail:"Divan",council:"Divan of Rulers"},
 qaraqoyunlu:{court:"Divan",courtTitle:"The Divan",advisor:"Wazir",address:"My Sultan",currency:"akçe",rail:"Divan",council:"Divan of Rulers"},
 hungary:{court:"Royal Council",courtTitle:"Royal Council",advisor:"Palatine",address:"Your Majesty",currency:"forint",rail:"Council",council:"Council of Sovereigns"},
 poland:{court:"Royal Council",courtTitle:"Royal Council",advisor:"Grand Chancellor",address:"Your Majesty",currency:"złoty",rail:"Council",council:"Council of Sovereigns"},
 moscow:{court:"Boyar Duma",courtTitle:"Boyar Duma",advisor:"Chief Dyak",address:"Your Highness",currency:"ruble",rail:"Duma",council:"Council of Sovereigns"},
 wallachia:{court:"Voivode's Council",courtTitle:"Voivode's Council",advisor:"Logothete",address:"Your Highness",currency:"ducat",rail:"Council",council:"Council of Sovereigns"},
 albania:{court:"League Council",courtTitle:"League Council",advisor:"Chancellor",address:"My Lord",currency:"ducat",rail:"Council",council:"Council of Sovereigns"},
 venice:{court:"Senate",courtTitle:"The Senate",advisor:"Grand Chancellor",address:"Your Serenity",currency:"ducat",rail:"Senate",council:"Council of Sovereigns"},
 castile:{court:"Royal Council",courtTitle:"Royal Council",advisor:"Chancellor",address:"Your Majesty",currency:"maravedí",rail:"Council",council:"Council of Sovereigns"},
 portugal:{court:"Royal Council",courtTitle:"Royal Council",advisor:"Chancellor",address:"Your Majesty",currency:"cruzado",rail:"Council",council:"Council of Sovereigns"},
 rhodes:{court:"Chapter Council",courtTitle:"Chapter Council",advisor:"Grand Commander",address:"My Lord Grand Master",currency:"ducat",rail:"Council",council:"Council of Sovereigns"},
 mali:{court:"Mansa's Court",courtTitle:"The Mansa's Court",advisor:"Kankoro-Sigui",address:"My Mansa",currency:"gold dust (mithqal)",rail:"Court",council:"Council of Sovereigns"},
 songhai:{court:"Askia's Court",courtTitle:"The Askia's Court",advisor:"Hi-Koy, chief minister",address:"My Askia",currency:"gold dust",rail:"Court",council:"Council of Sovereigns"},
 ethiopia:{court:"Imperial Court",courtTitle:"The Imperial Court",advisor:"Tsehafi Te'ezaz",address:"Your Imperial Majesty",currency:"salt bars (amole)",rail:"Court",council:"Council of Sovereigns"},
 kongo:{court:"Mani Kongo's Court",courtTitle:"The Mani Kongo's Court",advisor:"Mani Vunda, chief counsellor",address:"My Mani Kongo",currency:"nzimbu shells",rail:"Court",council:"Council of Sovereigns"}
};
var DEF={court:"Royal Council",courtTitle:"Royal Council",advisor:"Chancellor",address:"Your Majesty",currency:"ducat",rail:"Council",council:"Council of Sovereigns"};
window.__SV_T=function(id){return T[id]||DEF};
var cacheRaw=null,cacheId=null;
window.__SV_CUR=function(){
 try{
  var b=window.__SOVEREIGN_BRIDGE__,g=b&&b.get&&b.get();
  if(g&&g.countryId)return window.__SV_T(g.countryId);
  var raw=localStorage.getItem("sovereign-homescreen-saves-v1")||"{}";
  if(raw!==cacheRaw){cacheRaw=raw;cacheId=null;
   var saves=JSON.parse(raw),best=null;
   Object.keys(saves).forEach(function(k){if(!best||String(saves[k].updatedAt)>String(best.updatedAt))best=saves[k]});
   if(best&&best.state)cacheId=JSON.parse(best.state).countryId||null;}
  if(cacheId)return window.__SV_T(cacheId);
 }catch(e){}
 return T.ottoman;
};
var suppressUntil=0;
document.addEventListener("pointerdown",function(e){
 var btn=e.target&&e.target.closest?e.target.closest("button"):null;
 if(!btn)return;
 var label=btn.getAttribute("aria-label")||"",txt=(btn.textContent||"").trim();
 if(label==="Close panel"||txt==="✕ Map"||txt==="Later"||txt==="End"){
  suppressUntil=Date.now()+800;
  try{btn.click()}catch(err){}
 }
},true);
document.addEventListener("click",function(e){
 if(Date.now()<suppressUntil&&e.isTrusted){suppressUntil=0;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();}
},true);
document.addEventListener("click",function(){
 setTimeout(function(){if(window.__SV_MAP_WAKE__)window.__SV_MAP_WAKE__()},90);
 setTimeout(function(){if(window.__SV_MAP_WAKE__)window.__SV_MAP_WAKE__()},450);
},true);
})();
