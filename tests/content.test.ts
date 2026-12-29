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
const project: PublicProject = { id: 'test', category: 'personal', slug: 'test', publicTitle: '합성 검사', summary: '테스트 목적', roleSummary: '테스트 역할', overview: { purpose: '테스트', audience: '테스트', periodLabel: '테스트 기간' }, roles: Object.fromEntries(['frontend', 'backend', 'database', 'integration'].map(k => [k, { status: 'none', description: '실제 업무 아님' }])) as PublicProject['roles'], stack: [{ name: '검사용', usage: '계약 검사' }], problem: ['검사'], constraintsAndDecisions: [{ constraint: '검사', decision: '검사', owner: '검사', reason: '검사' }], implementation: ['검사'], verification: { status: 'notPerformed', statement: '수행하지 않음', limitations: '합성 자료' }, outcome: '합성 자료', outcomeSummary: '합성 자료', retrospective: ['검사'] };
function sample(): Content { return { ...content, profile: null, skills: [], projects: [approved(structuredClone(project))] }; }
test('empty development is valid, release is blocked, no fake static params', () => { const empty: Content = {profile:null,experiences:[],projects:[],skills:[],contributions:[]}; assert.deepEqual(validateContent(empty, false), []); assert.equal(validateContent(empty).length, 4); assert.deepEqual(selectStaticProjectParams(empty), []); });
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
    const { selectPublicContent } = await import('../src/lib/content/public-selectors.ts');
    const { projectCardData } = await import('../src/components/projects/cards.ts');
    for (const count of [1, 3]) {
        const data: Content = { ...content, profile: null, skills: [], projects: Array.from({ length: count }, (_, i) => approved({ ...structuredClone(project), id: `synthetic-${i}`, slug: `synthetic-${i}` })) };
        const params = selectStaticProjectParams(data);
        const cards = selectPublicContent(data).projects.map(projectCardData);
        assert.equal(params.length, count);
        assert.deepEqual(cards.map(card => card.href), params.map(({ slug }) => `/projects/${slug}/`));
        // A project without an editorial entry still gets a complete card, with no figures of its own.
        cards.forEach(card => { assert.ok(card.headline && card.problem); assert.deepEqual(card.figures, []); });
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
    assert.deepEqual(selectStaticProjectParams(content), [{ slug: 'staygate' }, { slug: 'triprush' }, { slug: 'we-trade' }]);
});

test('invalid public slugs cannot generate params', () => {
    for (const slug of ['UpperCase', 'invalid_slug', '../secret', 'has space', '한글', '']) {
        const data = sample();
        data.projects[0] = approved({ ...structuredClone(project), slug });
        assert.match(validateContent(data, false).join('\n'), /slug/);
        assert.throws(() => selectStaticProjectParams(data), /slug/);
    }
});


test('published portfolio validates and generates the three project routes in record order', () => {
    assert.deepEqual(validateContent(content, false), []);
    assert.equal(content.experiences.length, 1);
    assert.equal(content.skills.length, 5);
    assert.deepEqual(selectStaticProjectParams(content), [{ slug: 'staygate' }, { slug: 'triprush' }, { slug: 'we-trade' }]);
    assert.deepEqual(validateContent(content), []);
    assert.equal(content.projects.length, 3);
    assert.doesNotMatch(JSON.stringify(content), /47초|3\.2초|93%|10만|TEST_FIXTURE_ONLY/);
});

test('StayGate keeps its guarantee scope, measured conditions and shortfall public, and names no company or real channel', () => {
    const staygate = content.projects.find(p => p.value.id === 'staygate')!.value;
    // The repository name and Notion page point at the target company: no outbound links (docs/content-intake/2026-12-09/STAYGATE.md).
    assert.equal(staygate.links, undefined);
    assert.equal(staygate.verification.status, 'performed');
    if (staygate.verification.status === 'performed') assert.match(staygate.verification.conditions, /재실행한 결과는 아닙니다/);
    assert.match(staygate.verification.observations, /중앙 승인 모델 기준 초과 확정 0/);
    assert.match(staygate.verification.observations, /미달/);
    assert.match(staygate.verification.limitations, /가상 채널/);
    // Each figure keeps the report date it was measured on.
    assert.deepEqual(staygate.metrics?.map(m => [m.value, m.measuredAt]), [[0, '2026-11-12'], [0, '2026-11-20'], [73, '2026-11-23'], [0, '2026-11-28'], [84.6, '2026-12-04']]);
    // The propagation target stays a public shortfall in both environments (ADR 0016): never reported as met.
    assert.match(staygate.metrics![4].baseline, /미달/);
    assert.match(staygate.verification.limitations, /미달/);
    assert.doesNotMatch(JSON.stringify(staygate), /달성/);
    // Channel pre-confirmation is claimed as detection, never as prevention.
    assert.match(staygate.verification.limitations, /초과 판매 자체를 막지 못하고/);
    // Every metric states that this portfolio did not rerun it.
    staygate.metrics!.forEach(m => assert.match(m.environment, /재실행한 결과는 아닙니다/));
    // Every troubleshooting case runs from symptom to a verified result.
    assert.equal(staygate.troubleshooting?.length, 6);
    for (const t of staygate.troubleshooting!) for (const key of ['title', 'symptom', 'cause', 'solution', 'result'] as const) assert.ok(t[key].trim(), key);
    assert.doesNotMatch(JSON.stringify(staygate), /바카티오|vacatio|네이버|야놀자|여기어때|에어비앤비|airbnb|booking|Agoda|Expedia|Trip\.com/i);
});

