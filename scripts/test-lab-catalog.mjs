import assert from 'node:assert/strict';
import { labs } from '../src/utils/lab-catalog.ts';
import { gardenPath, series } from '../src/utils/garden-catalog.ts';
assert.equal(labs.length, 10);
assert.equal(new Set(labs.map(([id])=>id)).size, labs.length);
for (const [id,vi,en,keywords] of labs) {
  assert.match(id, /^[a-z0-9-]+$/);
  assert.ok(vi && en && keywords);
}
assert.equal(gardenPath('vi','lab'),'/garden/lab/');
assert.equal(gardenPath('en','lab'),'/en/lab/');
assert.equal(series.find(s=>s.id==='curiosities').vi,'Bên lề');
console.log('Lab catalog: 10 distinct experiments, VI/EN paths and stable series ID PASS');

// Every preview is a local static image with bilingual editorial copy.
import { readFileSync } from 'node:fs';
import { labPresentation } from '../src/utils/lab-presentation.ts';
assert.deepEqual(Object.keys(labPresentation).sort(), labs.map(([id])=>id).sort());
for (const [id] of labs) {
  for (const locale of ['vi','en']) {
    const copy=labPresentation[id][locale];
    assert.ok(copy.category.trim() && copy.question.endsWith('?') && copy.description.trim(), `${id}/${locale}`);
  }
  const svg=readFileSync(new URL(`../public/garden/lab/${id}.svg`,import.meta.url),'utf8');
  assert.match(svg, /viewBox="0 0 640 320"/);
  assert.doesNotMatch(svg, /<script\b|<foreignObject\b|\bon\w+\s*=|https?:\/\/(?!www\.w3\.org\/2000\/svg)/i);
}
console.log('Lab visual catalog: 10 local previews and complete VI/EN copy PASS');

import { catalogLabPath } from '../src/utils/lab-catalog.ts';
import { figureParameters, parseHotspots } from '../src/lib/luvich-figure.ts';
for (const locale of ['vi','en']) {
  for (const [id] of labs) {
    const href=new URL(catalogLabPath(locale,id),'https://luvich.github.io');
    assert.equal(href.pathname, `/lab-embed/${locale}/${id}/`);
    if (id==='figure' || id==='image-compare') {
      const cfg=figureParameters(id,Object.fromEntries(href.searchParams));
      assert.ok(cfg.alt);
      if(id==='figure') assert.equal(parseHotspots(cfg.hotspots).length,3);
      else assert.ok(cfg.afterAlt);
    } else assert.equal(href.search,'');
  }
}
console.log('Lab catalog: 20 working route configurations, including annotated and comparison examples PASS');
