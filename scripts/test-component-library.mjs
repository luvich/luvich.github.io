import assert from 'node:assert/strict';
import {labCatalog,initialLab,labSnippet,mathBlocks,literatureBlocks,blockSnippet} from '../src/lib/luvich-component-library.ts';
import {remarkLuvichEmbeds,rehypeLuvichEmbeds} from '../src/plugins/luvich-embeds.mjs';
assert.equal(Object.keys(labCatalog).length,10);assert.equal(Object.keys(mathBlocks).length,11);assert.equal(Object.keys(literatureBlocks).length,6);
for(const lang of ['vi','en'])for(const kind of Object.keys(labCatalog)){
 const config=initialLab(kind),r=labSnippet(kind,lang,config);
 const attrs=Object.fromEntries([...r.snippet.matchAll(/(\w+)="([^"\r\n]*)"/g)].map(m=>[m[1],m[2]]));
 const node={type:'leafDirective',name:'lab',attributes:attrs};remarkLuvichEmbeds()({type:'root',children:[node]},{data:{}});
 const tree={type:'root',children:[{type:'element',tagName:'luvich-lab',properties:node.data.hProperties,children:[]}]};rehypeLuvichEmbeds()(tree);
 assert.equal(tree.children[0].children[1].properties.src,r.path);
}
for(const lang of ['vi','en'])for(const kind of [...Object.keys(mathBlocks),...Object.keys(literatureBlocks)])assert.ok(blockSnippet(kind,lang).includes(':::'));
assert.throws(()=>labSnippet('geometry-3d','vi',{nx:0,ny:0,nz:0}));
assert.throws(()=>labSnippet('chart','vi',{data:'1:2'}));
assert.throws(()=>labSnippet('chart','vi',{title:'bad"quote'}));
assert.throws(()=>labSnippet('figure','vi',{src:'https://example.com/a.png',alt:'Test'}));
console.log('Component Library: 20 VI/EN embed URL round-trips, 34 block templates, 4 invalid configs PASS');
