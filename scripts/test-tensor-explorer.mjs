import assert from 'node:assert/strict';
import { axes, validDims, size, offset, coordinate, column, fromMatrix, initialValues, resizeValues, fiber, inTensorView } from '../src/lib/luvich-tensor.ts';
let checks=0;
for(let I=1;I<=5;I++)for(let J=1;J<=5;J++)for(let K=1;K<=5;K++){
  const d=[I,J,K], x=initialValues(d); assert.ok(validDims(d));
  for(const m of axes){
    const seen=new Set();const n=size(d)/d[m];
    for(let c=0;c<n;c++){
      const v=fiber(d,x,m,c);assert.equal(v.length,d[m]);
      for(let r=0;r<d[m];r++){
        const p=fromMatrix(d,m,r,c), o=offset(d,p);
        assert.deepEqual(coordinate(d,o),p);assert.equal(column(d,m,p),c);assert.equal(p[m],r);
        assert.equal(v[r],x[o]);assert.ok(!seen.has(o));seen.add(o);checks++;
      }
    }
    assert.equal(seen.size,size(d));
  }
}
const d=[2,3,4], x=initialValues(d);
assert.deepEqual(fiber(d,x,0,0),[111,211]);assert.deepEqual(fiber(d,x,0,1),[121,221]);assert.deepEqual(fiber(d,x,0,3),[112,212]);
assert.deepEqual(fiber(d,x,1,1),[211,221,231]);assert.deepEqual(fiber(d,x,1,2),[112,122,132]);
assert.deepEqual(fiber(d,x,2,2),[121,122,123,124]);
x[offset(d,[1,2,3])]=-7;
for(const m of axes)assert.equal(fiber(d,x,m,column(d,m,[1,2,3]))[[1,2,3][m]],-7);
const larger=resizeValues(d,x,[5,5,5]);assert.equal(larger[offset([5,5,5],[1,2,3])],-7);assert.equal(larger[offset([5,5,5],[4,4,4])],555);
const smaller=resizeValues(d,x,[1,2,2]);assert.equal(smaller.length,4);assert.equal(smaller[offset([1,2,2],[0,1,1])],122);
for(const invalid of [[0,1,1],[6,1,1],[1.5,1,1],[1,NaN,1]])assert.equal(validDims(invalid),false);
console.log(`Tensor Explorer: 125 shapes × 3 modes, ${checks} entry mappings, reference fibers and edit/resize PASS`);

let viewChecks=0;
for(let I=1;I<=5;I++)for(let J=1;J<=5;J++)for(let K=1;K<=5;K++){
  const d=[I,J,K], points=Array.from({length:size(d)},(_,n)=>coordinate(d,n));
  for(const p of points)for(const axis of axes){
    assert.equal(points.filter(q=>inTensorView(q,p,'all',axis)).length,size(d));
    const slice=points.filter(q=>inTensorView(q,p,'slice',axis));
    assert.equal(slice.length,size(d)/d[axis]);assert.ok(slice.every(q=>q[axis]===p[axis]));
    const line=points.filter(q=>inTensorView(q,p,'fiber',axis));
    assert.equal(line.length,d[axis]);assert.ok(line.every(q=>otherIndices(axis).every(a=>q[a]===p[a])));
    viewChecks++;
  }
}
function otherIndices(axis){return axes.filter(a=>a!==axis);}
console.log(`Tensor views: ${viewChecks} point/axis cases, exact full/slice/fiber subsets PASS`);
