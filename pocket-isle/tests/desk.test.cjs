const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const file=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
const w={};
for(const name of ['classify','sample','model'])new Function('window',file('web/'+name+'.js'))(w);
const rules=w.IsleRules,samples=w.SAMPLE_APPS,make=raw=>{const m=w.IsleModel.create(raw);m.sync(samples);return m};
test('package name, title, system category, unknown fallback',()=>{
 for(const [name,pkg,category,expected] of [['WeChat','com.tencent.mm',-1,'social'],['高德地图','',-1,'travel'],['ChatGPT','',-1,'ai'],['相机','',-1,'photo'],['企业微信','',-1,'work'],['Unknown','',0,'game'],['未识别','',-1,'other'],['未识别','',7,'work'],['手机银行','',-1,'life'],['音乐播放器','',-1,'media']])
  assert.equal(rules.classify({name,pkg,category}),expected,name);
});
test('offline catalog and pinyin',()=>{
 const m=make();
 assert.equal(new Set(samples.map(a=>a.id)).size,40);
 assert.equal(m.active().length,8);
 assert.equal(m.pins().length,5);
 for(const [q,name] of [['WX','微信'],['xhs','小红书'],['gddt','高德地图'],['gaodeditu','高德地图']])assert.ok(m.search(q).some(a=>a.name===name));
});
test('custom folder, rename, restore after restart, delete without uninstalling',()=>{
 const m=make(),a=m.search('微信')[0],old=m.cat(a);
 const id=m.rename(null,'通勤');m.assign(id,[a.id]);m.rename(id,'上下班');
 assert.throws(()=>m.rename(null,'上下班'));
 const other=make(JSON.parse(JSON.stringify(m.s)));
 assert.equal(other.group(id)[0].id,a.id);assert.equal(other.search('上下班').length,1);
 other.remove(id);assert.equal(other.cat(other.get(a.id)),old);assert.equal(other.search().length,40);
});
test('seven local calendar days, dedup, privacy switch and uninstall',()=>{
 const m=make(),app=m.pins()[0],id=app.id;
 const today=new Date(2026,11,16,22);
 m.record(id,new Date(2026,11,9,23));m.record(id,new Date(2026,11,10,1));m.record(id,today);m.record(id,today);
 assert.equal(m.stats(today).totals[6],2);assert.equal(m.stats(today).used,1);
 assert.equal(m.recent().length,1);assert.equal(m.s.log.length,3);
 m.s.track=false;m.record(id,today);assert.equal(m.s.log.length,3);
 m.sync(samples.filter(a=>a.id!==id));assert.equal(m.pins().length,4);assert.equal(m.s.log.length,0);
});
test('offline Android bridge and page assets',()=>{
 const xml=file('app/src/main/AndroidManifest.xml'),java=file('app/src/main/java/com/qiyu/isle/MainActivity.java');
 assert.ok(!xml.includes('uses-permission')&&xml.includes('android.intent.category.HOME'));
 for(const match of file('web/index.html').matchAll(/(?:src|href)="([^"]+)"/g))assert.ok(file('web/'+match[1]).length);
 const js=file('web/app.js');new Function(js);
 for(const m of js.matchAll(/native\.(\w+)\(/g))assert.ok(java.includes(' '+m[1]+'('),m[1]);
});

