import {test} from 'node:test';
import {readFileSync, readdirSync} from 'node:fs';
import assert from 'node:assert/strict';

test('all direct and transitive client imports use the same release as the HTML',()=>{
  const root=new URL('../public/',import.meta.url);
  const files=readdirSync(root);
  const read=f=>readFileSync(new URL(f,root),'utf8');
  const html=read('index.html');
  const version=html.match(/app\.js\?v=(\w+)/)[1];
  const preloaded=new Set([...html.matchAll(/rel="modulepreload" href="\.\/(.+?)\?v=(\w+)"/g)].map(([,file,v])=>{
    assert.equal(v,version);
    return file;
  }));
  for(const filename of files.filter(f=>f.endsWith('.js'))) {
    for(const [,file,v] of read(filename).matchAll(/from ["']\.\/([\w-]+\.js)(?:\?v=(\w+))?["']/g)) {
      assert.ok(files.includes(file),file);
      assert.equal(v,version,filename+' imports '+file);
      assert.ok(preloaded.has(file),file+' preloaded');
    }
  }
  assert.ok(read('admin.html').includes('admin.js?v='+version));
});
