import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import hub from '../src/dev/integration.mjs';
for (const command of ['dev', 'build', 'preview', 'sync']) {
  const routes = [];
  hub().hooks['astro:config:setup']({ command, injectRoute: r => routes.push(r) });
  assert.equal(routes.length, command === 'dev' ? 6 : 0);
  if (routes.length) {
    assert.equal(routes[0].pattern, '/dev');
    assert.ok(existsSync(routes[0].entrypoint));
    assert.equal(routes[1].pattern, '/dev/studio');
    assert.ok(existsSync(routes[1].entrypoint));
    assert.equal(routes[2].pattern, '/dev/components');
    assert.ok(existsSync(routes[2].entrypoint));
    for (const [i, kind] of ['math', 'literature', 'interactive'].entries()) {
      assert.equal(routes[i+3].pattern, `/garden/${kind}-preview`);
      assert.ok(existsSync(routes[i+3].entrypoint));
      assert.ok(!existsSync(new URL(`../src/pages/garden/${kind}-preview.astro`, import.meta.url)));
    }
  }
}
assert.ok(!existsSync(new URL('../src/pages/dev.astro', import.meta.url)));
assert.ok(!existsSync(new URL('../src/pages/dev', import.meta.url)));
console.log('Developer Hub route-registration tests PASS');
