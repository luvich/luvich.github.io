import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {blankDraft} from '../src/lib/luvich-studio.ts';
import {createPublishingMiddleware} from '../src/dev/studio-publish.mjs';
const tmp=await fs.mkdtemp(path.join(os.tmpdir(),'luvich-publish-test-'));const root=path.join(tmp,'repo'),storage=path.join(tmp,'media');await fs.mkdir(root);await fs.mkdir(storage);
const bytes=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jVZkAAAAASUVORK5CYII=','base64');const name=createHash('sha256').update(bytes).digest('hex')+'.png';await fs.writeFile(path.join(storage,name),bytes);
const asset='/images/luvich-media/'+name;
const mw=createPublishingMiddleware({root,storage});const server=createServer((req,res)=>mw(req,res,()=>{res.statusCode=404;res.end();}));await new Promise(r=>server.listen(0,'127.0.0.1',r));
try{
 const origin=`http://127.0.0.1:${server.address().port}`;
 const draft={...blankDraft(),title:'Test 7.4',slug:'test-publish',body:`## Test\n\n![Demo](${asset})\n\n::lab{kind="figure" lang="vi" src="${asset}" alt="Demo"}`,image:asset,translationKey:'test-pair',published:'2026-01-01'};
 const call=async (action,d=draft,extra={},headers={})=>{const r=await fetch(origin+'/dev/studio-publish/',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json',...headers},body:JSON.stringify({id:'test-id',action,draft:d,...extra})});return {...await r.json(),status:r.status};};
 assert.equal((await call('save',draft,{}, {Origin:'https://evil.test'})).status,403);
 assert.equal((await call('save',{...draft,slug:'../bad'})).status,400);
 assert.equal((await call('save',{...draft,body:'<script>bad</script>'})).status,400);
 assert.equal((await call('save',{...draft,body:'![bad](https://example.com/x.png)'})).status,400);
 assert.equal((await call('save',{...draft,body:'![missing](/images/missing.png)'})).status,400);
 assert.equal((await call('save',{...draft,body:'![missing](/images/luvich-media/'+'a'.repeat(64)+'.png)'})).status,400);
 const saved=await call('save');assert.equal(saved.status,200,JSON.stringify(saved));assert.equal(saved.assets,1);assert.match(await fs.readFile(path.join(root,saved.path),'utf8'),/^draft: true$/m);
 await assert.rejects(fs.access(path.join(root,'public')));await assert.rejects(fs.access(path.join(root,'src')));
 assert.equal((await call('save',{...draft,title:'Changed'})).status,400);
 const changed={...draft,title:'Changed'};const updated=await call('save',changed,{expected:saved.receipt});assert.equal(updated.status,200);
 assert.equal((await call('publish',changed,{expected:updated.receipt})).status,400);
 assert.equal((await call('publish',draft,{expected:updated.receipt,confirm:true})).status,400);
 // Inject a conflicting asset; no article may be created.
 const publicDir=path.join(root,'public/images/luvich-media');await fs.mkdir(publicDir,{recursive:true});await fs.writeFile(path.join(publicDir,name),'bad');
 assert.equal((await call('publish',changed,{expected:updated.receipt,confirm:true})).status,400);
 await assert.rejects(fs.access(path.join(root,'src/content/posts/studio/vi/test-publish.md')));await fs.unlink(path.join(publicDir,name));
 const published=await call('publish',changed,{expected:updated.receipt,confirm:true});assert.equal(published.status,200,JSON.stringify(published));assert.match(await fs.readFile(path.join(root,published.path),'utf8'),/^draft: false$/m);assert.deepEqual(await fs.readFile(path.join(publicDir,name)),bytes);assert.match(await fs.readFile(path.join(root,saved.path),'utf8'),/^draft: true$/m);
 assert.equal((await call('publish',changed,{expected:updated.receipt,confirm:true})).status,400);
 const same={...draft,slug:'another'};const s=await call('save',same,{id:'second'});assert.equal(s.status,200);assert.equal((await call('publish',same,{id:'second',expected:s.receipt,confirm:true})).status,400);
 const en={...draft,lang:'en',slug:'test-publish'};const e=await call('save',en,{id:'third'});assert.equal(e.status,200);assert.equal((await call('publish',en,{id:'third',expected:e.receipt,confirm:true})).status,200);
 // Legacy unquoted YAML key also prevents same-language duplicates.
 await fs.mkdir(path.join(root,'src/content/posts/legacy'),{recursive:true});await fs.writeFile(path.join(root,'src/content/posts/legacy/old.md'),'---\ntranslationKey: legacy-pair\nlang: vi\n---\nOld');
 const legacy={...draft,slug:'legacy-test',translationKey:'legacy-pair'};const l=await call('save',legacy,{id:'legacy'});assert.equal(l.status,200);assert.equal((await call('publish',legacy,{id:'legacy',expected:l.receipt,confirm:true})).status,400);
 // A conflict on the second asset rolls back the first newly copied asset.
 const makeAsset=async n=>{const b=Buffer.concat([bytes,Buffer.from([n])]);const id=createHash('sha256').update(b).digest('hex')+'.png';await fs.writeFile(path.join(storage,id),b);return id;};
 const first=await makeAsset(1),second=await makeAsset(2);await fs.writeFile(path.join(publicDir,second),'conflict');
 const rollback={...draft,slug:'rollback',translationKey:'',image:'/images/luvich-media/'+first,body:`![Second](/images/luvich-media/${second})`};const rb=await call('save',rollback,{id:'rollback'});assert.equal(rb.status,200);assert.equal((await call('publish',rollback,{id:'rollback',expected:rb.receipt,confirm:true})).status,400);await assert.rejects(fs.access(path.join(publicDir,first)));assert.equal(await fs.readFile(path.join(publicDir,second),'utf8'),'conflict');await assert.rejects(fs.access(path.join(root,'src/content/posts/studio/vi/rollback.md')));
 console.log('Publishing: local-only HTTP, draft isolation, collision, stale snapshot, image validation, explicit confirmation, translation and promotion PASS');
}finally{await new Promise(r=>server.close(r));await fs.rm(tmp,{recursive:true,force:true});}