test('TripRush reports its Phase 1–6 measurements with conditions, limits and the public repository', () => {
    const triprush = content.projects.find(p => p.value.id === 'triprush')!.value;
    assert.equal(triprush.implementationStatus, undefined);
    assert.equal(triprush.verification.status, 'performed');
    assert.equal(triprush.metrics?.length, 4);
    // Every metric states that this portfolio did not rerun it.
    triprush.metrics!.forEach(m => assert.match(m.environment, /재실행한 결과는 아닙니다/));
    // The supplier is a mock and the scope stops before booking; the record must say so.
    assert.match(triprush.verification.limitations, /모의 구현/);
    assert.match(triprush.verification.limitations, /범위 밖/);
    assert.deepEqual(triprush.links, [{ label: 'GitHub · yuhoyuho/TripRush', href: 'https://github.com/yuhoyuho/TripRush' }]);
    for (const t of triprush.troubleshooting!) for (const key of ['title', 'symptom', 'cause', 'solution', 'result'] as const) assert.ok(t[key].trim(), key);
});

test('every flow step quoting a project cites text that exists verbatim in that approved record', async () => {
    const { projectFlows } = await import('../src/components/projects/flows.ts');
    const at = (value: unknown, path: string) => path.split('.').reduce<unknown>((v, key) => (v as Record<string, unknown> | undefined)?.[key], value);
    for (const [slug, flow] of Object.entries(projectFlows)) {
        const record = content.projects.find(p => p.value.slug === slug);
        assert.ok(record, `${slug} flow has no published project`);
        const quoted = flow.steps.flatMap(step => [step, ...(step.branches ?? [])]);
        // Each node is backed by the public record, by code, or both; never by neither.
        quoted.forEach(node => assert.ok(node.content || node.code, `${slug}: ${node.detail} has no source`));
        for (const { content: quote } of quoted.filter(node => node.content)) {
            const text = at(record.value, quote!.path);
            assert.equal(typeof text, 'string', `${slug}: ${quote!.path} is not a text field`);
            assert.ok((text as string).includes(quote!.text), `${slug}: "${quote!.text}" not in ${quote!.path}`);
        }
    }
});

test('home feature blocks quote figures that exist verbatim in the approved record', async () => {
    const { injectedFaults, latencyConditions, latencySteps, projectFeatures } = await import('../src/components/projects/features.ts');
    const at = (value: unknown, path: string) => path.split('.').reduce<unknown>((v, key) => (v as Record<string, unknown> | undefined)?.[key], value);
    for (const { value: p } of content.projects) {
        const feature = projectFeatures[p.slug];
        assert.ok(feature, `${p.slug} has no feature block`);
        const steps = p.slug === 'triprush' ? latencySteps.flatMap(step => step.quote ?? []) : [];
        for (const quote of [...feature.quotes, ...feature.figures.map(figure => figure.quote), ...steps]) assert.ok(String(at(p, quote.path)).includes(quote.text), `${p.slug}: "${quote.text}" not in ${quote.path}`);
    }
    const record = (slug: string) => content.projects.find(p => p.value.slug === slug)!.value;
    for (const fault of injectedFaults) assert.ok(record('staygate').metrics![0].method.includes(`${fault.label} ${fault.percent}%`), fault.label);
    for (const step of latencySteps) assert.ok(record('triprush').metrics![1].baseline.includes(step.text), step.label);
    assert.equal(record('triprush').metrics![1].method, latencyConditions);
});

