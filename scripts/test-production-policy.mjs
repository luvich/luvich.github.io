import assert from 'node:assert/strict';
import { isIndexableUrl } from '../src/lib/production-policy.mjs';
const site = 'https://luvich.github.io';
for (const path of ['/', '/posts/example/', '/archive/', '/about/', '/2/']) {
  assert.equal(isIndexableUrl(site + path), true, path);
}
for (const path of ['/garden', '/garden/', '/garden/read/example/', '/en/', '/en/read/example/', '/lab-embed/vi/tensor/', '/dev/', '/dev/studio/']) {
  assert.equal(isIndexableUrl(site + path), false, path);
}
for (const path of ['/gardenia/', '/energy/', '/posts/en/']) assert.equal(isIndexableUrl(site + path), true, path);
console.log('Production indexing policy PASS (legacy canonical URLs only)');
