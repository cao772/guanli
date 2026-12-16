// All entries are illustrative and local. The device catalog supersedes this list.
(() => {
  const catalog = [];
  const W = '#fff', K = '#171a22';
  const path = (d, color = W) => `<path fill="${color}" d="${d}"/>`;
  const line = (d, weight, color = W) =>
    `<path fill="none" stroke="${color}" stroke-width="${weight}" stroke-linejoin="round" stroke-linecap="round" d="${d}"/>`;
  const circle = (x, y, r, color = W) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
  const rect = (x, y, w, h, radius, color = W) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${color}"/>`;
  const word = (text, size, baseline, color = W, x = 32) =>
    `<text x="${x}" y="${baseline}" font-family="Arial, PingFang SC, Microsoft YaHei, Noto Sans CJK SC, sans-serif" font-weight="bold" font-size="${size}" text-anchor="middle" fill="${color}">${text}</text>`;
  const repeat = (n, draw) => Array.from({length: n}, (_, i) =>
    `<g transform="rotate(${i * 360 / n} 32 32)">${draw(i)}</g>`).join('');
  function group(cat) {
    return (slug, name, keywords, color, art) => {
      const [a, b] = color.split('/');
      const fill = b ? `<defs><linearGradient id="bg" x1="0" x2=".15" y1="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>` : '';
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">${fill}${rect(0, 0, 64, 64, 0, b ? 'url(#bg)' : a)}${art}</svg>`;
      const data = encodeURIComponent(svg).replace(/[!'()*]/g, c => '%' + c.charCodeAt(0).toString(16));
      catalog.push({ id: 'sample.' + slug, name, cat, keywords, icon: 'data:image/svg+xml,' + data });
    };
  }

  const social = group('social');
  social('wechat', '微信', 'wechat weixin wx 聊天 朋友圈', '#22db70/#04ba58',
    path('M15 36Q8 31 8 25C8 16.8 16.2 10.4 26 10.4S44 16.7 44 25C44 33 35.8 39.5 26 39.5Q22.8 39.5 20 38.6L13 42.2Z') +
    circle(20, 22, 2.25, '#15c964') + circle(32, 22, 2.25, '#15c964') +
    path('M40.7 23.7C31.2 23.7 24 30 24 37.9S31.2 52 40.7 52C50.3 52 57.5 45.8 57.5 37.9S50.3 23.7 40.7 23.7Z', '#12c15a') +
    path('M50.7 47.2L52.6 52.8 46.5 49.7Q44 50.5 41 50.5C32.7 50.5 25.8 44.9 25.8 38S32.7 25.6 41 25.6S56.2 31.2 56.2 38Q56.2 43.3 50.7 47.2Z') +
    circle(36, 35.3, 1.85, '#0dc45f') + circle(46, 35.3, 1.85, '#0dc45f'));
  social('rednote', '小红书', 'rednote xiaohongshu xhs 笔记', '#ff314c/#ff2442', word('小红书', 18.6, 38.5));
  social('qq', 'QQ', 'qq tencent tengxun 腾讯 聊天', W,
    path('M12 52Q13 46 25 46H39Q51 46 52 52Q43 57 32 54Q21 57 12 52', '#ffb724') +
    path('M16 29Q16 8 32 8Q48 8 48 29C59 50 52 51 48 44Q44 53 32 53T16 44C12 51 5 50 16 29', K) +
    path('M19 32Q19 51 32 51Q45 51 45 32') +
    rect(24, 16.7, 6.6, 8, 3.3) + rect(33.4, 16.7, 6.6, 8, 3.3) +
    circle(28.3, 21.3, 1.55, K) + circle(35.7, 21.3, 1.55, K) +
    path('M23 27Q32 23 41 27Q33 33 23 27', '#ffb724') +
    line('M17 30Q32 36 47 30M22 33V40', 5.2, '#f03844'));
  social('weibo', '微博', 'sina weibo wb 新浪 热搜', '#ffcb38/#ffb620',
    line('M39 12A14 14 0 0 1 55 28M39 19Q48 18 48 26', 4, '#f4482f') +
    path('M10 33Q19 17 27 17Q32 17 30 24Q43 19 41 29Q56 34 48 44C36 58 0 52 10 33', '#e83230') +
    '<ellipse cx="28" cy="38" rx="16.7" ry="10.2" fill="#fff" transform="rotate(-8 28 38)"/>' +
    circle(27, 38, 7.7, K) + circle(24.4, 39.2, 2.9) + circle(30.4, 36, 1.3));
  social('telegram', 'Telegram', 'telegram tg 电报 聊天', '#42b8ec/#2097d6',
    path('M10 30L51 14Q55 12.6 54 17L48 48Q47 53 43 50L29.4 40.3Q27 38.4 30.1 35.8L44 22.5Q46 20.1 43 21.6L23.8 34.2Q21 36.1 18.1 35L10.4 32.8Q7.5 31.6 10 30'));

  const work = group('work');
  work('feishu', '飞书', 'feishu fs lark 文档 会议 办公', W,
    path('M6 27C24 35 39 22 50 11Q47 29 24 40L10 34Z', '#03c6af') +
    path('M6 27C21 40 41 33 59 16C56 32 40 47 24 51Q15 42 6 27', '#2872ff') +
    path('M24 51Q37 48 48 37Q48 49 55 55Q39 51 24 51', '#13baf3'));
  work('notion', 'Notion', 'notion nt 笔记 文档', W,
    path('M10 13L43 10 54 18V51L20 54 10 46Z', '#101010') +
    path('M15 15L42 12.7 49 17.2 21 19ZM21 22L51 20V48.3L21 51Z') +
    '<path fill="#101010" d="M24 26L32 25 43 39V27L40 26V24.5L49 24V25.5L46 26.5V46L42 46.5 30 31V45L34 45.5V47L24 47.7V46L27 45V28L24 27.5Z"/>');
  work('wps', 'WPS', 'wps office 文档 金山 表格 演示', '#ff655a/#ef343e',
    line('M21 51L10 16H54L44 50 32 26 27 37', 5.2));
  work('mail', 'Gmail', 'gmail google 谷歌 邮箱 邮件 youxiang yj', W,
    line('M11 46V20L32 35 53 20V46', 8.5, '#e4dfe0') +
    path('M7 49V21L16 28V49Z', '#4285f4') + path('M57 49V21L48 28V49Z', '#34a853') +
    path('M7 22Q7 12 14 16L32 29 50 16Q57 12 57 22L32 40Z', '#ea4335') +
    path('M7 22Q7 12 14 16L16 17.5V28.5Z', '#c52527') + path('M57 22Q57 12 50 16L48 17.5V28.5Z', '#fbbc04'));
  work('ding', '钉钉', 'dingding dd dingtalk 打卡 考勤', '#2fa2ff/#1675ff',
    path('M10 13L51 21Q55 22 52 27L42 41H47L29 57 33 43H28L30 38H24Q18 37 17 32L32 33 19 29Q13 28 13 23L34 26 16 20Q11 19 10 13'));

  const ai = group('ai');
  ai('chatgpt', 'ChatGPT', 'chatgpt openai gpt 聊天 人工智能 助手', W,
    repeat(6, () => line('M32 39.16L20.4 32.47V20.4A11.6 11.6 0 0 1 42.046 14.6', 3.3, '#101112')));
  ai('github', 'GitHub', 'github git gh 代码 开发', '#252732/#12141a',
    path('M14 25Q12 19 15 14Q20 14 25 18Q32 16 39 18Q44 14 49 14Q52 19 50 25Q54 29 53 34C53 43 47 46 38 47Q41 49 41 54V57H23V52Q14 54 11 47Q9 44 6 43Q11 41 15 46Q18 50 23 48L26 47C16 46 11 42 11 34Q10 29 14 25'));
  ai('deepseek', 'DeepSeek', 'deepseek ds 深度求索 AI 大模型', W,
    path('M6 24Q14 28 17 36C22 46 32 47 37 41Q32 40 27 33Q22 27 17 29C20 21 30 18 39 23Q45 26 48 32Q50 29 51 25Q44 22 47 14Q53 16 54 20Q56 16 62 16Q62 23 56 25Q54 43 39 49C18 56 8 41 6 24', '#466dfa') + circle(36, 27.5, 1.6));
  ai('gemini', 'Gemini', 'gemini google 谷歌 双子星 AI', W,
    '<defs><linearGradient id="g" x1=".1" x2=".9" y1=".2" y2=".8"><stop stop-color="#f15c4c"/><stop offset=".25" stop-color="#ffbf37"/><stop offset=".47" stop-color="#3bb493"/><stop offset=".76" stop-color="#4187f7"/><stop offset="1" stop-color="#8556ee"/></linearGradient></defs>' +
    path('M32 5Q35.5 28.5 59 32Q35.5 35.5 32 59Q28.5 35.5 5 32Q28.5 28.5 32 5', 'url(#g)'));
  ai('claude', 'Claude', 'claude anthropic AI 编程', '#d97757/#cf6346',
    repeat(12, i => line('M32 32L' + (i % 3 === 0 ? 35 : 32) + ' ' + [10,13,9,11][i % 4], i % 3 === 0 ? 4 : 5)));

  const media = group('media');
  media('netease', '网易云音乐', 'wangyiyunyinyue wyy wyyyy netease music 听歌', '#ff414d/#ef1420',
    line('M40 10C32 10 28 14 29 21L33 34Q35.5 42 29 43C21 44 19 33 29 29C43 22 48 37 40 45C29 57 9 45 13 30C16 17 35 13 46 22C61 35 49 55 32 55', 3.9));
  media('bili', '哔哩哔哩', 'bilibili bili blbl B站 视频 动漫', '#ff8ab0/#f46593',
    line('M20 12L27 20M44 12L37 20M16 21H48Q54 21 54 27V44Q54 50 48 50H16Q10 50 10 44V27Q10 21 16 21ZM22 32V38M42 32V38', 4.7));
  const note = 'M37 13V40A10 10 0 1 1 27 30M37 13Q39 24 50 25';
  media('douyin', '抖音', 'douyin dy tiktok 短视频 直播', '#111019',
    '<g transform="translate(-2.2 -1.8)">' + line(note, 7, '#00f5eb') + '</g><g transform="translate(2.2 1.8)">' +
    line(note, 7, '#ff0050') + '</g>' + line(note, 6.3));
  media('tencentvideo', '腾讯视频', 'tengxunshipin txsp tencent video 剧集', W,
    path('M10 14Q11 5 21 9L53 25Q65 32 53 39L21 55Q11 60 10 50Z', '#14c7fa') +
    path('M17 15Q19 10 25 13L53 26Q63 32 53 38L25 51Q19 54 17 49Z', '#68d82b') +
    path('M25 21Q25 16 30 18L54 28Q60 32 54 36L30 46Q25 48 25 43Z', '#ffb218') +
    path('M30 23L46 32 30 41Z'));
  media('spotify', 'Spotify', 'spotify music 歌曲 音乐 播客', '#121414',
    circle(32, 32, 24.5, '#1ed760') + line('M16 24Q33 19 49 27', 4.5, '#151515') +
    line('M18 32Q33 28 46 35', 3.8, '#151515') + line('M20 40Q32 36.5 43 43', 3, '#151515'));

  const life = group('life');
  life('alipay', '支付宝', 'zhifubao zfb alipay 支付 收款', '#1ba4ff/#1477fa',
    path('M28 9H35V15H51V19H35V24H48Q46 32 40 39C49 42 58 45 65 45V55Q54 52 35.5 44Q25 54 15 52C4 50 5 37 15 35Q23 33 34 37Q37 33 39 28H14V24H28V19H11V15H28Z') +
    path('M30.5 41.5Q20 37 14 40C7 44 13 51 22 47Q28 45 30.5 41.5', '#1989fb'));
  life('taobao', '淘宝', 'taobao tb 天猫 购物', '#ff8a13/#ff5100', word('淘', 46, 48));
  life('meituan', '美团', 'meituan mt 外卖 生活 团购', '#ffe453/#ffcb04', word('美团', 24, 41, '#191712'));
  life('jd', '京东', 'jingdong jd 购物 快递', '#ff4e4c/#ed1025', word('JD', 30, 43));
  life('dianping', '大众点评', 'dazhongdianping dzdp dp 美食 探店', '#ff9040/#fe580a',
    '<g transform="rotate(20 32 32)">' + path('M24 13Q29 8 37 11Q44 14 41 22L37 39Q34 45 27 42L23 40Q17 35 20 25Z') +
    rect(22, 45, 14, 10, 5) + '</g>' + circle(49, 13, 4.5) + circle(55, 21, 3.5) + circle(56, 29, 2.8));

  const travel = group('travel');
  travel('amap', '高德地图', 'gaodeditu gaode gddt gd amap 导航 路线', W,
    path('M0 0H38L0 35Z', '#0ac57c') + path('M0 44L49 0H64V6L0 63Z', '#ffbf1e') +
    path('M5 64L64 13V64Z', '#1485f9') + line('M10 33L52 10 35 55 29 37Z', 5) +
    path('M10 33L52 10 35 55 29 37Z', '#2869eb') + path('M10 33L52 10 29 37Z', '#1055cb'));
  travel('didi', '滴滴出行', 'didichuxing didi dd 打车 网约车', W,
    path('M9 14H55V36Q55 48 36 53L33 46Q47 42 47 35V22H17V35Q17 42 30 46L27 53Q9 48 9 36Z', '#fe850f'));
  travel('rail', '铁路12306', 'tielu12306 12306 tl 高铁 火车票', '#ffffff/#eef6ff',
    circle(32, 32, 23, '#0c5abe') + circle(32, 32, 18) +
    path('M18 20H46V26L36 28V38L45 40V45H19V40L28 38V28L18 26Z', '#0c5abe'));
  travel('ctrip', '携程旅行', 'xiechenglvxing xiecheng xc ctrip 酒店 机票', '#168cfb/#0456c6',
    path('M8 36Q12 19 32 21C35 14 40 13 43 14L41 22Q53 25 53 39Q47 30 36 31Q32 38 24 39L27 32Q19 31 8 36') +
    circle(19, 28, 1.5, '#0968c9') + line('M52 38Q42 50 18 48', 3.7, '#ffe14a'));
  travel('bmap', '百度地图', 'baiduditu baidu bddt map 导航', '#4e97ff/#1f62de',
    path('M0 23L64 55V64H44L0 40Z') + path('M0 46L37 64H0Z', '#30cf80') +
    path('M32 5C11 5 8 29 32 53C56 29 53 5 32 5', '#ff4752') + circle(32, 22, 8));

  const photo = group('photo');
  photo('camera', '相机', 'xiangji xj camera 拍照 摄影', '#e2e4e7/#a6a9ae',
    rect(7, 19, 50, 33, 6, '#20232b') + path('M17 21L22 13H42L47 21Z', '#20232b') +
    circle(32, 35, 13, '#777d87') + circle(32, 35, 11, '#11151c') +
    circle(32, 35, 6, '#263041') + circle(29, 32, 2.5, '#6989a5') + circle(50, 25, 2.5, '#ffd570'));
  photo('photos', '相册', 'xiangce xc zhaopian zp album photos 照片 图片', W,
    repeat(8, i => '<ellipse cx="32" cy="17.8" rx="7.4" ry="12.7" fill-opacity=".77" fill="' +
      ['#ffa800','#ff682b','#ff2357','#ab51bd','#3984ec','#1bcaed','#64c63f','#e3d211'][i] + '"/>'));
  photo('capcut', '剪映', 'jianying jy capcut 剪辑 视频', W,
    line('M54 11L11 39V47H53V40L11 15V23L54 51M12 16H46', 4.4, '#0d0d0e'));
  photo('xingtu', '醒图', 'xingtu xt 修图 retouch', '#191c25/#050507',
    path('M13 11H55L37 32 55 53H24L8 36 29 16H13Z', '#54fce3') +
    path('M10 11L36 11 18 32 36 53H10L27 32Z'));
  photo('lightroom', 'Lightroom', 'lr lightroom adobe 调色 修图', '#061c36/#00132a', word('Lr', 36, 45, '#59bfff'));

  const tools = group('tools');
  tools('clock', '时钟', 'shizhong sz clock nz 闹钟 计时器', '#14151a',
    circle(32, 32, 26.7) + repeat(12, () => line('M32 8V10.4', 1.7, K)) +
    line('M21.5 24.6L32 32 46 19.5', 3.4, K) + line('M34 27L24 51', 1.7, '#fb8532') +
    circle(32, 32, 2.7, '#fb8532'));
  tools('calculator', '计算器', 'jisuanqi jsq calculator 算数', '#575861/#272a2e',
    rect(32, 32, 32, 32, 0, '#ff9824') +
    line('M11 17H23M17 11V23M42 17H54M12 42L22 52M12 52L22 42M42 44H53M42 50H53', 3));
  const now = new Date();
  tools('calendar', '日历', 'rili rl calendar 日期 日程', W,
    word('周' + '日一二三四五六'[now.getDay()], 12, 17.5, '#f43b40') + word(now.getDate(), 36, 51, K));
  tools('notes', '备忘录', 'beiwanglu bwl notes 便签 笔记', W,
    rect(0, 0, 64, 19, 0, '#ffcd36') + line('M0 29H64M0 40H64M0 51H64', 1.4, '#dedede'));
  tools('settings', '设置', 'shezhi sz settings 系统', '#dae0e6/#9ca6b3',
    circle(32, 32, 26, '#858d96') + circle(32, 32, 23, '#464d56') +
    repeat(12, () => rect(29.4, 10.5, 5.2, 11, 1.5, '#d4dbe1')) +
    circle(32, 32, 17, '#d4dbe1') + circle(32, 32, 12.8, '#7a838f') +
    circle(32, 32, 10, '#e5ebf0') + circle(32, 32, 7.5, '#5a636b'));

  window.SAMPLE_APPS = catalog;
})();
