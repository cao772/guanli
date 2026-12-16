/* 小满的前端样稿。所有初始项目均为虚构，不访问任何网络。 */
(function (root) {
  "use strict";
  const pad = number => String(number).padStart(2, "0");
  function day(date = new Date(), offset = 0) {
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset, 12);
    return [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join("-");
  }
  function friday(date = new Date()) {
    return day(date, (5 - date.getDay() + 7) % 7 || 7);
  }
  function seed(now = new Date()) {
    const examples = [
      ["demo-herbarium", "叶片图册", "等我验收", "翻两页，看看叶片顺序是否合适", "图册已按季节排序，没有日期的叶片排在最后。", "Codex · 示例回执", "检查春夏交界的两页，再看末页是否只剩未标日期的叶片。", "已验收", 0],
      ["bakery", "周末面包房", "等我决定", "选一张适合做封面的面包照片", "留下了窗边和餐桌两张候选，三次相同提醒已合并。", "Notion · 示例记录", "在光线自然的窗边照和带餐具的俯拍照之间，确定下一期的封面。", "已选好", 2],
      ["radio", "窗边电台", "可交 Codex", "核对雨声片段有没有保存成功", "代码已更新，手记里还缺少试听结果。", "GitHub 与 Notion · 示例记录", "请查找最近一次导出的雨声样片，核对时长和文件是否可读，返回证据及下一步。只检查，不发布。", "已核对", 1],
      ["walk", "散步地图", "回头看看", "把河边的长椅标在地图上", "沿河路线已经画好，等下次散步确认位置。", "本地手记 · 示例", "确认长椅是否在桥的东侧，并在地图草稿上做个标记。", "已标记", 3],
      ["pot", "阳台花历", "回头看看", "给本周新开的花拍张照", "已经为第一朵小雏菊留了位置。", "本地手记 · 示例", "拍一张清晨的照片，写下第一朵花开放的日子。", "已拍好", 4],
      ["night", "晚安故事", "我来看看", "听完第一期睡前故事", "配好背景音乐，试过耳机和外放。", "本地手记 · 示例", "已听完第一期，旁白清楚，结尾的音乐也足够轻。", "已听完", 5]
    ];
    const projects = examples.map(([id,name,who,action,last,source,detail,verb,art],i) => ({
      id,name,who,action,last,source,detail,verb,art,
      state:i<3?"today":i<5?"later":"done", due:i===3?day(now,1):i===4?friday(now):"",
      doneAt:i===5?day(now,-1):""
    }));
    return {version:1,projects,ideas:[{id:"idea-sun",text:"把每个月的第一张晨光照片做成年历。",created:day(now,-2),due:friday(now)}]};
  }
  function dueNow(p, today=day()) {
    return p.state==="later" && p.due<=today;
  }
  function todayList(data) {
    return data.projects.filter(p=>p.state==="today");
  }
  function move(data, id, state, due="", now=new Date()) {
    const p=data.projects.find(p=>p.id===id);
    if (!p || !["today","later","done"].includes(state)) return "找不到这件事。";
    if (state==="today" && p.state!=="today" && todayList(data).length>=3)
      return "今天已有三件事，先把一件移到稍后再看。";
    if (state==="later" && (!/^\d{4}-\d{2}-\d{2}$/.test(due) || due<=day(now) ||
        !Number.isFinite(Date.parse(due+"T12:00:00")) || day(new Date(due+"T12:00:00"))!==due))
      return "请选择今天之后的有效日期。";
    p.state=state;
    p.due=state==="later"?due:"";
    p.doneAt=state==="done"?day(now):"";
    return "";
  }
  function addIdea(data, text, now=new Date()) {
    const value=text.trim();
    if(!value||value.length>160)return "请写下 1 到 160 个字。";
    if(data.ideas.some(i=>i.text===value))return "灵感本里已经有这句话了。";
    let serial=data.ideas.length;
    let id;
    do {id="i-"+now.getTime()+"-"+serial++;}
    while(data.ideas.some(i=>i.id===id)||data.projects.some(p=>p.id===id));
    data.ideas.unshift({id,text:value,created:day(now),due:friday(now)});
    return "";
  }
  function promote(data,id,now=new Date()){
    const idea=data.ideas.find(i=>i.id===id);
    if(!idea)return "这条想法已经处理过了。";
    data.projects.unshift({id:idea.id,name:idea.text.slice(0,16)+(idea.text.length>16?"…":""),last:idea.text,
      who:"新想法",action:"写下一个能验证想法的小步骤",art:4,state:"later",due:day(now),doneAt:"",
      source:"灵感本 · "+idea.created,detail:"从最容易验证的部分入手，先试一次，再决定要不要继续。",verb:"已试过"});
    data.ideas=data.ideas.filter(i=>i.id!==id);
    return "";
  }
  const api={seed,day,friday,todayList,dueNow,addIdea,move,promote};
  if(typeof module!=="undefined" && module.exports)module.exports=api;
  else root.Garden=api;
})(globalThis);
