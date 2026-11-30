import assert from 'node:assert/strict';
import {renderStudio} from '../src/dev/studio-preview.mjs';
import {galleryItems,filterGallery,gallerySnippet} from '../src/lib/luvich-gallery.ts';
import {labCatalog,mathBlocks,literatureBlocks,initialLab} from '../src/lib/luvich-component-library.ts';
assert.equal(galleryItems.length,Object.keys(labCatalog).length+Object.keys(mathBlocks).length+Object.keys(literatureBlocks).length);
assert.equal(new Set(galleryItems.map(x=>x.id)).size,galleryItems.length);
assert.equal(filterGallery('dinh ly','math')[0].id,'theorem');
assert.equal(filterGallery('quadratic','lab')[0].id,'quadratic');
assert.equal(filterGallery('tensor','literature').length,0);
assert.equal(filterGallery('','all').length,galleryItems.length);
for(const item of galleryItems)for(const locale of ['vi','en']){
 const result=gallerySnippet({id:item.id,locale,attrs:item.group==='lab'?initialLab(item.id):{}});
 assert.ok(result.snippet.includes(`lang="${locale}"`));
 const html=await renderStudio(result.snippet,locale);
 assert.ok(html.length>0);
 if(item.group==='lab'){assert.ok(result.path.startsWith(`/lab-embed/${locale}/${item.id}/`));assert.match(html,/<iframe\b/);}
 else assert.match(html,item.group==='math'?/lm-block/:/ll-(block|panel)/);
}
assert.match(gallerySnippet({id:'linear-transform',locale:'vi',attrs:{a:2,b:-1}}).snippet,/a="2" b="-1"/);
for(const input of [null,{id:'nope',locale:'vi',attrs:{}},{id:'tensor',locale:'fr',attrs:{}},{id:'tensor',locale:'vi',attrs:{bad:1}},{id:'theorem',locale:'vi',attrs:{title:'x'}},{id:'quadratic',locale:'vi',attrs:{a:3}},{id:'geometry-3d',locale:'vi',attrs:{nx:0,ny:0,nz:0}},{id:'chart',locale:'vi',attrs:{mode:'bad'}},{id:'figure',locale:'vi',attrs:{src:'https://example.com/image.png',alt:'x'}},{id:'figure',locale:'vi',attrs:{alt:'bad"field'}}])assert.throws(()=>gallerySnippet(input));
console.log(`Component Gallery: ${galleryItems.length} components × 2 locales; search, defaults, customization and invalid input PASS`);
