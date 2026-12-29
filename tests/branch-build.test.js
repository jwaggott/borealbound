import test from 'node:test';
import assert from 'node:assert/strict';
import {cpSync,existsSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
test('branch builds retain recent assets, remain stable and preserve unrelated files',()=>{
 const root=mkdtempSync(join(tmpdir(),'boreal-branch-'));
 try{
  for(const name of ['app.js','planner.js','style.css','index.html','data','ui','assets'])cpSync(resolve(name),join(root,name),{recursive:true});
  writeFileSync(join(root,'boreal.notes.js'),'keep this');writeFileSync(join(root,'style.custom.css'),'keep this too');
  const style=readFileSync(join(root,'style.css'),'utf8'),styles=[];
  const build=()=>execFileSync(process.execPath,[resolve('scripts/build-pages.mjs')],{cwd:root,stdio:'pipe'});
  for(let i=0;i<7;i++){
   writeFileSync(join(root,'style.css'),style+'\n/* generation '+i+' */\n');build();
   styles.push(JSON.parse(readFileSync(join(root,'branch-release.json'),'utf8')).releases[0].styles);
  }
  const before=readFileSync(join(root,'branch-release.json'),'utf8');build();assert.equal(readFileSync(join(root,'branch-release.json'),'utf8'),before);
  const history=JSON.parse(before);assert.equal(history.releases.length,5);
  for(const release of history.releases)for(const file of [release.script,release.styles])assert.deepEqual(readFileSync(join(root,file)),readFileSync(join(root,'dist',file)));
  assert.equal(existsSync(join(root,styles[0])),false);assert.equal(existsSync(join(root,styles[1])),false);
  assert.equal(readFileSync(join(root,'boreal.notes.js'),'utf8'),'keep this');assert.equal(readFileSync(join(root,'style.custom.css'),'utf8'),'keep this too');
  assert.equal(readFileSync(join(root,'index.html'),'utf8'),readFileSync(join(root,'dist/index.html'),'utf8'));
 }finally{rmSync(root,{recursive:true,force:true});}
});

test('uncommitted draft builds do not evict a committed branch release',()=>{
 const root=mkdtempSync(join(tmpdir(),'boreal-drafts-'));
 try{
  for(const name of ['app.js','planner.js','style.css','index.html','data','ui','assets'])cpSync(resolve(name),join(root,name),{recursive:true});
  const git=(...args)=>execFileSync('git',args,{cwd:root,stdio:'pipe'});git('init');
  const build=()=>execFileSync(process.execPath,[resolve('scripts/build-pages.mjs')],{cwd:root,stdio:'pipe'});build();
  const initial=JSON.parse(readFileSync(join(root,'branch-release.json'),'utf8')).releases[0];
  git('add','index.html','branch-release.json',initial.script,initial.styles);
  git('-c','user.name=Build Test','-c','user.email=build@example.test','-c','commit.gpgsign=false','commit','-m','Fixture release');
  const style=readFileSync(join(root,'style.css'),'utf8');
  for(let i=0;i<7;i++){writeFileSync(join(root,'style.css'),style+'\n/* draft '+i+' */\n');build();}
  const history=JSON.parse(readFileSync(join(root,'branch-release.json'),'utf8'));
  assert.equal(history.releases.length,2);assert.deepEqual(history.releases[1],initial);
  assert.ok(existsSync(join(root,initial.script))&&existsSync(join(root,initial.styles)));
 }finally{rmSync(root,{recursive:true,force:true});}
});
