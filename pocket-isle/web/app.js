(() => {
'use strict';
const $=id=>document.getElementById(id), native=window.IsleNative;
const root=$('screen'), sheet=$('sheet'), shade=$('shade'), dock=$('dock');
const paths={
 home:'M3 10 12 3l9 7v9q0 2-2 2h-5v-7h-4v7H5q-2 0-2-2Z',
 grid:'M3 5q0-2 2-2h3q2 0 2 2v3q0 2-2 2H5q-2 0-2-2Z M14 5q0-2 2-2h3q2 0 2 2v3q0 2-2 2h-3q-2 0-2-2Z M3 16q0-2 2-2h3q2 0 2 2v3q0 2-2 2H5q-2 0-2-2Z M14 16q0-2 2-2h3q2 0 2 2v3q0 2-2 2h-3q-2 0-2-2Z',
 stats:'M4 21V11a2 2 0 0 1 4 0v10ZM10 21V5a2 2 0 0 1 4 0v16ZM16 21v-7a2 2 0 0 1 4 0v7Z',
 settings:'M10 2h4l.7 2.3 2.2.9 2.1-1.1L22 8l-1.6 1.9v4.2L22 16l-3 3.9-2.1-1.1-2.2.9L14 22h-4l-.7-2.3-2.2-.9L5 20l-3-4 1.6-2V10L2 8l3-4 2.1 1.2 2.2-.9Z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
 moon:'M20.8 14.5A9.25 9.25 0 0 1 9.5 3.2 9.25 9.25 0 1 0 20.8 14.5ZM17 3v5m-2.5-2.5h5',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0M16 16l5 5',
 plus:'M12 5v14M5 12h14',close:'M6 6l12 12M18 6 6 18',check:'M4 12l5 5L20 6',
 edit:'M14 5 19 10M4 20l5.2-1.4L20 7.8a2.2 2.2 0 0 0 0-3.1l-.8-.8a2.2 2.2 0 0 0-3.1 0L5.2 14.8Z',
 star:'M12 2.5 15 9l7 .9-5 4.9 1.2 6.7L12 18l-6.2 3.5L7 14.8l-5-5L9 9Z',
 folder:'M2 7V6q0-2 2-2h5l2 2h9q2 0 2 2v10q0 2-2 2H4q-2 0-2-2ZM2 10h20',
 social:'M5 17C-1 12 3 4 11 4c7 0 11 4 10 9s-7 8-13 6l-5 2ZM7.5 12h.1m4.3 0h.1m4.3 0h.1',
 work:'M3 8q0-2 2-2h14q2 0 2 2v10q0 2-2 2H5q-2 0-2-2ZM8 6V4q0-1 1-1h6q1 0 1 1v2M3 11q8 5 18 0M12 13v2',
 ai:'M10 3q1.7 8 9 9-7.3 1-9 9-1-8-8-9 7-1 8-9ZM18 2v6m-3-3h6m-2 11v5m-2.5-2.5h5',
 media:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM10 8l6 4-6 4Z',
 life:'M5 7h14l2 14H3ZM9 9V6a3 3 0 0 1 6 0v3',
 travel:'M12 22S4 14 4 10a8 8 0 1 1 16 0c0 4-8 12-8 12ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 photo:'M2 8q0-2 2-2h3l2-3h6l2 3h3q2 0 2 2v10q0 2-2 2H4q-2 0-2-2ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 list:'M4 5h.3M9 5h12M4 12h.3M9 12h12M4 19h.3M9 19h12',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3 2',
 trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
 lock:'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3M12 14v3'
};
const colors=['e2f3ff d3eaff 4896d5 193c60','eeeaff e6defc 9070db 383057','dbf6ef d0f1e9 27ae91 174745','ffebef fbe0df ed7989 503249','fff1d9 fce8c9 ed9b34 483935','ddf4fd ceeff3 1eabc0 153f51','fbe4f4 fce1ef d975bb 4d304b','e8edf4 e1e9f5 7893ae 2b405b'];
const tabs={home:'桌面',grid:'应用库',stats:'动态',settings:'设置'};
const themes={day:'白天',night:'夜晚',auto:'跟随系统'};
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=k=>k?'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+(paths[k==='tools'?'settings':k]||paths.folder)+'"/></svg>':'';
const b=(cls,act,html,id='',label='')=>'<button class="'+cls+'" data-act="'+act+'" data-id="'+esc(id)+'"'+(label?' aria-label="'+esc(label)+'"':'')+'>'+html+'</button>';
const link=(act,label,g)=>b('link',act,icon(g)+label), btn=(act,label,g='',extra='')=>b('btn '+extra,act,icon(g)+label);
const empty=(label,g='grid')=>'<div class="empty">'+icon(g)+label+'</div>';
const head=(label,extra='')=>'<div class="head"><h2>'+label+'</h2>'+extra+'</div>';
const top=(name,desc,tail='')=>'<div class="top"><div><h1>'+name+'</h1><p>'+desc+'</p></div>'+tail+'</div>';
const badge=k=>'<span class="badge">'+icon(k)+'</span>',chip=x=>'<span class="chip">'+x+'</span>';
const weekdays='日一二三四五六',pad=x=>String(x).padStart(2,'0');
const media=matchMedia('(prefers-color-scheme:dark)'),key='isle.v1'+(native?'':'.preview');
let raw={},storage=true;
try{raw=JSON.parse(localStorage.getItem(key)||'{}')}catch(e){storage=false}
const m=window.IsleModel.create(raw),s=m.s;
let tab='home',recent=false,filter='all',q='',stack=[],chosen=[],timer,snapshot='',count=0,prev=null,day=window.IsleModel.key(new Date());
function toast(msg){
 clearTimeout(timer);$('toast').textContent=msg;$('toast').className='show';
 timer=setTimeout(()=>$('toast').className='',2300);
}
function save(){try{localStorage.setItem(key,JSON.stringify(s))}catch(e){storage=false;toast('本次设置仅在当前页面生效')}}
function sync(){
 let list;
 try{list=native?JSON.parse(native.list()):window.SAMPLE_APPS}catch(e){toast('读取应用列表失败');return}
 const hash=JSON.stringify(list);
 if(hash===snapshot)return;
 snapshot=hash;count=list.length;
 if(native)list.sort((a,b)=>a.name.localeCompare(b.name,'zh-CN'));
 m.sync(list);if(count)save();
 if(stack.length)close();render();
}
function tick(){
 const now=new Date(),nowDay=window.IsleModel.key(now);
 if(nowDay!==day){day=nowDay;if(count){m.prune();save()}render();return}
 if($('clock')){
  $('clock').innerHTML=pad(now.getHours())+'<i>:</i>'+pad(now.getMinutes());
  $('date').textContent=(now.getMonth()+1)+'月'+now.getDate()+'日　星期'+weekdays[now.getDay()];
 }
}
function ico(a,lazy=false){
 return '<span class="ico"><img alt="" draggable="false" '+(lazy?'loading="lazy" ':'')+'src="'+esc(a.icon)+'" data-letter="'+esc(Array.from(a.name)[0])+'"></span>';
}
function tile(a,act='open'){
 return b('tile',act,ico(a,true)+(act==='pick'?'<span class="mini">−</span>':'')+'<span class="caption">'+esc(a.name)+'</span>',a.id,a.name);
}
const tiles=list=>'<div class="tiles">'+list.map(a=>tile(a)).join('')+'</div>';
function folder(k,i){
 const list=m.group(k),n=list.length,[a,bg,c,d]=colors[i%8].split(' ');
 const thumbs=list.slice(0,n>4?3:4).map(x=>ico(x)).join('')+(n>4?'<span class="micro">'+list.slice(3,7).map(x=>ico(x)).join('')+'</span>':'');
 return '<button class="folder" data-act="folder" data-id="'+k+'" style="--a:#'+a+';--b:#'+bg+';--c:#'+c+';--dark:#'+d+'"><span class="mark">'+icon(k)+'</span><span class="title"><b class="cut">'+esc(m.categories()[k])+'</b><small>'+n+'</small></span><span class="preview">'+(thumbs||'<small style="grid-column:1/-1">添加应用</small>')+'</span></button>';
}
function home(night){
 const list=recent?m.recent().slice(0,5):m.pins();
 const stars=night?[[12,10],[41,19],[35,47],[20,69],[89,38],[40,72],[60,8],[16,70]]:[[12,71],[22,68],[35,72],[46,68],[4,75],[57,72]];
 const sky='<div class="hero"><div class="sea"></div><div class="glints">'+stars.map(([x,y],i)=>'<i style="--x:'+x+'%;--y:'+y+'%;--d:-'+(i*1.71)+'s"></i>').join('')+'</div><div class="fog"></div><div class="timebox"><div id="clock"></div><div id="date"></div></div>'+
 b('round orb','theme',icon(night?'sun':'moon'),'',night?'切换到白天':'切换到夜晚')+
 b('search','search',icon('search')+'搜索应用或拼音<small>'+(native?'':'演示 · ')+count+' 个应用</small>')+'</div>';
 const sections='<div class="head"><div class="tabs">'+b(recent?'':'active','pins','常用应用')+b(recent?'active':'','recent','最近')+'</div>'+(recent?link('stats','查看动态','stats'):link('editPins','编辑','edit'))+'</div>';
 const fav='<div class="favorites">'+list.map(a=>tile(a)).join('')+(!recent&&list.length<5?b('tile','editPins','<span class="ico add">'+icon('plus')+'</span><span class="caption">添加</span>'):'')+'</div>';
 return sky+'<div class="content">'+sections+(recent&&!list.length?empty(s.track?'打开过的应用会出现在这里':'已关闭启动记录','clock'):fav)+head('应用分类',link('new','新建','plus'))+
 (count?'<div class="folders">'+m.active().map(folder).join('')+'</div>':'<p id="wait">正在整理手机应用…</p>')+'</div>';
}
function field(id,text,value=''){
 return '<div class="field">'+icon('search')+'<input id="'+id+'" aria-label="'+text+'" type="search" placeholder="'+text+'" autocomplete="off" value="'+esc(value)+'"><button class="round" aria-label="清除输入" data-act="clear" data-id="'+id+'" '+(value?'':'hidden')+'>'+icon('close')+'</button></div>';
}
function library(){
 if(!m.active().includes(filter))filter='all';
 const list=s.view==='list';
 return '<div class="content">'+top('应用库','共 '+count+' 个应用 · 长按图标可整理',b('round','view',icon(list?'grid':'list'),'',list?'图标模式':'列表模式'))+
 field('query','搜索应用、分类或拼音',q)+'<div class="chips">'+['all',...m.active()].map(k=>b(k===filter?'active':'','filter',esc(m.categories()[k]||'全部'),k)).join('')+'</div><div id="results">'+results()+'</div></div>';
}
function results(){
 const list=m.search(q,filter).sort((a,b)=>a.name.localeCompare(b.name,'zh-CN'));
 if(!list.length)return empty('没有找到应用，换个名称试试','search');
 return s.view==='grid'?tiles(list):list.map(a=>'<div class="row">'+b('rowbtn','open',ico(a,true)+'<span class="grow"><strong class="cut">'+esc(a.name)+'</strong><small>'+esc(m.categories()[m.cat(a)])+'</small></span>',a.id)+b('round','options',icon('edit'),a.id,'整理'+a.name)+'</div>').join('');
}
function stats(){
 const {days,totals,used,rank}=m.stats(),battery=native?native.battery():-1;
 const info=top('桌面动态',native?'仅统计从栖屿打开的应用':'演示模式 · 点击应用即可体验统计',battery>=0?chip('电量 '+battery+'%'):'');
 if(!s.track)return '<div class="content">'+info+'<div class="panel">'+empty('启动记录已关闭','lock')+btn('track','开启本机记录','','primary')+'</div></div>';
 const metrics='<div class="metrics">'+[[totals[6],'今日启动'],[used,'今日用过'],[s.log.length,'七天启动']].map(([n,l])=>'<div><b>'+n+'</b><small>'+l+'</small></div>').join('')+'</div>';
 const chart='<div class="week">'+days.map((d,i)=>'<div class="day"><small>'+totals[i]+'</small><span class="bar" style="height:'+Math.round(86*totals[i]/Math.max(1,...totals))+'px"></span><small>'+(i===6?'今天':'周'+weekdays[d.getDay()])+'</small></div>').join('')+'</div>';
 const rows=rank.map(([id,n])=>{const a=m.get(id);return b('row','open',ico(a)+'<span class="grow"><span class="cut">'+esc(a.name)+'</span><span class="track"><i style="width:'+(100*n/rank[0][1])+'%"></i></span></span><small>'+n+' 次</small>',id)}).join('');
 return '<div class="content">'+info+'<div class="wrap"><div class="panel">'+metrics+chart+'</div><div class="panel"><h3>近七天常用</h3>'+(rows||empty('从桌面打开应用后，这里会显示排行','stats'))+'</div></div>'+head('最近打开',s.log.length?link('confirm','清空','trash'):'')+(s.log.length?tiles(m.recent().slice(0,10)):'<p>还没有启动记录</p>')+'</div>';
}
function settings(){
 const toggle=on=>'<span class="switch '+(on?'on':'')+'"></span>';
 const row=(g,t,sub,act,tail='')=>b('row',act,badge(g)+'<span class="grow"><strong>'+t+'</strong><small>'+sub+'</small></span>'+tail);
 return '<div class="content settings">'+top('桌面设置','栖屿 · '+(native?'安卓桌面':'交互预览'))+
 '<div class="panel">'+row('home','默认桌面',native?(native.isHome()?'当前使用栖屿，可随时换回原桌面':'在系统设置里选择栖屿或原桌面'):'安装安卓版后可在系统里选择','chooseHome',chip(native?'去设置':'说明'))+
 row('star','常用应用','按选择顺序显示，最多 5 个','editPins',icon('edit'))+row('folder','管理分类','新建、改名或批量移动应用','manage',icon('grid'))+'</div>'+
 '<div class="panel">'+row('moon','海岸主题','切换白天、夜晚或跟随系统','themes',chip(themes[s.theme]))+row('ai','微光动效','海面闪光和时钟节奏','motion',toggle(s.motion))+'</div>'+
 '<div class="panel">'+row('lock','本机启动记录','保留最近 7 天，最多 3000 条','track',toggle(s.track))+row('trash','清空记录','保留分类和常用应用','confirm')+'</div>'+
 '<p class="note">'+(!storage?'当前环境无法持久保存设置。':native?'应用列表、分类和启动记录仅保存在本机。栖屿无需网络，不读取其他桌面的使用记录。':'预览使用示例应用，点击模拟启动。设置和动态仅保存在当前浏览器，不会改变手机桌面。')+'</p></div>';
}
function render(){
 const night=s.theme==='night'||(s.theme==='auto'&&media.matches);
 document.documentElement.classList.toggle('night',night);
 document.documentElement.classList.toggle('still',!s.motion);
 document.querySelector('meta[name=theme-color]').content=night?'#071831':'#92dfff';
 if(native&&native.bars)native.bars(night,tab==='home');
 root.innerHTML=tab==='home'?home(night):tab==='grid'?library():tab==='stats'?stats():settings();
 dock.innerHTML=Object.keys(tabs).map(k=>b(k===tab?'active':'','nav',icon(k)+tabs[k],k)).join('');
 tick();
}
function go(k,focus=false){
 close();tab=k;q='';filter='all';recent=false;render();window.scrollTo(0,0);
 if(focus&&$('query'))$('query').focus();
}

function show(kind,id='',replace=false){
 if(!stack.length)prev=document.activeElement;
 if(replace)stack.pop();
 stack.push({kind,id});draw();
}
function close(){
 stack=[];shade.hidden=true;sheet.innerHTML='';document.body.style.overflow='';
 root.removeAttribute('inert');dock.removeAttribute('inert');
 if(prev&&prev.isConnected)prev.focus({preventScroll:true});prev=null;
}
function back(){stack.pop();if(stack.length)draw();else close()}
function commit(){save();close();render()}
function draw(){
 const {kind,id}=stack[stack.length-1],app=m.get(id),cats=m.categories();
 if(['options','move','replace'].includes(kind)&&!app){close();return}
 let title='',html='',right='',fixed='';
 const catRow=(k,act,on=false)=>b('row',act,badge(k)+'<span class="grow cut">'+esc(cats[k])+'</span>'+(on?icon('check'):'<small>'+m.group(k).length+' 个</small>'),k);
 if(kind==='folder'){
  const list=m.group(id);title=cats[id];right=link('arrange','整理','edit');
  html=list.length?tiles(list):empty('还没有应用','folder')+btn('assign','添加应用','plus','primary');
 }else if(kind==='options'){
  title=app.name;
  html='<div class="row">'+ico(app)+'<div class="grow"><strong>'+esc(cats[m.cat(app)])+'</strong><small class="cut">'+esc(app.pkg||'示例应用')+'</small></div></div><br>'+
  btn('launch','打开应用','home','primary')+btn('pin',m.pins().includes(app)?'移出常用':m.pins().length===5?'替换常用应用':'添加到常用','star')+
  btn('move','移动到分类','folder')+(native?btn('info','系统应用详情','settings'):'');
 }else if(kind==='replace'){
  title='选择要替换的常用应用';html='<p>将这个位置换成「'+esc(app.name)+'」</p><div class="tiles">'+m.pins().map(a=>tile(a,'swap')).join('')+'</div>';
 }else if(kind==='move'){
  title='移动「'+app.name+'」';right=link('new','新建','plus');
  html=Object.keys(cats).map(k=>catRow(k,'put',k===m.cat(app))).join('')+(s.moves[id]?btn('auto','恢复自动分类'):'');
 }else if(kind==='pins'||kind==='assign'){
  title=kind==='pins'?'编辑常用':'整理「'+cats[id]+'」';right=link('finish','完成','check');
  fixed='<div class="fixed"><div id="selection"></div>'+field('picker','查找应用')+'</div>';
  html='<div id="choices"></div>';
 }else if(kind==='manage'){
  title='管理分类';right=link('new','新建','plus');html=Object.keys(cats).map(k=>catRow(k,'one')).join('');
 }else if(kind==='arrange'){
  title=cats[id];html=btn('assign','选择应用','grid','primary')+btn('rename','分类改名','edit')+(id.startsWith('c_')?btn('delete','删除分类','trash','danger'):'');
 }else if(kind==='rename'||kind==='new'){
  const fresh=kind==='new';title=fresh?'新建分类':'分类改名';
  html='<label class="note" for="name">分类名称</label><input id="name" placeholder="例如 旅行清单" maxlength="12" value="'+(fresh?'':esc(cats[id]))+'">'+btn('store',fresh?'创建并选择应用':'保存','','primary');
 }else if(kind==='delete'){
  title='删除「'+cats[id]+'」？';html='<p>分类中的应用会恢复自动归类。手机上的应用不会被卸载。</p><br>'+btn('remove','删除分类','','danger')+btn('back','取消');
 }else if(kind==='themes'){
  title='海岸主题';html=Object.keys(themes).map((k,i)=>b('row','chooseTheme',badge(['sun','moon','settings'][i])+'<span class="grow">'+themes[k]+'</span>'+(k===s.theme?icon('check'):''),k)).join('');
 }else if(kind==='erase'||kind==='disable'){
  title=kind==='disable'?'关闭并清空启动记录？':'清空启动记录？';html='<p>最近打开和七天统计将被清空，常用应用和分类会保留。</p><br>'+btn('erase',kind==='disable'?'关闭并清空':'清空','','danger')+btn('back','取消');
 }else if(kind==='explain'){
  title='选择系统桌面';html='<p>在手机上安装栖屿后，可以先当普通应用使用。需要时在栖屿设置页点「默认桌面」，再由系统确认。能否切换取决于手机系统。</p><br>'+btn('back','知道了','','primary');
 }
 sheet.innerHTML='<div class="sheethead row"><h2 class="grow cut" id="dialogTitle">'+esc(title)+'</h2>'+right+b('round','back',icon('close'),'','关闭')+'</div>'+fixed+'<div class="sheetbody">'+html+'</div>';
 document.body.style.overflow='hidden';shade.hidden=false;root.setAttribute('inert','');dock.setAttribute('inert','');
 if($('picker'))picker();
 if($('name')){$('name').focus();$('name').select()}else sheet.focus({preventScroll:true});
}
function picker(){
 const {kind,id}=stack[stack.length-1],pins=kind==='pins';
 const picked=chosen.map(m.get).filter(Boolean);
 $('selection').innerHTML=pins?'<div class="favorites">'+picked.map(a=>tile(a,'pick')).join('')+'</div><p class="note">已选 '+picked.length+' / 5 · 点击已选图标可移除</p>':
 '<p class="note">已选 '+chosen.length+' 个 · '+(id==='other'?'自动归入此类的应用可长按移至其他分类':'取消选择后恢复自动分类，原属此类的移至未分类')+'</p>';
 const names=m.categories();
 $('choices').innerHTML=m.search($('picker').value).map(a=>{
  const i=chosen.indexOf(a.id);
  return b('row','pick',ico(a,true)+'<span class="grow"><strong class="cut">'+esc(a.name)+'</strong><small>'+esc(names[m.cat(a)])+'</small></span><span class="num '+(i>=0?'active':'')+'">'+(i<0?'':pins?i+1:icon('check'))+'</span>',a.id);
 }).join('')||empty('没有找到应用','search');
}
function launch(id){
 const a=m.get(id);if(!a)return;
 if(native){try{if(!native.launch(id)){toast('无法打开，请检查应用是否可用');return}}catch(e){toast('系统未能打开应用');return}}
 else toast('模拟打开「'+a.name+'」 · 长按可整理');
 m.record(id);save();close();
 if(tab==='stats'||(tab==='home'&&recent))render();
}
function handle(act,id=''){
 const {kind,id:target}=stack[stack.length-1]||{};
 switch(act){
 case 'nav':go(id);break;
 case 'theme':s.theme=document.documentElement.classList.contains('night')?'day':'night';commit();break;
 case 'themes':case 'manage':case 'new':case 'editPins':
  if(act==='editPins'){chosen=m.pins().map(a=>a.id);show('pins')}else show(act);
  break;
 case 'chooseTheme':s.theme=id;commit();break;
 case 'motion':s.motion=!s.motion;commit();break;
 case 'chooseHome':if(!native)show('explain');else if(!native.chooseHome())toast('请在系统的默认应用设置里选择桌面');break;
 case 'track':if(s.track)show('disable');else{s.track=true;commit()}break;
 case 'confirm':if(s.log.length)show('erase');else toast('没有启动记录');break;
 case 'erase':if(kind==='disable')s.track=false;s.log=[];commit();toast('已清空启动记录');break;
 case 'search':go('grid',true);break;
 case 'stats':go('stats');break;
 case 'pins':case 'recent':recent=act==='recent';render();break;
 case 'view':s.view=s.view==='grid'?'list':'grid';commit();break;
 case 'filter':
  filter=id;document.querySelectorAll('.chips button').forEach(el=>el.classList.toggle('active',el.dataset.id===id));
  $('results').innerHTML=results();break;
 case 'clear':$(id).value='';$(id).dispatchEvent(new Event('input',{bubbles:true}));$(id).focus();break;
 case 'folder':case 'options':show(act,id);break;
 case 'open':launch(id);break;
 case 'launch':launch(target);break;
 case 'info':if(!native.info(target))toast('无法打开应用详情');break;
 case 'move':case 'arrange':case 'rename':case 'delete':show(act,target);break;
 case 'put':m.move(target,id);commit();toast('已移至「'+m.categories()[id]+'」');break;
 case 'auto':m.move(target,null);commit();toast('已恢复自动分类');break;
 case 'pin':{
  const cur=m.pins().map(a=>a.id);
  if(cur.includes(target)){s.pins=cur.filter(k=>k!==target);commit();toast('已移出常用')}
  else if(cur.length>=5)show('replace',target);
  else{s.pins=[...cur,target];commit();toast('已加入常用')}
  break;
 }
 case 'swap':s.pins=s.pins.map(k=>k===id?target:k);commit();toast('常用应用已更新');break;
 case 'one':show('arrange',id);break;
 case 'assign':chosen=m.group(target).map(a=>a.id);show('assign',target);break;
 case 'pick':
  if(chosen.includes(id)){
   if(kind==='assign'&&target==='other'&&m.get(id).auto==='other'){toast('请长按该应用，选择要移入的分类');return}
   chosen=chosen.filter(k=>k!==id);
  }else if(kind==='pins'&&chosen.length>=5){toast('常用最多 5 个，请先移除一个');return}
  else chosen.push(id);
  picker();break;
 case 'finish':
  if(kind==='pins'){s.pins=[...chosen];recent=false}else m.assign(target,chosen);
  commit();toast('整理完成');break;
 case 'store':{
  let k;
  try{k=m.rename(kind==='new'?null:target,$('name').value)}catch(e){toast(e.message);return}
  const before=stack[stack.length-2];
  if(kind==='rename'){commit();toast('已修改分类名称');return}
  if(before&&before.kind==='move'){m.move(before.id,k);commit();toast('已移至新分类');return}
  save();render();chosen=[];show('assign',k,true);break;
 }
 case 'remove':m.remove(target);commit();toast('已删除分类');break;
 case 'back':back();break;
 }
}
document.addEventListener('error',e=>{
 const el=e.target;
 if(el.tagName==='IMG'&&el.parentElement){el.parentElement.classList.add('broken');el.parentElement.textContent=el.dataset.letter||'·'}
},true);
document.addEventListener('input',e=>{
 const el=e.target;
 if(el.id==='query'||el.id==='picker')el.nextElementSibling.hidden=!el.value;
 if(el.id==='query'){q=el.value;$('results').innerHTML=results();window.scrollTo(0,0)}
 if(el.id==='picker'){picker();$('choices').parentElement.scrollTop=0}
});
let hold,origin,opened=false;
function release(){clearTimeout(hold);origin=null}
function options(el){opened=true;show(el.dataset.act==='folder'?'arrange':'options',el.dataset.id)}
document.addEventListener('pointerdown',e=>{
 opened=false;release();
 const el=e.target.closest('[data-act=open],[data-act=folder]');
 if(!el||e.button!==0)return;
 origin=[e.clientX,e.clientY];hold=setTimeout(()=>{if(el.isConnected)options(el)},480);
});
document.addEventListener('pointermove',e=>{if(origin&&Math.hypot(e.clientX-origin[0],e.clientY-origin[1])>9)release()});
['pointerup','pointercancel','scroll'].forEach(type=>document.addEventListener(type,release,true));
document.addEventListener('contextmenu',e=>{
 const el=e.target.closest('[data-act=open],[data-act=folder]');
 if(!el)return;e.preventDefault();release();if(!opened)options(el);
});
document.addEventListener('click',e=>{
 if(opened&&e.detail!==0){opened=false;return}
 if(e.target===shade){back();return}
 const el=e.target.closest('[data-act]');if(el)handle(el.dataset.act,el.dataset.id);
});
window.isleBack=()=>{
 if(stack.length){back();return true}
 if(tab==='grid'&&(q||filter!=='all')){q='';filter='all';render();return true}
 if(tab!=='home'||recent||window.scrollY>1){go('home');return true}
 return false;
};
window.isleHome=()=>go('home');
window.onIsleAppsChanged=sync;
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){e.preventDefault();window.isleBack()}
 if(e.key==='Enter'&&!e.isComposing&&e.target.id==='name'){e.preventDefault();handle('store')}
 if(e.key==='Enter'&&!e.isComposing&&e.target.id==='query'){
  const found=document.querySelectorAll('#results [data-act=open]');
  if(found.length===1)launch(found[0].dataset.id);
 }
 if(e.key==='/'&&!stack.length&&e.target.tagName!=='INPUT'){e.preventDefault();go('grid',true)}
 if(e.key==='Tab'&&stack.length){
  const items=Array.from(sheet.querySelectorAll('button:not([hidden]),input'));
  if(!items.length)return;
  if(e.shiftKey&&(e.target===items[0]||e.target===sheet)){e.preventDefault();items[items.length-1].focus()}
  if(!e.shiftKey&&e.target===items[items.length-1]){e.preventDefault();items[0].focus()}
 }
});
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden){tick();if(native)sync();if(tab==='settings'||tab==='stats')render()}
});
if(media.addEventListener)media.addEventListener('change',()=>{if(s.theme==='auto')render()});
sync();if(!root.firstChild)render();
const clockLoop=()=>{tick();setTimeout(clockLoop,60010-Date.now()%60000)};
clockLoop();
setTimeout(()=>{if(!count&&$('wait'))$('wait').textContent='没有读到可启动的应用，请返回后重试。'},12000);
})();

