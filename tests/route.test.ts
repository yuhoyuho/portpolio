import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
test('published route renders and unknown slugs emit notFound before rendering', () => {
    const output = execFileSync(process.execPath, ['--import', './tests/support/tsx-hooks.mjs', './tests/support/check-empty-route.ts'], { encoding: 'utf8' });
    const result = JSON.parse(output);
    assert.deepEqual(result.params, [{ slug: 'staygate' }, { slug: 'triprush' }, { slug: 'murmur' }, { slug: 'we-trade' }]);
    assert.equal(result.dynamicParams, false);
    assert.equal(result.observations.length, 6);
});
