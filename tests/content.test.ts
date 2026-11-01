import { test } from 'node:test';
import assert from 'node:assert/strict';
import { content } from '../src/content/index.ts';
import { digest, validateContent } from '../src/lib/content/validate.ts';
import { selectStaticProjectParams } from '../src/lib/content/public-selectors.ts';
import type { Content, PublicProject, PublicRecord } from '../src/lib/content/types.ts';
function approved<T>(value: T): PublicRecord<T> { const paths: string[] = []; function walk(v: unknown, p: string) { if (typeof v !== 'object' || v === null)
    paths.push(p);
else
    Object.entries(v).forEach(([k, x]) => walk(x, p ? `${p}.${k}` : k)); } walk(value, ''); return { value, receipt: { digest: digest(value), approvedPaths: paths, evidencePaths: paths, version: 'synthetic-test-only' } }; }
const project: PublicProject = { id: 'test', slug: 'test', publicTitle: '합성 검사', summary: '테스트 목적', roleSummary: '테스트 역할', overview: { purpose: '테스트', audience: '테스트', periodLabel: '테스트 기간' }, roles: Object.fromEntries(['frontend', 'backend', 'database', 'integration'].map(k => [k, { status: 'none', description: '실제 업무 아님' }])) as PublicProject['roles'], stack: [{ name: '검사용', usage: '계약 검사' }], problem: ['검사'], constraintsAndDecisions: [{ constraint: '검사', decision: '검사', owner: '검사', reason: '검사' }], implementation: ['검사'], verification: { status: 'notPerformed', statement: '수행하지 않음', limitations: '합성 자료' }, outcome: '합성 자료', outcomeSummary: '합성 자료', retrospective: ['검사'] };
function sample(): Content { return { ...content, skills: [], projects: [approved(structuredClone(project))] }; }
test('empty development is valid, release is blocked, no fake static params', () => { const empty: Content = {profile:null,experiences:[],projects:[],skills:[]}; assert.deepEqual(validateContent(empty, false), []); assert.equal(validateContent(empty).length, 4); assert.deepEqual(selectStaticProjectParams(empty), []); });
test('approved notPerformed and absent optional fields pass', () => assert.deepEqual(validateContent(sample(), false), []));
test('changed values invalidate approval', () => { const c = sample(); c.projects[0].value.summary = 'changed'; assert.match(validateContent(c, false).join(), /digest/); });
test('missing field approval/evidence rejected', () => { const c = sample(); c.projects[0].receipt.approvedPaths = []; c.projects[0].receipt.evidencePaths = []; assert.match(validateContent(c, false).join(), /approval/); assert.match(validateContent(c, false).join(), /evidence/); });
test('unknown roles, unsafe links, private keys, TODO and incomplete metrics rejected', () => { for (const change of [(p: PublicProject) => Object.assign(p.roles.backend, { status: 'unknown' }), (p: PublicProject) => Object.assign(p, { links: [{ label: '검사', href: 'javascript:alert(1)' }] }), (p: PublicProject) => Object.assign(p, { private: 'secret' }), (p: PublicProject) => p.summary = 'TODO', (p: PublicProject) => Object.assign(p, { metrics: [{ value: 0 }] })]) {
    const p = structuredClone(project);
    change(p);
    assert.ok(validateContent({ ...content, projects: [approved(p)] }, false).length);
} });
test('duplicate slugs and invalid references rejected', () => { const c = sample(); c.projects.push(approved(structuredClone(project))); assert.match(validateContent(c, false).join(), /duplicate/); c.skills = [approved({ id: 's', name: '기술', usageContext: '검사', evidenceRefs: [{ type: 'project' as const, id: 'private-id' }] })]; assert.match(validateContent(c, false).join(), /evidence/); });
test('runtime shape rejects pending editorial records and arbitrary extra data', () => { for (const bad of [{ editorialState: 'review', values: project, disclosure: { status: 'pending' } }, { value: { ...project, internalNotes: 'secret' }, receipt: approved(project).receipt }]) {
    assert.ok(validateContent({ ...content, projects: [bad] } as unknown as Content, false).length);
} });
test('malformed required blocks do not crash validator', () => { assert.ok(validateContent({ ...content, projects: [approved({ id: 'broken' })] } as unknown as Content, false).length); });

test('fixture route params and cards share the validated project source for 1/3 records', async () => {
    const { selectPublicProjectCards } = await import('../src/lib/content/public-selectors.ts');
    for (const count of [1, 3]) {
        const data: Content = { ...content, profile: null, skills: [], projects: Array.from({ length: count }, (_, i) => approved({ ...structuredClone(project), id: `synthetic-${i}`, slug: `synthetic-${i}` })) };
        const params = selectStaticProjectParams(data);
        const cards = selectPublicProjectCards(data);
        assert.equal(params.length, count);
        assert.deepEqual(cards.map(card => card.slug), params.map(param => param.slug));
        cards.forEach((card, i) => {
            assert.equal(card.detailRef, data.projects[i].value.id);
            assert.equal(card.outcomeSummary, data.projects[i].value.outcomeSummary);
            assert.equal(card.thumbnail, undefined);
        });
        // A passing contract fixture is still not a complete publication dataset.
        assert.ok(validateContent(data).length > 0);
    }
});

test('empty-collection allowance never disables field approval checks or selector rejection', () => {
    const data = sample();
    data.projects[0].receipt.approvedPaths = [];
    assert.match(validateContent(data, false).join('\n'), /missing field approval/);
    assert.match(validateContent(data).join('\n'), /missing field approval/);
    assert.throws(() => selectStaticProjectParams(data), /missing field approval/);
});

test('review and withheld editorial states never become public routes', () => {
    for (const editorialState of ['review', 'withheld']) {
        const c = { ...content, projects: [{ id: 'private-test', values: project, editorialState, disclosure: { publicTitle: { status: editorialState === 'review' ? 'pending' : 'private' } } }] } as unknown as Content;
        assert.ok(validateContent(c, false).length);
        assert.throws(() => selectStaticProjectParams(c));
    }
    assert.deepEqual(selectStaticProjectParams(content), [{ slug: 'murmur' }]);
});

test('invalid public slugs cannot generate params', () => {
    for (const slug of ['UpperCase', 'invalid_slug', '../secret', 'has space', '한글', '']) {
        const data = sample();
        data.projects[0] = approved({ ...structuredClone(project), slug });
        assert.match(validateContent(data, false).join('\n'), /slug/);
        assert.throws(() => selectStaticProjectParams(data), /slug/);
    }
});


test('published portfolio validates and generates only the Murmur route', () => {
    assert.deepEqual(validateContent(content, false), []);
    assert.equal(content.experiences.length, 1);
    assert.equal(content.skills.length, 7);
    assert.deepEqual(selectStaticProjectParams(content), [{ slug: 'murmur' }]);
    assert.deepEqual(validateContent(content), []);
    assert.equal(content.projects.length, 1);
    assert.doesNotMatch(JSON.stringify(content), /47초|3\.2초|93%|10만|TEST_FIXTURE_ONLY/);
});


test('public contact uses the supplied address and optional intro still requires field approval', () => {
    assert.equal(content.profile?.value.hero.displayName, '이유호');
    assert.equal(content.profile?.value.contact.channels.find(c => c.type === 'email')?.href, 'mailto:leeyuho123@naver.com');
    const changed = structuredClone(content);
    changed.profile!.receipt.approvedPaths = changed.profile!.receipt.approvedPaths.filter(p => p !== 'contact.intro');
    assert.match(validateContent(changed, false).join(), /missing field approval/);
});
