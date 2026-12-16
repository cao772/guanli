(function () {
  "use strict";
  const $ = s=>document.querySelector(s);
  const root=$("#screen"), box=$("#dialog"), shade=$("#shade");
  const key="xiaoman.garden.demo.1", model=window.Garden;
  const {day,friday,todayList,dueNow}=model;
  let data=model.seed(), view="today", filter="all", draft="", selected="", lastTrigger=null, timer;
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const displayDay=s=>Number(s.slice(5,7))+" 月 "+Number(s.slice(8,10))+" 日";
  const dateText=s=>s<=day()?"今天":s===day(new Date(),1)?"明天":displayDay(s);
  const art=p=>`<span class="art art${Number(p.art)}" aria-hidden="true"></span>`;
  const empty=t=>`<p class="empty">${t}</p>`;
  const more=`<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M6 3l5 5-5 5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"/></svg>`;
  function toast(msg){
    clearTimeout(timer);
    $("#toast").hidden=false;
    $("#toast").textContent=msg;
    timer=setTimeout(()=>$("#toast").hidden=true,3200);
  }
  function save(){
    try{localStorage.setItem(key,JSON.stringify(data));$("#warning").hidden=true}
    catch(e){$("#warning").hidden=false}
  }
  try{
    const saved=JSON.parse(localStorage.getItem(key));
    if(saved&&saved.version===1&&Array.isArray(saved.projects)&&Array.isArray(saved.ideas))data=saved;
    localStorage.setItem(key,JSON.stringify(data));
  }catch(e){$("#warning").hidden=false}
  function tag(p){
    const text=p.state==="done"?"已处理":p.state==="later"?(dueNow(p)?"今天回看":dateText(p.due)+"回看"):p.who;
    const type=text==="等我决定"?"apricot":text==="可交 Codex"?"blue":"";
    return `<span class="tag ${type}">${esc(text)}</span>`;
  }
  function actionRow(p){
    return `<button class="action" data-project="${esc(p.id)}">${art(p)}
      <span class="copy"><span class="eyebrow">${esc(p.name)} ${tag(p)}</span>
      <strong>${esc(p.action)}</strong><span class="muted">${esc(p.last)}</span></span>${more}</button>`;
  }
  function projectCard(p){
    return `<button class="tile paper" data-project="${esc(p.id)}">
      <span class="tileHead">${art(p)}${tag(p)}</span>
      <strong>${esc(p.name)}</strong><span class="muted">${esc(p.action)}</span>
      <span class="bottom">${esc(p.state==="done"?displayDay(p.doneAt)+" · 已处理":p.source)}${more}</span></button>`;
  }
  function form(){
    return `<section class="paper capture"><h2>随手记<span class="sideNote">灵感本 · ${data.ideas.length}</span></h2>
      <form id="idea-form"><textarea id="note" aria-label="新想法" maxlength="160" placeholder="比如，收集每天散步时听到的声音…" required>${esc(draft)}</textarea>
      <div class="between"><span>周五再来看看</span><button class="primary" type="submit">＋ 收进灵感本</button></div></form></section>`;
  }
  function reminders(){
    const later=data.projects.filter(p=>p.state==="later").sort((a,b)=>a.due.localeCompare(b.due));
    const list=later.map(p=>`<button class="mini" data-project="${esc(p.id)}"><span>${dateText(p.due)}</span><span>${esc(p.name)}</span>${more}</button>`);
    const ideasDue=data.ideas.filter(i=>i.due<=day()).length;
    if(ideasDue)list.unshift(`<button data-view="ideas" class="mini"><span>今天</span><span>重读一条旧想法</span>${more}</button>`);
    return `<section class="paper reminders"><h2>约好再看<button class="link" data-view="projects" data-filter="later">项目 ${later.length} ${more}</button></h2>
      ${list.slice(0,3).join("")||empty("还没有约好回看的事情。")}</section>`;
  }
  function home(){
    const focus=todayList(data), now=new Date();
    const info=focus.length?`今天有 ${focus.length} 件事，先挑一件。`:"都收好了，歇一会儿吧。";
    return `<section class="hero"><div class="date">${displayDay(day())}　星期${"日一二三四五六"[now.getDay()]}</div>
      <h1>今天，慢慢来。</h1><p>${info}</p></section>
      <div class="layout"><section class="paper priorities"><h2>今天先做<span class="sideNote">${focus.length} / 3 件</span></h2>
      ${focus.map(actionRow).join("")||empty("暂时没有安排。")}
      ${focus.length<3?`<button class="add" data-view="projects" data-filter="later">＋ 从稍后回看的项目里选一件</button>`:""}</section>
      <aside>${form()}${reminders()}</aside></div>
      <section class="shelf"><h2>项目花园<button class="link" data-view="projects">全部 ${data.projects.length} 个 ${more}</button></h2>
      <div class="tiles">${data.projects.slice(0,3).map(projectCard).join("")}</div></section>`;
  }
  function title(label,text){return `<div class="heading"><h1>${label}</h1><p>${text}</p></div>`}
  function projects(){
    const labels={all:"全部",today:"今天",later:"稍后回看",done:"已处理"};
    const rows=f=>data.projects.filter(p=>f==="all"||p.state===f);
    const buttons=Object.keys(labels).map(f=>`<button class="pill" data-pick="${f}" aria-pressed="${filter===f}">${labels[f]} ${rows(f).length}</button>`).join("");
    return title("项目花园","打开一个项目，看看上次停在哪里。")+`<div class="filters">${buttons}</div><div class="tiles">${rows(filter).map(projectCard).join("")||empty("这个分组暂时是空的。")}</div>`;
  }
  function ideas(){
    const sorted=data.ideas.slice().sort((a,b)=>a.due.localeCompare(b.due));
    const list=sorted.map(i=>`<div class="paper idea"><p>${esc(i.text)}</p>
      <small>${displayDay(i.created)} 记下　·　${dateText(i.due)}回看</small>
      <div class="buttons"><button class="secondary" data-wait="${esc(i.id)}">下个周五</button>
      <button class="primary" data-grow="${esc(i.id)}">转为项目</button></div></div>`).join("");
    return title("灵感本","先留下一句话。等有空了，再决定要不要做。")+`<div class="notebook">${form()}<div>${list||empty("还没有想法，随时可以记一条。")}</div></div>`;
  }
  function results(){
    const done=data.projects.filter(p=>p.state==="done").sort((a,b)=>b.doneAt.localeCompare(a.doneAt));
    return title("成果架","这里收着已经处理的行动。需要再改，随时可以重新打开。")+`<div class="tiles">${done.map(projectCard).join("")||empty("处理完一件事，它就会出现在这里。")}</div>`;
  }
  function render(){
    document.querySelectorAll("nav button").forEach(b=>b.setAttribute("aria-current",view===b.dataset.view?"page":"false"));
    root.innerHTML=({today:home,projects,ideas,results})[view]();
  }
  function go(next,pick="all"){
    view=next;filter=pick;render();window.scrollTo(0,0);
  }
  function show(content){
    lastTrigger=document.activeElement;
    box.innerHTML=`<button class="close" data-act="close" aria-label="关闭">×</button>`+content;
    shade.hidden=false;document.body.classList.add("open");box.scrollTop=0;box.focus();
  }
  function close(){
    shade.hidden=true;document.body.classList.remove("open");box.innerHTML="";
    if(lastTrigger&&lastTrigger.isConnected)lastTrigger.focus();
  }
  function details(id){
    const p=data.projects.find(p=>p.id===id);
    if(!p)return;
    selected=id;
    const paused=p.state==="later",done=p.state==="done";
    show(`<div class="intro">${art(p)}<div>${tag(p)}<h2 id="dialog-title">${esc(p.name)}</h2></div></div>
      <h3>上次做到这里</h3><p>${esc(p.last)}</p><small>${esc(p.source)}</small>
      <h3>${done?"已处理的行动":"接下来做什么"}</h3><strong>${esc(p.action)}</strong>
      <p class="excerpt" id="instruction">${esc(p.detail)}</p>
      ${p.id==="radio"&&!done?'<button class="link" data-act="copy">复制给 Codex 的说明</button>':""}
      ${done?"":`<div class="schedule"><label for="when">回看日期</label><input id="when" type="date" min="${day(new Date(),1)}" value="${paused&&!dueNow(p)?p.due:friday()}"><button class="secondary" data-act="snooze">到时再看</button></div>`}
      <div class="buttons">${paused||done?`<button class="secondary" data-act="focus">${done?"重新放回今天":"排到今天"}</button>`:""}
        ${done?'<button class="secondary" data-act="revisit">明天回看</button>':`<button class="primary" data-act="finish">${esc(p.verb)}　✓</button>`}</div>`);
  }
  function update(error,message){
    if(error){toast(error);return}
    save();if(!shade.hidden)close();render();toast(message);
  }
  function about(){
    show(`<h2 id="dialog-title">关于这座小花园</h2>
      <p>这是可交互的设计样稿。项目和进展均为虚构示例，没有连接 Notion、GitHub 或 Codex。</p>
      <p>浏览器允许时，改动保存在当前浏览器的本地存储中。移动文件、切换浏览器或清理数据后可能无法找回，请勿录入敏感信息。</p>
      <p>选定的回看日期只在打开页面时显示，不会发出系统通知。复制任务说明也不会自动执行任务。</p>`);
  }
  async function copyText(){
    const node=$("#instruction");
    try{await navigator.clipboard.writeText(node.textContent);toast("已复制。可以粘贴到 Codex 了。")}
    catch(e){const r=document.createRange();r.selectNodeContents(node);const s=window.getSelection();s.removeAllRanges();s.addRange(r);toast("说明已经选中，请手动复制。")}
  }
  document.addEventListener("click",e=>{
    if(e.target===shade){close();return}
    const b=e.target.closest("button");
    if(!b)return;
    const a=b.dataset;
    if(a.view){go(a.view,a.filter);return}
    if(a.project){details(a.project);return}
    if(a.pick){filter=a.pick;render();return}
    if(a.grow){
      const err=model.promote(data,a.grow);
      if(err){toast(err);return}
      save();go("projects","later");toast("已转为项目，原句收在项目详情里。");return;
    }
    if(a.wait){
      const i=data.ideas.find(i=>i.id===a.wait);
      if(i){i.due=friday(i.due>day()?new Date(i.due+"T12:00:00"):new Date());update("","已移到 "+displayDay(i.due)+" 回看。")}
      return;
    }
    switch(a.act){
      case "close":close();break;
      case "about":about();break;
      case "copy":copyText();break;
      case "focus":update(model.move(data,selected,"today"),"已放回今天。");break;
      case "snooze":update(model.move(data,selected,"later",$("#when").value),"已约好下次回看的日子。");break;
      case "revisit":update(model.move(data,selected,"later",day(new Date(),1)),"明天再看这件事。");break;
      case "finish":update(model.move(data,selected,"done"),"这件事收进成果架了。");break;
    }
  });
  document.addEventListener("input",e=>{if(e.target.id==="note")draft=e.target.value});
  document.addEventListener("submit",e=>{
    if(e.target.id!=="idea-form")return;
    e.preventDefault();const error=model.addIdea(data,$("#note").value);
    if(!error)draft="";
    update(error,"已收进灵感本。");
  });
  document.addEventListener("keydown",e=>{
    if(shade.hidden)return;
    if(e.key==="Escape"){close();return}
    if(e.key==="Tab"){
      const nodes=box.querySelectorAll("button,input"),first=nodes[0],last=nodes[nodes.length-1];
      if(e.shiftKey&&(document.activeElement===first||document.activeElement===box)){e.preventDefault();last.focus()}
      if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
    }
  });
  document.addEventListener("visibilitychange",()=>{if(!document.hidden&&shade.hidden)render()});
  render();
})();
