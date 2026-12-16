// Test the packaged local preview in headless Chrome, using a new temporary profile per viewport.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {pathToFileURL}=require('node:url'),{spawnSync}=require('node:child_process');
const page=fs.readFileSync(path.resolve(__dirname,'../build/preview/Pocket-Isle.html'),'utf8');
function check(){
 const one=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
 function ok(v,label){if(!v)throw Error(label)}
 function click(s){ok(one(s),'Missing '+s);one(s).click()}
 function fill(s,x){const el=one(s);el.value=x;el.dispatchEvent(new Event('input',{bubbles:true}))}
 function width(){ok(document.documentElement.scrollWidth<=window.innerWidth+1,'Horizontal scrolling')}
 try{
  ok(all('.folder').length===8,'categories');ok(all('.favorites button').length===5,'pins');width();
  const hero=one('.hero').getBoundingClientRect(),search=one('.search').getBoundingClientRect();
  ok(one('#date').getBoundingClientRect().bottom<search.top&&search.bottom<=hero.bottom,'header geometry');
  for(const el of all('.folder'))ok(el.scrollWidth<=el.clientWidth+24,'card overflow');
  click('.orb');ok(document.documentElement.classList.contains('night'),'night mode');
  click('.folder');ok(one('#dialogTitle').textContent==='社交通讯','open category');
  click('#sheet [data-act=open]');click('[data-act=recent]');ok(all('.favorites .tile').length===1,'recent');
  click('.search');fill('#query','gddt');ok(one('#results').textContent.includes('高德地图'),'search');
  click('#results [data-act=open]');click('nav [data-id=stats]');
  ok(one('.metrics b').textContent==='2','launch history');width();
  click('nav [data-id=home]');click('[data-act=new]');fill('#name','周末');click('[data-act=store]');
  click('#choices [data-act=pick]');click('[data-act=finish]');
  ok(all('.folder').length===9,'custom category');width();
  click('[data-act=editPins]');click('#selection .tile');click('[data-act=finish]');
  ok(all('.favorites [data-act=open]').length===4,'unpin');
  click('nav [data-id=settings]');click('[data-act=track]');click('[data-act=erase]');
  click('nav [data-id=stats]');ok(one('main').textContent.includes('已关闭'),'privacy');
  parent.document.documentElement.dataset.result='passed-'+window.innerWidth;
 }catch(err){parent.document.documentElement.dataset.result='failed-'+err.message}
}
for(const size of ['390,844','1280,900']){
 const folder=fs.mkdtempSync(path.join(os.tmpdir(),'isle-'));
 try{
  const file=path.join(folder,'check.html');
  // Chrome enforces a minimum desktop window width of 500px. Test the page inside
  // an explicitly sized iframe, then verify its actual innerWidth in the result.
  const [width,height]=size.split(',');
  const body=page.replace('</body>',()=>'<script>('+check.toString()+')();</script></body>');
  const src=body.replaceAll('&','&amp;').replaceAll('"','&quot;');
  fs.writeFileSync(file,'<!doctype html><meta charset="utf-8"><style>*{border:0;margin:0}</style><iframe width="'+width+'" height="'+height+'" srcdoc="'+src+'"></iframe>');
  const result=spawnSync(process.env.CHROME||'google-chrome',['--headless','--disable-gpu','--no-first-run',
    '--disable-background-networking','--user-data-dir='+path.join(folder,'profile'),'--window-size=1340,980','--dump-dom',pathToFileURL(file).href],
    {encoding:'utf8',maxBuffer:15000000,timeout:35000});
  if(result.error)throw result.error;
  const status=(result.stdout||'').match(/<html[^>]*data-result="([^"]+)"/)?.[1];
  if(status!=='passed-'+width)throw Error('Preview '+size+' '+(status||result.stderr.slice(-800)));
  console.log('Offline UI '+size+' '+status);
 }finally{fs.rmSync(folder,{recursive:true,force:true})}
}

