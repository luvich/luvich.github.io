import assert from 'node:assert/strict';
import {blankDraft,exportDraft} from '../src/lib/luvich-studio.ts';
import {makeTemplate,compareDrafts,filterArticles,vscodeUri} from '../src/lib/luvich-hybrid.ts';
const a={...blankDraft(),title:'Test',slug:'test',body:'First\n\nSecond'};
assert.equal(compareDrafts(a,{...a,body:'\nFirst\r\n\r\nSecond\n'}),true);
assert.equal(compareDrafts(a,{...a,body:a.body+'\nnew'}),false);
assert.equal(compareDrafts(a,{...a,title:'Other'}),false);
assert.equal(compareDrafts(a,{...a,body:'First  \n\nSecond'}),false);
assert.equal(vscodeUri('/Users/a b/ảnh #1.md'),'vscode://file/Users/a%20b/%E1%BA%A3nh%20%231.md');
assert.throws(()=>vscodeUri('https://example.com'));
const rows=[{title:'Test Publishing',relative:'studio/vi/test.md'},{title:'Toán học',relative:'maths/other.md'}];
assert.equal(filterArticles(rows,' PUBLISHING ').length,1);assert.equal(filterArticles(rows,'maths')[0],rows[1]);assert.equal(filterArticles(rows,'').length,2);
for(const kind of ['mathematics','literature','research','playground','translation']){const d=makeTemplate(kind);assert.match(d.body,/^## /);assert.equal(d.world,kind==='translation'?'literature':kind);assert.match(exportDraft({...d,title:'Title',slug:'title'}).markdown,/draft: true/);}
assert.equal(makeTemplate('blank').body,'');
console.log('Hybrid helpers: templates, draft comparison, repository filter, VS Code URI PASS');