test('result charts plot numbers that exist verbatim in the approved record', async () => {
    const { cacheEffect, propagation } = await import('../src/components/projects/features.ts');
    const at = (value: unknown, path: string) => String(path.split('.').reduce<unknown>((v, key) => (v as Record<string, unknown> | undefined)?.[key], value));
    const record = (slug: string) => content.projects.find(p => p.value.slug === slug)!.value;
    assert.ok(at(record('staygate'), propagation.targetQuote.path).includes(propagation.targetQuote.text));
    assert.ok(propagation.targetQuote.text.includes(`${propagation.target}%`));
    for (const row of propagation.rows) {
        assert.ok(at(record('staygate'), row.quote.path).includes(row.quote.text), row.label);
        assert.ok(row.quote.text.includes(`${row.from}~${row.to}%`), row.label);
        // The chart says that every condition missed the target.
        assert.ok(row.to < propagation.target, row.label);
    }
    for (const quote of [cacheEffect.quote, cacheEffect.condition]) assert.ok(at(record('triprush'), quote.path).includes(quote.text), quote.path);
    for (const { off, on } of cacheEffect.groups) for (const value of [off, on]) assert.ok(cacheEffect.quote.text.includes(value.toLocaleString('en-US')), String(value));
});

test('every published project is filed, filterable and pictured, and links may target the new pages only', async () => {
    const { catalog, filters, openSource, projectImage } = await import('../src/components/projects/catalog.ts');
    const { existsSync } = await import('node:fs');
    for (const slug of [...content.projects.map(p => p.value.slug), openSource.slug]) {
        assert.ok(catalog[slug]?.filters.length, `${slug} is missing from every filter`);
        catalog[slug].filters.forEach(name => assert.ok(filters.includes(name)));
        const { full, card } = projectImage(slug)!;
        for (const file of [full, card]) assert.ok(existsSync(`public${file}`), file);
    }
    for (const [href, allowed] of [['/projects/', true], ['/contact/', true], ['/admin/', false], ['/projects', false]] as const) {
        const profile = structuredClone(content.profile!.value);
        profile.hero.primaryCTA.href = href;
        assert.equal(validateContent({ ...content, profile: approved(profile) }).length === 0, allowed, href);
    }
});

test('every published project has a progress track ordered done → current → next with at most one current stage', async () => {
    const { projectProgress } = await import('../src/components/projects/progress.ts');
    const order = { done: 0, current: 1, next: 2 } as const;
    for (const { value: p } of content.projects) {
        const track = projectProgress[p.slug];
        assert.ok(track, `${p.slug} has no progress track`);
        const ranks = track.stages.map(s => order[s.status]);
        assert.deepEqual(ranks, [...ranks].sort((a, b) => a - b), `${p.slug} stages out of order`);
        // StayGate and TripRush finished every planned phase, so they have no current stage.
        assert.equal(track.stages.filter(s => s.status === 'current').length, ['staygate', 'triprush'].includes(p.slug) ? 0 : 1);
        track.stages.filter(s => s.status !== 'done').forEach(s => assert.equal(s.date, undefined, `${p.slug} ${s.index} dated before it is done`));
    }
});

test('cards take the problem and the counts from the approved records, and keep the condition of each measurement', async () => {
    const { mergedChanges, selectPublicContent } = await import('../src/lib/content/public-selectors.ts');
    const { contributionCardData, projectCardData } = await import('../src/components/projects/cards.ts');
    const { projects, contributions: [contribution] } = selectPublicContent(content);
    for (const p of projects) {
        const card = projectCardData(p);
        assert.ok(p.problem[0].startsWith(card.problem), p.slug);
        assert.equal(card.figures.length, 2);
        card.figures.forEach(figure => assert.ok(figure.condition, `${p.slug}: ${figure.label}`));
    }
    const card = contributionCardData(contribution);
    assert.ok(contribution.summary.startsWith(card.problem));
    assert.ok(card.headline.includes(`${mergedChanges(contribution).length}건`));
    assert.equal(card.figures.reduce((sum, figure) => sum + Number(figure.value), 0), mergedChanges(contribution).length);
});


test('public contact uses the supplied address and optional intro still requires field approval', () => {
    assert.equal(content.profile?.value.hero.displayName, '이유호');
    assert.equal(content.profile?.value.contact.channels.find(c => c.type === 'email')?.href, 'mailto:leeyuho123@naver.com');
    const changed = structuredClone(content);
    changed.profile!.receipt.approvedPaths = changed.profile!.receipt.approvedPaths.filter(p => p !== 'contact.intro');
    assert.match(validateContent(changed, false).join(), /missing field approval/);
});

