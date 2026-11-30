import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {blankDraft} from '../src/lib/luvich-studio.ts';
import {createPublishingMiddleware} from '../src/dev/studio-publish.mjs';
import {addDraft,restoreLibrary,saveActive} from '../src/lib/luvich-studio-library.ts';
const tmp=await fs.mkdtemp(path.join(os.tmpdir(),'luvich-articles-test-'));const root=path.join(tmp,'repo'),storage=path.join(tmp,'media');await fs.mkdir(root);await fs.mkdir(storage);
const mw=createPublishingMiddleware({root,storage});const server=createServer((req,res)=>mw(req,res,()=>{res.statusCode=404;res.end();}));await new Promise(r=>server.listen(0,'127.0.0.1',r));
try{
 const origin=`http://127.0.0.1:${server.address().port}`;
 const call=async(action,data={},headers={})=>{const r=await fetch(origin+'/dev/studio-publish/',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json',...headers},body:JSON.stringify({id:'test-id',action,...data})});return {code:r.status,...await r.json()};};
 const d={...blankDraft(),title:'Article fixture',slug:'test',body:'First body',published:'2026-01-01',translationKey:'pair'};
 assert.deepEqual((await call('list')).articles,[]);assert.equal((await call('list',{}, {Origin:'http://evil.test'})).code,403);
 const s=await call('save',{draft:d});assert.equal(s.code,200);
 const p=await call('publish',{draft:d,expected:s.receipt,confirm:true});assert.equal(p.code,200,JSON.stringify(p));assert.equal(p.relative,'studio/vi/test.md');
 const file=path.join(root,p.path);const base=await fs.readFile(file,'utf8');await fs.writeFile(file,base.replace('toc: true','toc: true\n# kept metadata\ntags: [one, two]\ncustomField: preserved'));
 const legacy=path.join(root,'src/content/posts/legacy.md');await fs.writeFile(legacy,'---\ntitle: Legacy\n---\nLegacy');
 const list=await call('list');assert.equal(list.articles.length,2);assert.equal(list.articles.find(x=>x.relative===p.relative).absolute,await fs.realpath(file));assert.equal(list.articles.find(x=>x.relative===p.relative).url,p.url);assert.equal(list.articles.find(x=>x.relative==='legacy.md').editable,false);assert.equal(list.articles.find(x=>x.relative===p.relative).editable,true);
 const a=await call('open',{relative:p.relative});assert.equal(a.code,200,JSON.stringify(a));assert.equal(a.draft.title,d.title);assert.equal(a.absolute,await fs.realpath(file));assert.equal((await call('open',{relative:'../../secret.md'})).code,400);assert.equal((await call('open',{relative:'legacy.md'})).code,400);
 const bytes=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jVZkAAAAASUVORK5CYII=','base64');const name=createHash('sha256').update(bytes).digest('hex')+'.png';await fs.writeFile(path.join(storage,name),bytes);const updated={...a.draft,title:'Updated fixture',body:a.draft.body+'\n\n![Test](/images/luvich-media/'+name+')\n'};
 const saved=await call('save',{draft:updated,expected:s.receipt});assert.equal(saved.code,200,JSON.stringify(saved));const req={draft:updated,relative:a.relative,revision:a.revision,expected:saved.receipt,confirm:true};
 assert.equal((await call('update',{...req,confirm:false})).code,400);assert.equal((await call('update',{...req,revision:'0'.repeat(64)})).code,400);assert.equal((await call('publish',req)).code,400);
 const old=await fs.readFile(file,'utf8');const result=await call('update',req);assert.equal(result.code,200,JSON.stringify(result));assert.equal(await fs.readFile(path.join(root,result.backup),'utf8'),old);const actual=await fs.readFile(file,'utf8');assert.match(actual,/title: "?Updated fixture"?/);assert.match(actual,/customField: preserved/);assert.match(actual,/# kept metadata/);assert.match(actual,/tags: \[ one, two \]|tags: \[one, two\]/);assert.match(actual,/draft: false/);assert.ok(actual.includes(updated.body));assert.deepEqual(await fs.readFile(path.join(root,'public/images/luvich-media',name)),bytes);
 // The canonical article can be opened after private media has been deleted.
 await fs.unlink(path.join(storage,name));const opened=await call('open',{relative:p.relative});assert.equal(opened.revision,result.revision);const savedAgain=await call('save',{draft:opened.draft,expected:saved.receipt});assert.equal(savedAgain.code,200,JSON.stringify(savedAgain));
 // Simulate an external VS Code write; Studio must not overwrite it.
 const external=actual+'\nExternal edit\n';await fs.writeFile(file,external);const conflict=await call('update',{draft:opened.draft,relative:p.relative,revision:opened.revision,expected:savedAgain.receipt,confirm:true});assert.equal(conflict.code,400);assert.match(conflict.error,/Xung đột/);assert.equal(await fs.readFile(file,'utf8'),external);
 // Promotion failure on a second asset leaves the current article and public assets intact.
 const newest=await call('open',{relative:p.relative});const make=async n=>{const b=Buffer.concat([bytes,Buffer.from([n])]);const name=createHash('sha256').update(b).digest('hex')+'.png';await fs.writeFile(path.join(storage,name),b);return name;};const first=await make(11),second=await make(12);const publicDir=path.join(root,'public/images/luvich-media');await fs.writeFile(path.join(publicDir,second),'conflicting bytes');const rb={...newest.draft,image:'/images/luvich-media/'+first,body:newest.draft.body+'\n![Second](/images/luvich-media/'+second+')'};const rbSaved=await call('save',{draft:rb,expected:savedAgain.receipt});assert.equal(rbSaved.code,200,JSON.stringify(rbSaved));const failed=await call('update',{draft:rb,relative:p.relative,revision:newest.revision,expected:rbSaved.receipt,confirm:true});assert.equal(failed.code,400);await assert.rejects(fs.access(path.join(publicDir,first)));assert.equal(await fs.readFile(file,'utf8'),external);assert.equal(await fs.readFile(path.join(publicDir,second),'utf8'),'conflicting bytes');
 // A symlink must not be opened as an article.
 await fs.symlink(file,path.join(root,'src/content/posts/studio/vi/link.md'));assert.equal((await call('open',{relative:'studio/vi/link.md'})).code,400);
 // Binding survives reload and editing; old drafts remain present.
 let library=restoreLibrary(null,null,'old',1);library=addDraft(library,'new',2,a.draft);library.records[1].article={relative:a.relative,revision:a.revision,url:a.url};library=restoreLibrary(JSON.stringify(library),null,'unused',3);library=saveActive(library,updated,4);assert.equal(library.records.length,2);assert.equal(library.records[1].article.revision,a.revision);
 console.log('Article management: list/open, local-only API, revision conflicts, metadata preservation, backup, media promotion/reuse/rollback, binding persistence PASS');
}finally{await new Promise(r=>server.close(r));await fs.rm(tmp,{recursive:true,force:true});}
