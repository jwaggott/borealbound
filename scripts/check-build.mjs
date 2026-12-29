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
