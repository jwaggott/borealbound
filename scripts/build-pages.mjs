import {cpSync,mkdirSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {build} from 'esbuild';
rmSync('dist',{recursive:true,force:true});
mkdirSync('dist');
for(const name of ['assets','data','ui','planner.js','app.js'])cpSync(name,'dist/'+name,{recursive:true});
await build({entryPoints:['app.js'],bundle:true,format:'esm',target:'es2022',outfile:'dist/boreal.js'});
let html=readFileSync('index.html','utf8');
for(const [file,source] of [['boreal.js','app.js'],['style.css','style.css']]){
 const bytes=readFileSync(file==='style.css'?file:'dist/'+file);
 const digest=createHash('sha256').update(bytes).digest('hex').slice(0,12);
 const output=file.replace(/\.(js|css)$/,'.'+digest+'.$1');
 writeFileSync('dist/'+output,bytes);
 if(file==='boreal.js')rmSync('dist/boreal.js');
 html=html.replace(source,output);
}
writeFileSync('dist/index.html',html);
writeFileSync('dist/.nojekyll','');
console.log('Built versioned static app in dist/');
