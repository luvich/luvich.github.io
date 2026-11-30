import assert from 'node:assert/strict';
import {chartConfig,chartBounds,chartParameters} from '../src/lib/luvich-chart.ts';
for(const mode of ['line','bar','scatter']){
 const cfg=chartConfig({mode,data:'-1:-4,0:0,1:5',title:'Dữ liệu & dấu tiếng Việt'});
 assert.equal(cfg.mode,mode);assert.equal(cfg.points.length,3);
 assert.deepEqual(chartConfig(chartParameters(cfg.mode==='bar'?{mode,data:'-1:-4,0:0,1:5'}:{mode,data:'-1:-4,0:0,1:5'})).points,cfg.points);
 const b=chartBounds(cfg.points,mode);for(const p of cfg.points){assert.ok(p.x>=b.xmin&&p.x<=b.xmax&&p.y>=b.ymin&&p.y<=b.ymax);}
}
for(const attrs of [{mode:'pie'},{data:'1:2'},{data:'1:2,1:4'},{data:'1:2,0:4'},{data:'1:NaN,2:4'},{data:'1:2,2:Infinity'},{data:'1:2,2:1e3'},{data:'1:2,2:100000'},{data:'1:2,2:<script>'},{title:'a\nb'},{bad:'1'},{data:Array.from({length:31},(_,i)=>`${i}:0`).join(',')}])assert.throws(()=>chartConfig(attrs));
assert.equal(chartConfig({mode:'scatter',data:'1:2,1:2'}).points.length,2);
assert.deepEqual(chartBounds([{x:1,y:2},{x:1,y:2}],'scatter'),{xmin:0,xmax:2,ymin:1,ymax:3});
for(const data of ['1:-3,2:-1','1:0,2:0','1:1,2:3']){const cfg=chartConfig({mode:'bar',data});const b=chartBounds(cfg.points,cfg.mode);assert.ok(b.ymin<=0&&b.ymax>=0&&b.ymax>b.ymin);}
console.log('Charts: validation, normalization, domain and degenerate cases PASS');
const {remarkLuvichEmbeds,rehypeLuvichEmbeds}=await import('../src/plugins/luvich-embeds.mjs');
for(const mode of ['line','bar','scatter']){
 const node={type:'leafDirective',name:'lab',attributes:{kind:'chart',lang:'vi',mode,data:'1:-2,2:4',title:'A & B'}};
 remarkLuvichEmbeds()({type:'root',children:[node]},{data:{}});
 const tree={type:'root',children:[{type:'element',tagName:'luvich-lab',properties:node.data.hProperties,children:[]}]};
 rehypeLuvichEmbeds()(tree);const frame=tree.children[0].children[1];
 assert.equal(frame.tagName,'iframe');const url=new URL(frame.properties.src,'https://example.com');
 assert.equal(url.pathname,'/lab-embed/vi/chart/');assert.equal(url.searchParams.get('mode'),mode);assert.equal(url.searchParams.get('title'),'A & B');
}
console.log('Remark/rehype integration: 3/3 PASS');
