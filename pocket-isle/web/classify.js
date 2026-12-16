(() => {
  'use strict';
  const byPackage = new Map(), byName = new Map();
  const normalize = value => String(value ?? '').normalize('NFKC').toLowerCase().trim();
  const nameKey = value => normalize(value).replace(/[\s·._-]+/g, '');

  // 每行依次为分类、包名（多个用逗号分隔）、显示名、搜索补充词。只用精确匹配的名称和包名归类。
  const catalog = `
social|com.tencent.mm|微信,WeChat|wx weixin
social|com.tencent.mobileqq,com.tencent.qqlite|QQ,腾讯QQ|tengxunqq 扣扣
social|com.sina.weibo,com.sina.weibog3|微博,新浪微博|wb weibo
social|com.xingin.xhs|小红书,RedNote|xhs xiaohongshu
social|com.android.contacts,com.google.android.contacts|联系人,通讯录,Contacts|lxr lianxiren txl tongxunlu
social|com.android.dialer,com.google.android.dialer|电话,拨号,Phone|dh dianhua bohao
social|com.android.mms,com.google.android.apps.messaging|短信,信息,Messages|dx duanxin xx xinxi sms
social|org.telegram.messenger,org.telegram.messenger.web|Telegram,电报|tg dianbao
social|com.whatsapp,com.whatsapp.w4b|WhatsApp,WhatsApp Business|wa
social|com.twitter.android|X,Twitter,推特|tuite
social|com.instagram.android|Instagram|ins
social|com.facebook.katana|Facebook,脸书|fb lianshu
social|com.discord|Discord|dc
social|com.tencent.tim|TIM|qq
work|com.tencent.wework|企业微信,WeCom|qywx qiwei qiyeweixin 企微
work|com.alibaba.android.rimet|钉钉,DingTalk|dd dingding
work|com.ss.android.lark,com.larksuite.suite|飞书,Lark|fs feishu
work|com.tencent.wemeet.app|腾讯会议,VooV Meeting|txhy tengxunhuiyi
work|com.tencent.docs|腾讯文档|txwd tengxunwendang
work|com.tencent.androidqqmail|QQ邮箱|qqyx qqyouxiang 邮件
work|com.google.android.gm|Gmail,谷歌邮箱|mail 邮箱
work|com.microsoft.office.outlook|Outlook|mail 邮箱
work|com.microsoft.teams|Teams,Microsoft Teams|会议
work|cn.wps.moffice_eng,cn.wps.moffice|WPS,WPS Office|文档 表格
work|notion.id|Notion|笔记 知识库
work|md.obsidian|Obsidian|笔记 黑曜石
work|com.google.android.apps.docs|Drive,Google Drive,Google 云端硬盘|谷歌云盘
work|com.microsoft.skydrive|OneDrive|微软云盘
work|com.baidu.netdisk|百度网盘|bdwp baiduwangpan
work|com.alicloud.databox|阿里云盘|alyp aliyunpan
work|com.android.calendar,com.google.android.calendar|日历,Calendar|rl rili 日程
work|com.android.notes,com.samsung.android.app.notes|笔记,备忘录,便签,Notes|bj biji bwl beiwanglu bianqian
work|cn.ticktick.task,com.ticktick.task|滴答清单,TickTick|ddqd didaqingdan 待办
work|us.zoom.videomeetings|Zoom,Zoom Workplace|会议
ai|com.openai.chatgpt|ChatGPT|gpt openai
ai|com.deepseek.chat|DeepSeek,深度求索|ds shenduqiusuo
ai|com.larus.nova|豆包|db doubao
ai|com.alibaba.tongyi|通义千问,通义,千问,Qwen|tyqw tongyiqianwen qw
ai|com.tencent.hunyuan.app.chat|腾讯元宝,元宝|txyb tengxunyuanbao yb
ai|com.moonshot.kimichat|Kimi,Kimi智能助手|月之暗面
ai|com.anthropic.claude|Claude|anthropic
ai|com.google.android.apps.bard|Gemini,Google Gemini|双子座
ai|com.github.android|GitHub|gh 代码
ai|com.termux|Termux|终端 terminal
ai|com.microsoft.copilot|Copilot,Microsoft Copilot|微软
media|com.netease.cloudmusic|网易云,网易云音乐|wyy wyyyy wangyiyunyinyue music
media|com.tencent.qqmusic|QQ音乐|qqyy qqyinyue music
media|com.kugou.android|酷狗,酷狗音乐|kgyy kugouyinyue
media|com.spotify.music|Spotify|音乐
media|com.apple.android.music|Apple Music|苹果音乐
media|tv.danmaku.bili,com.bilibili.app.in|哔哩哔哩,Bilibili|b站 bz bili blbl
media|com.ss.android.ugc.aweme,com.ss.android.ugc.aweme.lite|抖音,抖音极速版|dy douyin
media|com.zhiliaoapp.musically|TikTok|海外抖音
media|com.smile.gifmaker,com.kuaishou.nebula|快手,快手极速版|ks kuaishou
media|com.google.android.youtube|YouTube|yt 油管
media|com.tencent.qqlive|腾讯视频|txsp tengxunshipin
media|com.qiyi.video|爱奇艺,iQIYI|aqy aiqiyi
media|com.youku.phone|优酷,优酷视频|yk youku
media|com.ximalaya.ting.android|喜马拉雅|xmly ximalaya
media|app.podcast.cosmos|小宇宙|xyz xiaoyuzhou 播客
life|com.eg.android.alipaygphone|支付宝,Alipay|zfb zhifubao 付款
life|com.taobao.taobao|淘宝,手机淘宝|tb taobao
life|com.jingdong.app.mall|京东,京东商城|jd jingdong
life|com.xunmeng.pinduoduo|拼多多|pdd pinduoduo
life|com.taobao.idlefish|闲鱼|xy xianyu 二手
life|com.sankuai.meituan|美团|mt meituan 外卖
life|com.sankuai.meituan.takeoutnew|美团外卖|mtwm meituanwaimai
life|me.ele|饿了么,淘宝闪购|elm eleme tbsg taobaoshangou 外卖
life|com.dianping.v1|大众点评|dzdp dazhongdianping
life|com.cmbchina.ccd.pluto.cmbactivity|招商银行|zsyh zhaoshangyinhang cmb 招行
life|com.icbc|中国工商银行|zggsyh gongshangyinhang icbc 工行
life|com.chinamworld.main|中国建设银行|zgjsyh jiansheyinhang ccb 建行
life|com.chinamworld.bocmbci|中国银行|zgyh zhongguoyinhang boc 中行
life|com.unionpay|云闪付|ysf yunshanfu 银联
life|com.gotokeep.keep|Keep|健身
life|com.huawei.health,com.mi.health|运动健康,小米运动健康,华为运动健康|ydjk yundongjiankang
travel|com.autonavi.minimap|高德地图,高德,Amap|gddt gaodeditu 导航
travel|com.baidu.baidumap|百度地图|bddt baiduditu 导航
travel|com.tencent.map|腾讯地图|txdt tengxunditu 导航
travel|com.google.android.apps.maps|Google Maps,谷歌地图,Maps|ggdt gugeditu 导航
travel|com.sdu.didi.psnger|滴滴出行,滴滴|ddcx didichuxing 打车
travel|com.MobileTicket|铁路12306,12306|tl12306 tielu 火车票
travel|ctrip.android.view|携程旅行,携程|xc xiechenglvxing 酒店
travel|com.taobao.trip|飞猪,飞猪旅行|fz feizhu
travel|com.ubercab|Uber|打车
photo|com.android.camera,com.android.camera2,com.google.android.GoogleCamera,com.huawei.camera,com.sec.android.app.camera|相机,Camera,照相机|xj xiangji 拍照
photo|com.android.gallery3d,com.miui.gallery,com.sec.android.gallery3d,com.google.android.apps.photos|相册,图库,Google 相册,Photos,Gallery|xc xiangce tk tuku 照片
photo|com.lemon.lv|剪映|jy jianying 剪辑
photo|com.lemon.lvoverseas|CapCut|剪映 剪辑
photo|com.mt.mtxx.mtxx|美图秀秀|mtxx meituxiuxiu 修图
photo|com.adobe.lrmobile|Lightroom|lr 修图
photo|com.niksoftware.snapseed|Snapseed|修图
tools|com.android.settings|设置,Settings|sz shezhi 系统
tools|com.android.chrome|Chrome,谷歌浏览器|ggllq gugeliulanqi 浏览器
tools|com.microsoft.emmx|Edge,Microsoft Edge|微软浏览器
tools|org.mozilla.firefox|Firefox,火狐浏览器|hhllq huohuliulanqi
tools|com.tencent.mtt|QQ浏览器|qqllq qqliulanqi
tools|com.android.browser|浏览器,Browser|llq liulanqi
tools|com.android.vending|Google Play 商店,Play Store|谷歌商店 应用市场
tools|com.android.calculator2,com.google.android.calculator,com.miui.calculator|计算器,Calculator|jsq jisuanqi
tools|com.android.deskclock,com.google.android.deskclock|时钟,闹钟,Clock|sz shizhong nz naozhong
tools|com.google.android.apps.nbu.files,com.android.fileexplorer|文件管理,文件,Files|wjgl wenjianguanli
tools|com.google.android.apps.translate|Google 翻译,谷歌翻译|fy fanyi
tools|com.miui.weather2|天气,Weather|tq tianqi
tools|com.xiaomi.smarthome|米家,Mi Home|mj mijia 智能家居
read|com.tencent.weread|微信读书,WeRead|wxds weixindushu
read|com.zhihu.android|知乎|zh zhihu
read|com.ss.android.article.news|今日头条|jrtt jinritoutiao
read|com.dragon.read|番茄小说,番茄免费小说|fqxs fanqiexiaoshuo
read|com.qidian.QDReader|起点读书|qdds qidiandushu
read|com.amazon.kindle|Kindle|读书
read|com.duolingo|多邻国,Duolingo|dlg duolinguo 英语
game|com.tencent.tmgp.sgame|王者荣耀|wzry wangzherongyao
game|com.tencent.tmgp.pubgmhd|和平精英|hpjy hepingjingying 吃鸡
game|com.miHoYo.Yuanshen,com.miHoYo.GenshinImpact|原神,Genshin Impact|ys yuanshen
game|com.miHoYo.hkrpg,com.HoYoverse.hkrpgoversea|崩坏星穹铁道,崩坏：星穹铁道|bhxqtd xingqiongtiedao 星铁
game|com.netease.party|蛋仔派对|dzpd danzipaidui
`;
  for (const row of catalog.trim().split('\n')) {
    const [cat, packages, labels, extra] = row.split('|');
    const entry = {cat, words: normalize(labels.replace(/,/g, ' ') + ' ' + extra)};
    packages.split(',').forEach(pkg => byPackage.set(normalize(pkg), entry));
    labels.split(',').forEach(name => byName.set(nameKey(name), entry));
  }
  const entryFor = app => byPackage.get(normalize(app.pkg)) || byName.get(nameKey(app.name));
  const hints = [
    ['travel', /地图|导航|地铁|巴士|出行|打车|铁路|航旅|航空|旅行|租车|车票|酒店/],
    ['life', /银行|外卖|付款|支付宝|钱包|理财|证券|购物|商城|超市|买菜|快递|健身|健康|运动|医院|医保|社保|保险|食谱|菜谱|电商/],
    ['ai', /智能助手|大模型|人工智能|编程|代码编辑|\b(ai|gpt|codex|gitlab|perplexity|grok|cursor|gitee|chatgpt|claude|deepseek)\b/],
    ['read', /读书|阅读|看书|小说|漫画|词典|词霸|课堂|学习|课程|英语|新闻|日报|题库/],
    ['photo', /相机|相册|图库|拍照|修图|美颜|剪辑|剪映|视频编辑|摄影|图片编辑|绘画|拼图/],
    ['work', /企业微信|邮箱|邮件|办公|会议|云盘|网盘|文档|表格|日历|日程|待办|清单|备忘录|笔记|便签|\b(word|excel|powerpoint|office|slack)\b/],
    ['tools', /浏览器|应用市场|应用商店|应用中心|文件管理|计时器|录音机|指南针|天气|安全中心|输入法|扫描仪|计算器|手机管家|系统更新|\b(browser|vpn|authenticator)\b/],
    ['media', /视频|音乐|影视|电影|追剧|播客|直播|电台|听歌|播放器|\b(netflix|youtube|spotify|music|podcasts)\b/],
    ['social', /通讯录|聊天|短信|通话|交友|社交|\b(messenger|signal|skype|linkedin)\b/],
    ['game', /游戏|手游|棋牌|麻将|斗地主|\b(minecraft|roblox)\b/]
  ];
  // 按 Android ApplicationInfo.CATEGORY_* 排列，未知值不强行分配。
  const android = ['game', 'media', 'media', 'photo', 'social', 'read', 'travel', 'work', 'tools'];
  function classify(app) {
    const known = entryFor(app);
    if (known) return known.cat;
    const name = normalize(app.name);
    const guess = hints.find(([, pattern]) => pattern.test(name));
    return guess ? guess[0] : (Number.isInteger(app.category) && android[app.category]) || 'other';
  }
  function aliases(app) {
    return entryFor(app)?.words || normalize(app.name);
  }
  window.IsleRules = { classify, aliases };
})();
