import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
test('actual empty route functions return no params and emit notFound before rendering', () => {
    const output = execFileSync(process.execPath, ['--import', './tests/support/tsx-hooks.mjs', './tests/support/check-empty-route.ts'], { encoding: 'utf8' });
    const result = JSON.parse(output);
    assert.deepEqual(result.params, []);
    assert.equal(result.dynamicParams, false);
    assert.equal(result.observations.length, 6);
});
