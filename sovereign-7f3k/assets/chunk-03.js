
// SOVEREIGN Home Screen Edition — standalone shim.
// The game was built for a server-backed Space; here its save actions are
// answered on-device from localStorage, so the single file plays anywhere
// (GitHub Pages, home screen, offline after first load) with no account.
(function(){
  var KEY="sovereign-homescreen-saves-v1";
  var _cache=null;
  function load(){  try{ _cache=JSON.parse(localStorage.getItem(KEY)||"{}"); }catch(e){ throw new Error("Cannot read campaign storage"); } return _cache; }
  function store(v){ _cache=v; localStorage.setItem(KEY, JSON.stringify(v)); }
  function handle(action,args){
    var saves=load();
    if(action==="getSaves"){
      return {saves:Object.keys(saves).map(function(k){return {slot:Number(k),state:saves[k].state,updatedAt:saves[k].updatedAt};})};
    }
    if(action==="saveGame"){
      var now=new Date().toISOString();
      var prior=saves[String(args.slot)],backupKey="sovereign-before-v21-"+args.slot;
      if(prior&&typeof prior.state==="string"&&prior.state.startsWith("{")&&!prior.state.includes('"realm21"')&&!localStorage.getItem(backupKey)){
        try{localStorage.setItem(backupKey,prior.state)}catch(e){throw Error("Back up your save and free storage before upgrading.")}
      }
      saves[String(args.slot)]={state:args.state,updatedAt:now}; store(saves);
      return {ok:true,updatedAt:now};
    }
    if(action==="deleteSave"){ delete saves[String(args.slot)]; store(saves); return {ok:true}; }
    throw new Error("Unknown action "+action);
  }
  var realFetch=window.fetch ? window.fetch.bind(window) : null;
  window.fetch=function(input,init){
    var url=typeof input==="string"?input:(input&&input.url)||"";
    if(/\/actions(\?|#|$)/.test(url) || url==="./actions"){
      var body=(init&&init.body)||"{}";
      return Promise.resolve().then(function(){
        var req=JSON.parse(body);
        var data=handle(req.action, req.args||{});
        return new Response(JSON.stringify({data:data}),{status:200,headers:{"content-type":"application/json"}});
      });
    }
    return realFetch(input,init);
  };
})();

