import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {createServer} from 'node:http';
import {blankDraft} from '../src/lib/luvich-studio.ts';
import {createPublishingMiddleware} from '../src/dev/studio-publish.mjs';
const tmp=await fs.mkdtemp(path.join(os.tmpdir(),'luvich-history-'));
const root=await fs.realpath(tmp),storage=path.join(root,'media');await fs.mkdir(storage);
const mw=createPublishingMiddleware({root,storage}),server=createServer((q,s)=>mw(q,s,()=>{s.statusCode=404;s.end();}));await new Promise(r=>server.listen(0,'127.0.0.1',r));
try{
 const origin=`http://127.0.0.1:${server.address().port}`;
 const call=async(action,data={},headers={})=>{const r=await fetch(origin+'/dev/studio-publish/',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json',...headers},body:JSON.stringify({id:'test-id',action,...data})});return {code:r.status,...await r.json()};};
 const draft={...blankDraft(),title:'History test',slug:'history-test',body:'Version one',published:'2026-01-01'};
 const save=await call('save',{draft});assert.equal(save.code,200,JSON.stringify(save));
 const published=await call('publish',{draft,expected:save.receipt,confirm:true});assert.equal(published.code,200,JSON.stringify(published));
 const relative=published.relative,file=path.join(root,published.path),revision=published.revision;
 const first=await fs.readFile(file,'utf8');
 assert.deepEqual((await call('history-list',{relative})).versions,[]);
 assert.equal((await call('history-snapshot',{relative,revision,confirm:false})).code,400);
 assert.equal((await call('history-snapshot',{relative,revision:'0'.repeat(64),confirm:true})).code,400);
 assert.equal((await call('history-list',{relative},{Origin:'http://evil.test'})).code,403);
 const snap=await call('history-snapshot',{relative,revision,confirm:true});assert.equal(snap.code,200,JSON.stringify(snap));assert.equal(await fs.readFile(path.join(root,snap.path),'utf8'),first);
 const list=await call('history-list',{relative});assert.equal(list.versions.length,1);const versionId=list.versions[0].id;
 assert.equal((await call('history-open',{relative,versionId:'../../etc/passwd'})).code,400);
 const old=await call('history-open',{relative,versionId});assert.equal(old.markdown,first);assert.equal(old.snapshotRevision,revision);assert.equal(await fs.readFile(file,'utf8'),first);
 const changed={...draft,body:'Version two'};const saved=await call('save',{draft:changed,expected:save.receipt});assert.equal(saved.code,200);
 const update=await call('update',{draft:changed,relative,revision,expected:saved.receipt,confirm:true});assert.equal(update.code,200,JSON.stringify(update));assert.match(await fs.readFile(file,'utf8'),/Version two/);
 assert.equal((await call('history-list',{relative})).versions.length,2);
 const reopened=await call('history-open',{relative,versionId});assert.equal(reopened.revision,update.revision);assert.equal(reopened.draft.body.trim(),'Version one');assert.match(await fs.readFile(file,'utf8'),/Version two/);
 // A different article cannot open another article's snapshot.
 const another={...draft,slug:'other',title:'Other'};const otherSave=await call('save',{draft:another,expected:saved.receipt});const other=await call('publish',{draft:another,expected:otherSave.receipt,confirm:true});assert.equal(other.code,200);assert.equal((await call('history-open',{relative:other.relative,versionId})).code,400);
 // External changes after opening a snapshot are protected by the same revision check.
 const restoreSave=await call('save',{draft:reopened.draft,expected:otherSave.receipt});assert.equal(restoreSave.code,200,JSON.stringify(restoreSave));await fs.appendFile(file,'\nExternal edit');
 assert.equal((await call('update',{relative,draft:reopened.draft,revision:reopened.revision,expected:restoreSave.receipt,confirm:true})).code,400);assert.match(await fs.readFile(file,'utf8'),/External edit/);
 // Symlinked snapshot files are not listed or opened.
 const fake='00000000-0000-4000-8000-000000000000';await fs.symlink(file,path.join(path.dirname(path.join(root,snap.path)),fake+'.md'));
 assert.equal((await call('history-list',{relative})).versions.length,2);assert.equal((await call('history-open',{relative,versionId:fake})).code,400);
 console.log('Studio history: scoped snapshots, exact download, read-only open, revision conflict, origin and path checks PASS');
}finally{await new Promise(r=>server.close(r));await fs.rm(tmp,{recursive:true,force:true});}
