import assert from 'node:assert/strict';
import {normalizeSearch,searchScore,publicSearchPosts} from '../src/utils/garden-search.ts';
const e={title:'Tích tensor và định thức',description:'Một bài về đại số',keywords:'mathematics matrix ma trận'};
assert.equal(normalizeSearch('ĐỊNH THỨC'), 'dinh thuc');
assert.equal(normalizeSearch('Hiểm họa xanh'), 'hiem hoa xanh');
assert.equal(normalizeSearch('  C++ / 3D '), 'c 3d');
assert.ok(searchScore(e,'dinh thuc')>0);
assert.ok(searchScore(e,'tensor ma tran')>0);
assert.ok(searchScore(e,'dai so')>0);
assert.ok(searchScore(e,'tensor')>searchScore({...e,title:'Other',keywords:'tensor'},'tensor'));
assert.equal(searchScore(e,'tensor khongton tai'),-1);
assert.equal(searchScore(e,' '),0);
assert.deepEqual(publicSearchPosts([{data:{draft:true}},{data:{draft:false}},{data:{}}]),[{data:{draft:false}},{data:{}}]);
console.log('Garden Search: accent folding, mixed-field token matching, ranking, empty query, draft exclusion PASS');

const records=[
  {title:'Test Publishing',description:'Kiểm thử Luvich Studio',keywords:'mathematics',kind:'article',lang:'vi'},
  {...e,kind:'article',lang:'vi'},
  {title:'Khi diện tích biến mất',description:'Thử nghiệm tương tác',keywords:'determinant định thức rank',kind:'lab',lang:'vi'},
  {title:'The Tensor Universe',description:'Matrices and tensors',keywords:'tensor',kind:'series',lang:'en'},
  {title:'Literature',description:'Worlds between the lines',keywords:'văn học',kind:'world',lang:'en'},
  ...Array.from({length:24},(_,i)=>({title:`Unrelated ${i}`,description:'',keywords:'',kind:'article',lang:'en'})),
];
const matching=q=>records.filter(record=>searchScore(record,q)>=0).map(record=>record.title);
assert.deepEqual(matching('test publishing'),['Test Publishing']);
assert.deepEqual(matching('Test PUBLISHING'),['Test Publishing']);
assert.deepEqual(matching('tensor'),['Tích tensor và định thức','The Tensor Universe']);
assert.deepEqual(matching('định thức'),matching('dinh thuc'));
assert.deepEqual(matching('dinh thuc'),['Tích tensor và định thức','Khi diện tích biến mất']);
assert.deepEqual(matching('zzzxqnonexistent'),[]);
assert.deepEqual(matching('!!!'),[]);
assert.equal(matching('').length,29);
console.log('Garden Search regression: 29 entries, exact query, no unrelated matches, accent equivalence PASS');
