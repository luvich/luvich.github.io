import assert from 'node:assert/strict';
import {blankDraft,restoreDraft,exportDraft} from '../src/lib/luvich-studio.ts';
import {renderStudio} from '../src/dev/studio-preview.mjs';
const d={...blankDraft(),title:'Test: "VI"',slug:'test-vi',series:'tensor-universe',seriesOrder:'1',body:'## Test\n\n$x^2$'};
assert.deepEqual(restoreDraft(JSON.stringify(d)),d);const out=exportDraft(d);assert.equal(out.filename,'test-vi.md');assert.match(out.markdown,/draft: true/);assert.match(out.markdown,/seriesOrder: 1/);assert.throws(()=>exportDraft({...d,slug:'../oops'}));assert.throws(()=>exportDraft({...d,world:'literature'}));assert.throws(()=>exportDraft({...d,published:'2026-02-30'}));assert.throws(()=>restoreDraft('{}'));
const html=await renderStudio('## Test\n\n$x^2$\n\n:::theorem\nTest theorem\n:::\n\n::lab{kind="tensor" lang="vi"}','vi');assert.match(html,/class="katex"/);assert.match(html,/lm-theorem/);assert.match(html,/src="\/lab-embed\/vi\/tensor\//);assert.match(html,/data-luvich-embed/);
const lit=await renderStudio('::::parallel\n:::original{lang="fr"}\nBonjour\n:::\n\n:::translation{lang="vi"}\nXin chào\n:::\n::::','vi');assert.match(lit,/ll-parallel/);assert.match(lit,/type="radio"/);await assert.rejects(()=>renderStudio('<script>alert(1)</script>','vi'));await assert.rejects(()=>renderStudio('::lab{kind="bad"}','vi'));console.log('Studio draft export, validation and real Markdown preview PASS');
import {labCatalog,initialLab,labSnippet,mathBlocks,literatureBlocks,blockSnippet} from '../src/lib/luvich-component-library.ts';
for(const lang of ['vi','en']){
 for(const kind of Object.keys(labCatalog)){const result=await renderStudio(labSnippet(kind,lang,initialLab(kind)).snippet,lang);assert.match(result,/data-luvich-embed/);}
 for(const kind of [...Object.keys(mathBlocks),...Object.keys(literatureBlocks)]){const result=await renderStudio(blockSnippet(kind,lang),lang);assert.match(result,/class="(?:lm-|ll-)/);}
}
import {createServer} from 'node:http';
import {studioPreviewMiddleware} from '../src/dev/studio-preview.mjs';
const server=createServer((req,res)=>studioPreviewMiddleware(req,res,()=>{res.statusCode=404;res.end();}));await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
try{const origin=`http://127.0.0.1:${server.address().port}`;const call=(headers,body)=>fetch(origin+'/dev/studio-preview/',{method:'POST',headers,body:JSON.stringify(body)});const hdr={'Content-Type':'application/json',Origin:origin};const r=await call(hdr,{body:'**hello**',lang:'en'});assert.equal(r.status,200);assert.match((await r.json()).html,/<strong>hello<\/strong>/);assert.equal((await call({...hdr,Origin:'https://other.test'},{body:'x',lang:'vi'})).status,403);assert.equal((await call(hdr,{body:'x',lang:'xx'})).status,400);assert.equal((await fetch(origin+'/dev/studio-preview/')).status,405);}finally{await new Promise(resolve=>server.close(resolve));}
console.log('54 catalog previews + HTTP endpoint method/origin/validation PASS');
