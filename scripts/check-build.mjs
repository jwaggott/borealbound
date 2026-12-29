import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
const html=readFileSync('dist/index.html','utf8');
for(const reference of [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(match=>match[1]).filter(value=>!value.startsWith('#')&&!value.startsWith('https:'))){
 assert.ok(existsSync('dist/'+reference),'Missing published file: '+reference);
}
assert.match(html,/boreal\.[a-f0-9]{12}\.js/);
assert.match(html,/style\.[a-f0-9]{12}\.css/);
assert.ok(existsSync('dist/assets/trip-desk.png'));
for(const name of ['server.js','tests','AGENTS.md','.git','node_modules'])assert.equal(existsSync('dist/'+name),false,'Development file entered release: '+name);
console.log('Static references, content-versioned assets and development-file exclusions passed.');

assert.equal(readFileSync('index.html','utf8'),html,'Branch and artifact entry pages differ');
const history=JSON.parse(readFileSync('branch-release.json','utf8'));
assert.ok(history.releases.length>=1&&history.releases.length<=5);
for(const release of history.releases)for(const file of [release.script,release.styles])assert.deepEqual(readFileSync(file),readFileSync('dist/'+file));
if(process.env.GITHUB_ACTIONS==='true')assert.equal(execFileSync('git',['status','--porcelain','--','index.html','branch-release.json',':(glob)boreal.*.js',':(glob)style.*.css'],{encoding:'utf8'}).trim(),'','Run npm run build and commit its generated branch entry assets.');
console.log('Branch entry assets match the tested artifact; recent generations remain available.');
