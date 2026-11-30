import assert from 'node:assert/strict';
import {figureParameters,parseHotspots,matchingAspect} from '../src/lib/luvich-figure.ts';
import {remarkLuvichEmbeds,rehypeLuvichEmbeds} from '../src/plugins/luvich-embeds.mjs';
const base={src:'/images/luvich-figures/square.svg',alt:'Square'};
const pair={...base,after:'/images/luvich-figures/shear.svg',afterAlt:'Shear'};
assert.deepEqual(parseHotspots('37.5:72.2:Gốc:Hai vector|100:0:Edge:Note'),[{x:37.5,y:72.2,label:'Gốc',note:'Hai vector'},{x:100,y:0,label:'Edge',note:'Note'}]);
assert.deepEqual(parseHotspots(''),[]);
let rejected=0;
for(const src of ['https://example.com/x.png','//example.com/x.png','/images/../x.png','/images/%2e%2e/x.png','/images/a.png?x=1','/images/a.html','/images/a\\b.png','javascript:alert(1)','data:image/png;base64,abc','/images/a.svg#x']){assert.throws(()=>figureParameters('figure',{...base,src}));rejected++;}
for(const hotspots of ['101:2:X:Y','-1:2:X:Y','1:2::Y','1:2:X:','1:2:X:Y:Z','a:2:X:Y',Array(7).fill('1:2:X:Y').join('|'),'1:2:'+ 'a'.repeat(41)+':Y']){assert.throws(()=>figureParameters('figure',{...base,hotspots}));rejected++;}
for(const attrs of [{...base,alt:''},{...base,foo:'x'},{...base,title:'\n'},{...base,hotspots:12}]){assert.throws(()=>figureParameters('figure',attrs));rejected++;}
assert.throws(()=>figureParameters('image-compare',{...pair,afterAlt:''}));rejected++;
assert.ok(matchingAspect(640,360,1280,720));assert.ok(!matchingAspect(640,360,640,480));assert.ok(!matchingAspect(0,1,1,1));assert.ok(!matchingAspect(Infinity,1,1,1));
for(const lang of ['vi','en'])for(const kind of ['figure','image-compare']){const attrs=kind==='figure'?{...base,hotspots:'50:50:Center:Note & <text>'}:pair;const node={type:'leafDirective',name:'lab',attributes:{kind,lang,...attrs}};remarkLuvichEmbeds()({type:'root',children:[node]},{data:{}});const tree={type:'root',children:[{type:'element',tagName:'luvich-lab',properties:node.data.hProperties,children:[]}]};rehypeLuvichEmbeds()(tree);const url=new URL(tree.children[0].children[1].properties.src,'https://example.com');assert.equal(url.pathname,`/lab-embed/${lang}/${kind}/`);for(const [key,value] of Object.entries(attrs))assert.equal(url.searchParams.get(key),value);}
console.log(`Interactive figures: ${rejected} rejected configurations; hotspot parsing, aspect ratio and 4 VI/EN embed cases PASS`);
