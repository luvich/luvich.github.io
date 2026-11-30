import assert from 'node:assert/strict';
import { isIndexableUrl } from '../src/lib/production-policy.mjs';
const site = 'https://luvich.github.io';
for (const path of ['/', '/posts/example/', '/archive/', '/about/', '/2/', '/en/', '/garden/mathematics/', '/garden/series/tensor-universe/', '/en/literature/', '/en/archive/', '/garden/lab/', '/en/lab/']) {
  assert.equal(isIndexableUrl(site + path), true, path);
}
for (const path of ['/garden', '/garden/', '/garden/read/example/', '/en/read/example/', '/garden/search/', '/en/search', '/lab-embed/vi/tensor/', '/dev/', '/dev/studio/', '/garden/math-preview/', '/garden/literature-preview/', '/garden/interactive-preview/']) {
  assert.equal(isIndexableUrl(site + path), false, path);
}
for (const path of ['/gardenia/', '/energy/', '/posts/en/', '/en/research/']) assert.equal(isIndexableUrl(site + path), true, path);
console.log('Production indexing policy PASS (official bilingual site, canonical posts, excluded aliases and tools)');
