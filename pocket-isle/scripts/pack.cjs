// Package a self-contained, offline preview. This does not include the Android bridge.
const path=require('node:path'),fs=require('node:fs');
const web=path.resolve(__dirname,'../web'),read=name=>fs.readFileSync(path.join(web,name),'utf8');
const output=path.resolve(__dirname,'../build/preview');
const image=fs.readFileSync(path.join(web,'assets/coast.png')).toString('base64');
const css=read('style.css').replaceAll('assets/coast.png','data:image/png;base64,'+image);
const scripts=[];
let page=read('index.html').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
 .replace(/<script defer src="([\w.]+)"><\/script>/g,(_,src)=>{
   scripts.push('<script>'+read(src).replace(/<\/script/ig,'<\\/script')+'</script>');return '';
 });
page=page.replace('</body>',()=>scripts.join('\n')+'\n</body>');
fs.mkdirSync(output,{recursive:true});
fs.writeFileSync(path.join(output,'Pocket-Isle.html'),page);
console.log('Ready: build/preview/Pocket-Isle.html');

