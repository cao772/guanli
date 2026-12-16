// Build a dependency-free, single-file copy of the public demo.
const fs = require("node:fs");
const path = require("node:path");
const dir = path.resolve(__dirname,"..");
const read = name=>fs.readFileSync(path.join(dir,name),"utf8");
const css = read("preview/garden.css").replace(/url\(\.\.\/assets\/(garden|objects)\.webp\)/g,(_,name)=>{
  const src=fs.readFileSync(path.join(dir,"assets",name+".webp"));
  return "url(data:image/webp;base64,"+src.toString("base64")+")";
});
const html = read("preview/index.html")
  .replace('<link rel="stylesheet" href="garden.css">',()=>"<style>"+css+"</style>")
  .replace(/<script src="(model|garden)\.js"><\/script>/g,(_,name)=>"<script>"+read("preview/"+name+".js")+"</script>");
if (/<script src|<link rel="stylesheet"|url\(\.\.\//.test(html)) throw Error("Unbundled dependency");
const out=path.join(dir,"dist");
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,"小满-项目花园.html"),html);
console.log("dist/小满-项目花园.html");
