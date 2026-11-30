import assert from 'node:assert/strict';
import {geometryParameters,projectOntoPlane,planeBasis,dot,norm,cross,add,scale,screenPoint} from '../src/lib/luvich-geometry.ts';
const near=(a,b,tol=1e-10)=>assert.ok(Math.abs(a-b)<tol,`${a} != ${b}`);
const vnear=(a,b)=>a.forEach((x,i)=>near(x,b[i]));
const vals=[-2,-1,0,1,2],vectors=vals.flatMap(x=>vals.flatMap(y=>vals.map(z=>[x,y,z])));
let cases=0;
for(const n of vectors){const basis=planeBasis(n);if(norm(n)===0){assert.equal(basis,null);assert.equal(projectOntoPlane([1,2,3],n),null);continue;}
 const [u,w]=basis;near(norm(u),1);near(norm(w),1);near(dot(u,w),0);near(dot(n,u),0);near(dot(n,w),0);
 for(const v of vectors){const m=projectOntoPlane(v,n);near(dot(m.projection,n),0);near(norm(cross(m.residual,n)),0);vnear(add(m.projection,m.residual),v);near(m.distance,Math.abs(dot(v,n))/norm(n));vnear(projectOntoPlane(v,scale(n,-2)).projection,m.projection);near(dot(m.projection,m.residual),0);cases++;}
}
assert.deepEqual(projectOntoPlane([1,2,2],[0,0,1]).projection,[1,2,0]);
assert.deepEqual(projectOntoPlane([1,2,2],[0,1,0]).projection,[1,0,2]);
assert.deepEqual(projectOntoPlane([1,2,2],[1,0,0]).projection,[0,2,2]);
assert.deepEqual(geometryParameters({x:'1.5',nx:'1'}),{x:1.5,y:1,z:2,nx:1,ny:0,nz:1});
for(const attrs of [{x:'NaN'},{z:2.5},{y:'0.1'},{x:'<script>'},{nx:0,ny:0,nz:0},{foo:1},{x:null},{x:''}])assert.throws(()=>geometryParameters(attrs));
for(const yaw of [-180,-90,0,35,90,180])for(const pitch of [-80,0,28,80])for(const v of vectors){const [x,y]=screenPoint(v,yaw,pitch);assert.ok(Math.hypot(x,y)<=norm(v)+1e-10);}
const {remarkLuvichEmbeds,rehypeLuvichEmbeds}=await import('../src/plugins/luvich-embeds.mjs');
for(const lang of ['vi','en']){
 const node={type:'leafDirective',name:'lab',attributes:{kind:'geometry-3d',lang,x:'-0.5',nx:'1'}};remarkLuvichEmbeds()({type:'root',children:[node]},{data:{}});
 const tree={type:'root',children:[{type:'element',tagName:'luvich-lab',properties:node.data.hProperties,children:[]}]};rehypeLuvichEmbeds()(tree);const url=new URL(tree.children[0].children[1].properties.src,'https://example.com');assert.equal(url.pathname,`/lab-embed/${lang}/geometry-3d/`);assert.equal(url.searchParams.get('x'),'-0.5');assert.equal(url.searchParams.get('nx'),'1');
}
console.log(`Geometry: ${cases} projection pairs, plane bases, camera, validation, VI/EN embedding PASS`);
