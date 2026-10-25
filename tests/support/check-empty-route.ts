// Calls real route functions with the real empty content in a test-only process.
import assert from 'node:assert/strict';
import ProjectPage, { generateStaticParams, generateMetadata, dynamicParams } from '../../src/app/projects/[slug]/page';
assert.equal(dynamicParams, false);
assert.deepEqual(generateStaticParams(), []);
const observations = [];
for (const slug of ['not-approved', 'UpperCase', 'invalid_slug']) {
    for (const [name, fn] of [['page', ProjectPage], ['metadata', generateMetadata]] as const) {
        await assert.rejects(() => fn({ params: Promise.resolve({ slug }) }), (error: unknown) => {
            assert.equal((error as { digest?: string }).digest, 'NEXT_HTTP_ERROR_FALLBACK;404');
            return true;
        });
        observations.push({ slug, function: name, result: 'notFound 404 signal' });
    }
}
console.log(JSON.stringify({ dynamicParams, params: generateStaticParams(), observations, limitation: 'Function-level check only; no Next HTTP pipeline or approved detail render.' }, null, 2));
