// Checks the published route and unknown slugs in a test-only process.
import assert from 'node:assert/strict';
import ProjectPage, { generateStaticParams, generateMetadata, dynamicParams } from '../../src/app/projects/[slug]/page';
assert.equal(dynamicParams, false);
assert.deepEqual(generateStaticParams(), [{ slug: 'staygate' }, { slug: 'triprush' }, { slug: 'murmur' }, { slug: 'we-trade' }]);
assert.match(String((await generateMetadata({ params: Promise.resolve({ slug: 'murmur' }) })).title), /Murmur/);
assert.ok(await ProjectPage({ params: Promise.resolve({ slug: 'murmur' }) }));
assert.match(String((await generateMetadata({ params: Promise.resolve({ slug: 'staygate' }) })).title), /StayGate/);
assert.ok(await ProjectPage({ params: Promise.resolve({ slug: 'staygate' }) }));
assert.match(String((await generateMetadata({ params: Promise.resolve({ slug: 'triprush' }) })).title), /TripRush/);
assert.ok(await ProjectPage({ params: Promise.resolve({ slug: 'triprush' }) }));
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
console.log(JSON.stringify({ dynamicParams, params: generateStaticParams(), observations, limitation: 'Function-level check only; no Next HTTP pipeline.' }, null, 2));
