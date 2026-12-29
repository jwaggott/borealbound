import {execFileSync} from 'node:child_process';
import {cpSync,existsSync,mkdirSync,readFileSync,readdirSync,rmSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {build} from 'esbuild';
rmSync('dist',{recursive:true,force:true});
mkdirSync('dist');
for(const name of ['assets','data','ui','planner.js','app.js'])cpSync(name,'dist/'+name,{recursive:true});
await build({entryPoints:['app.js'],bundle:true,minify:true,format:'esm',target:'es2022',outfile:'dist/boreal.js'});
let html=readFileSync('index.html','utf8');
const current={};
for(const [file,key] of [['boreal.js','script'],['style.css','styles']]){
 const bytes=readFileSync(file==='style.css'?file:'dist/'+file);
 const digest=createHash('sha256').update(bytes).digest('hex').slice(0,12);
 const output=file.replace(/\.(js|css)$/,'.'+digest+'.$1');
 writeFileSync('dist/'+output,bytes);writeFileSync(output,bytes);current[key]=output;
 if(file==='boreal.js'){
  rmSync('dist/boreal.js');
  html=html.replace(/src="(?:app|boreal\.[a-f0-9]{12})\.js"/,`src="${output}"`);
 }else html=html.replace(/href="style(?:\.[a-f0-9]{12})?\.css"/,`href="${output}"`);
}
// Keep recent entry assets so a cached older HTML page can still load safely.
let history=existsSync('branch-release.json')?readFileSync('branch-release.json','utf8'):null;
// Repeated uncommitted drafts must not evict the last published generations.
try{
 const root=execFileSync('git',['rev-parse','--show-toplevel'],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();
 if(root===process.cwd()){
  try{history=execFileSync('git',['show','HEAD:branch-release.json'],{encoding:'utf8',stdio:['ignore','pipe','ignore']});}catch{history=null;}
 }
}catch{}
const prior=history?JSON.parse(history):{releases:[]};
const valid=release=>/^boreal\.[a-f0-9]{12}\.js$/.test(release?.script)&&/^style\.[a-f0-9]{12}\.css$/.test(release?.styles);
if(!Array.isArray(prior.releases)||!prior.releases.every(valid))throw Error('Invalid branch release history. Restore branch-release.json before building.');
const releases=[current,...prior.releases.filter(release=>release.script!==current.script||release.styles!==current.styles)].slice(0,5);
const retained=new Set(releases.flatMap(release=>[release.script,release.styles]));
for(const file of retained){if(!existsSync(file))throw Error('Missing retained entry asset: '+file);cpSync(file,'dist/'+file);}
for(const file of readdirSync('.'))if(/^(?:boreal\.[a-f0-9]{12}\.js|style\.[a-f0-9]{12}\.css)$/.test(file)&&!retained.has(file))rmSync(file);
writeFileSync('branch-release.json',JSON.stringify({version:1,releases},null,2)+'\n');
writeFileSync('index.html',html);writeFileSync('dist/index.html',html);writeFileSync('dist/.nojekyll','');
console.log('Built versioned static app and branch entry assets; retained '+releases.length+' release generations.');
