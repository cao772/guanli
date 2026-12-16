// Local model shared by the Android host, offline preview and unit tests.
(() => {
  const groups={social:'社交通讯',work:'效率办公',ai:'AI 与开发',media:'影音娱乐',life:'生活购物',travel:'出行导航',photo:'影像创作',tools:'实用工具',read:'阅读学习',game:'游戏',other:'未分类'};
  const norm=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/\s/g,'');
  const key=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-');
  function create(raw={},rules=window.IsleRules) {
    const s=Object.assign({pins:null,names:{},moves:{},theme:'day',motion:true,view:'grid',log:[],track:true},raw);
    let apps=[],index=new Map();
    const categories=()=>Object.assign({},groups,s.names);
    const cat=a=>s.moves[a.id]||a.auto;
    const group=k=>apps.filter(a=>cat(a)===k);
    const active=()=>Object.keys(categories()).filter(k=>k.startsWith('c_')||group(k).length);
    const get=id=>index.get(id);
    const pins=()=>(s.pins||[]).map(get).filter(Boolean);
    function prune(now=new Date()){
      const from=new Date(now);from.setHours(0,0,0,0);from.setDate(from.getDate()-6);
      s.log=s.log.filter(h=>get(h.id)&&h.t>=+from&&h.t<=+now).slice(-3000);
    }
    function sync(list) {
      apps=list.map(a=>({...a,auto:a.cat||rules.classify(a),search:norm([a.name,a.keywords,a.pkg,rules.aliases(a)].join(' '))}));
      index=new Map(apps.map(a=>[a.id,a]));
      if(!apps.length)return;
      for(const id of Object.keys(s.moves))if(!get(id)||!categories()[s.moves[id]])delete s.moves[id];
      if(s.pins===null){
        const preferred=['微信','支付宝','高德地图','网易云音乐','ChatGPT','小红书','相机','电话','浏览器','短信','相册','设置'];
        s.pins=Array.from(new Set(preferred.map(name=>apps.find(a=>a.name===name)).concat(apps).filter(Boolean).map(a=>a.id))).slice(0,5);
      }
      s.pins=pins().map(a=>a.id);prune();
    }
    function search(q='',k='all'){
      const t=norm(q),names=categories();
      return apps.filter(a=>(k==='all'||cat(a)===k)&&(!t||a.search.includes(t)||norm(names[cat(a)]).includes(t)));
    }
    function rename(k,name){
      name=name.trim();
      if(!name||name.length>12)throw new Error('名称需要 1 至 12 个字符');
      const names=categories();
      if(Object.keys(names).some(x=>x!==k&&norm(names[x])===norm(name)))throw new Error('已有同名分类');
      const id=k||'c_'+Date.now().toString(36);
      s.names[id]=name;return id;
    }
    function move(id,k){
      if(!get(id))return;
      if(!k||k===get(id).auto)delete s.moves[id];
      else if(categories()[k])s.moves[id]=k;
    }
    function assign(k,ids){
      const set=new Set(ids);
      group(k).forEach(a=>{
        if(!set.has(a.id))move(a.id,a.auto===k?'other':null);
      });
      ids.forEach(id=>move(id,k));
    }
    function remove(k){
      if(!k.startsWith('c_'))return;
      delete s.names[k];
      Object.keys(s.moves).forEach(id=>{if(s.moves[id]===k)delete s.moves[id]});
    }
    function record(id,now=new Date()){
      if(s.track&&get(id)){s.log.push({id,t:+now});prune(now)}
    }
    const recent=()=>Array.from(new Set(s.log.slice().reverse().map(e=>e.id))).map(get).filter(Boolean);
    function stats(now=new Date()){
      const days=Array.from({length:7},(_,i)=>{const d=new Date(now);d.setDate(d.getDate()-6+i);return d});
      const counts=new Map(),daily=new Map(),today=new Set();
      s.log.forEach(h=>{
        if(!get(h.id))return;
        const d=key(new Date(h.t));
        daily.set(d,(daily.get(d)||0)+1);counts.set(h.id,(counts.get(h.id)||0)+1);
        if(d===key(now))today.add(h.id);
      });
      return {days,totals:days.map(d=>daily.get(key(d))||0),used:today.size,rank:[...counts].sort((a,b)=>b[1]-a[1]).slice(0,5)};
    }
    return {s,sync,get,pins,cat,group,active,categories,search,rename,move,assign,remove,record,recent,prune,stats};
  }
  window.IsleModel={create,key};
})();

