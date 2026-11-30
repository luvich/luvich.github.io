import assert from 'node:assert/strict';
import {labParameters,linearMetrics,quadraticMetrics,quadraticValue} from '../src/lib/luvich-lab-config.ts';
assert.deepEqual(labParameters('linear-transform',{}),{a:1,b:.5,c:0,d:1});
assert.deepEqual(labParameters('linear-transform',{a:'0',b:'-2',c:'1.2',d:'0.1'}),{a:0,b:-2,c:1.2,d:.1});
for(const raw of ['NaN','Infinity','2.1','0.01','1e0','<script>','',null]) assert.throws(()=>labParameters('quadratic',{a:raw}));
assert.throws(()=>labParameters('quadratic',{d:'1'}));
assert.deepEqual(labParameters('quadratic',{a:'bad',b:'-1',c:'4'},false),{a:1,b:-1,c:0});
const integers=Array.from({length:41},(_,i)=>i-20);
let n=0;
for(const a of integers)for(const b of integers)for(const c of integers)for(const d of integers){
 const m=linearMetrics({a:a/10,b:b/10,c:c/10,d:d/10});const det=a*d-b*c;
 assert.equal(m.det,det/100);assert.equal(m.area,Math.abs(det)/100);assert.equal(m.rank,det!==0?2:a||b||c||d?1:0);n++;
}
let q=0;
for(const a of integers)for(const b of integers)for(const c of integers){
 const p={a:a/10,b:b/10,c:c/10};const m=quadraticMetrics(p);const delta=b*b-4*a*c;
 assert.equal(m.roots,a!==0?(delta>0?2:delta===0?1:0):b!==0?1:c===0?Infinity:0);
 if(a!==0){assert.equal(m.discriminant,delta/100);assert.ok(Math.abs(quadraticValue(p,m.vertex[0])-m.vertex[1])<1e-10);}
 q++;
}
console.log(`${n} matrices and ${q} polynomials verified; parameter validation PASS`);