test('published ECC contribution: five merged PRs in display order, links derived from the same records', async () => {
    const { mergedChanges, selectPublicContent } = await import('../src/lib/content/public-selectors.ts');
    const [ecc] = selectPublicContent(content).contributions;
    assert.equal(content.contributions.length, 1);
    assert.equal(ecc.repository.href, 'https://github.com/affaan-m/ECC');
    assert.deepEqual(ecc.changes.map(c => c.number), [4124, 3926, 3921, 3920, 3919]);
    ecc.changes.forEach(c => { assert.equal(c.status, 'merged'); assert.equal(c.href, `https://github.com/affaan-m/ECC/pull/${c.number}`); });
    // Two guide/reproduction-SQL contributions and three runtime-code/test contributions.
    assert.deepEqual(ecc.changes.map(c => c.kind), ['code', 'code', 'code', 'guide', 'guide']);
    assert.equal(mergedChanges(ecc).length, 5);
    assert.equal(ecc.allChangesLink.href, 'https://github.com/affaan-m/ECC/pulls?q=is%3Apr+is%3Amerged+author%3Ayuhoyuho');
    // No unverified outcome claims (incident reduction, performance rates, user counts, a full-suite pass).
    assert.doesNotMatch(JSON.stringify(ecc), /%(?!3A)|장애 감소|성능 개선|사용자 수|전체 테스트 통과/);
});

test('contribution contract rejects unmerged, mismatched, duplicate, unknown-kind and unapproved changes', () => {
    const base = () => structuredClone(content.contributions[0].value);
    const cases: [string, (c: ReturnType<typeof base>) => void, RegExp][] = [
        ['open PR', c => Object.assign(c.changes[0], { status: 'open' }), /unmerged change/],
        ['number/link mismatch', c => { c.changes[0].href = 'https://github.com/affaan-m/ECC/pull/1'; }, /URL\/number mismatch/],
        ['other repository', c => { c.changes[1].href = `https://github.com/someone/else/pull/${c.changes[1].number}`; }, /URL\/number mismatch/],
        ['duplicate number', c => { c.changes[1] = { ...c.changes[0] }; }, /duplicate change number/],
        ['unknown kind', c => Object.assign(c.changes[0], { kind: 'docs' }), /unknown change kind/],
        ['repo/fullName mismatch', c => { c.repository.fullName = 'affaan-m/other'; }, /repository URL\/fullName mismatch/],
        ['unsafe all-changes link', c => { c.allChangesLink.href = 'javascript:alert(1)'; }, /unsafe\/unknown URL/],
        ['all-changes link elsewhere', c => { c.allChangesLink.href = 'https://example.com/pulls?q=x'; }, /all-changes link outside repository/],
        ['private key', c => Object.assign(c, { private: 'secret' }), /unknown\/private property/],
    ];
    for (const [name, change, expected] of cases) {
        const value = base();
        change(value);
        assert.match(validateContent({ ...content, contributions: [approved(value)] }, false).join('\n'), expected, name);
    }
    // Editing a published value without a new approval invalidates the receipt.
    const edited = structuredClone(content);
    edited.contributions[0].value.changes[0].title = '변경된 제목';
    assert.match(validateContent(edited, false).join(), /digest/);
    const unapproved = structuredClone(content);
    unapproved.contributions[0].receipt.approvedPaths = unapproved.contributions[0].receipt.approvedPaths.filter(p => p !== 'changes.0.summary');
    assert.match(validateContent(unapproved, false).join(), /missing field approval/);
    assert.throws(() => selectStaticProjectParams(unapproved), /missing field approval/);
});

test('hero badge anchor to the open-source section is an allowed internal link', () => {
    const value = structuredClone(content.contributions[0].value);
    value.allChangesLink.href = '/#open-source';
    assert.doesNotMatch(validateContent({ ...content, contributions: [approved(value)] }, false).join(), /unsafe/);
    value.allChangesLink.href = '/#not-a-section';
    assert.match(validateContent({ ...content, contributions: [approved(value)] }, false).join(), /unsafe\/unknown URL/);
    // Skills was folded into About, so the old anchor is no longer a valid target.
    value.allChangesLink.href = '/#skills';
    assert.match(validateContent({ ...content, contributions: [approved(value)] }, false).join(), /unsafe\/unknown URL/);
});

test('unknown project category and unpublished featured project are rejected', () => {
    const bad = sample();
    bad.projects[0] = approved({ ...structuredClone(project), category: 'side' as PublicProject['category'] });
    assert.match(validateContent(bad, false).join(), /unknown project category/);
    const profile = structuredClone(content.profile!.value);
    profile.about.featuredProjectIds = ['test', 'private-id'];
    const c: Content = { ...sample(), profile: approved(profile) };
    assert.match(validateContent(c, false).join(), /private-id: unpublished featured project/);
    assert.doesNotMatch(validateContent(c, false).join(), /test: unpublished/);
});
