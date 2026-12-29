import { validateShape } from './schema.ts';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import type { Content, PublicRecord } from './types.ts';
// Internal anchors a public link may target. Skills lives inside About, so #skills is not a target.
export const sections = ['hero', 'projects', 'open-source', 'experience', 'about', 'contact'] as const;
/** Top-level pages a public link may target, written with their trailing slash. */
export const pages = ['/projects/', '/experience/', '/tech/', '/about/', '/contact/'] as const;
export const contributionKinds = ['guide', 'code'] as const;
export const projectCategories = ['work', 'personal'] as const;
export function digest(value: unknown) { return createHash('sha256').update(JSON.stringify(value)).digest('hex'); }
export function validateContent(content: Content, release = true): string[] {
    const errors: string[] = validateShape(content);
    if (errors.length)
        return errors;
    const fail = (path: string, message: string) => errors.push(`${path}: ${message}`);
    const required = (value: unknown, path: string) => { if (value == null || value === '' || (Array.isArray(value) && !value.length))
        fail(path, 'required'); };
    function inspect(value: unknown, path: string, receipt: PublicRecord<unknown>['receipt']) {
        if (value == null) {
            fail(path, 'null');
            return;
        }
        if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
            if (!receipt.approvedPaths.includes(path))
                fail(path, 'missing field approval');
            if (!receipt.evidencePaths.includes(path))
                fail(path, 'missing confirmed evidence/editorial review');
            if (typeof value === 'string' && (!value.trim() || /TODO|placeholder|사용자 확인|자료 미입력|레이아웃 테스트/i.test(value)))
                fail(path, 'unfinished value');
            if (typeof value === 'number' && !Number.isFinite(value))
                fail(path, 'invalid number');
        }
        else if (Array.isArray(value))
            value.forEach((v, i) => inspect(v, `${path}.${i}`, receipt));
        else if (typeof value === 'object')
            for (const [key, v] of Object.entries(value)) {
                if (['private', 'disclosure', 'evidence', 'fieldStatus', 'editorialState', 'receipt'].includes(key))
                    fail(path, 'editorial/private key');
                inspect(v, path ? `${path}.${key}` : key, receipt);
            }
        if (typeof value === 'object' && !Array.isArray(value)) {
            const obj = value as Record<string, unknown>;
            if ('href' in obj) {
                const href = String(obj.href);
                if (!(href.startsWith('/#') && sections.includes(href.slice(2) as typeof sections[number])) && !pages.includes(href as typeof pages[number]) && !/^https?:\/\/[^\s]+$/.test(href) && !/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/.test(href))
                    fail(path, 'unsafe/unknown URL');
            }
            if ('src' in obj) {
                const root = resolve('public');
                const file = resolve(root, String(obj.src).replace(/^\//, ''));
                if (!String(obj.src).startsWith('/images/') || !file.startsWith(root + sep) || !existsSync(file))
                    fail(path, 'missing/unsafe asset');
                if (!(Number(obj.width) > 0 && Number(obj.height) > 0) || !obj.alt)
                    fail(path, 'asset dimensions/alt');
            }
            if ('year' in obj && (!Number.isInteger(obj.year) || Number(obj.year) < 1900 || ('month' in obj && (!Number.isInteger(obj.month) || Number(obj.month) < 1 || Number(obj.month) > 12))))
                fail(path, 'invalid date precision');
        }
    }
    function record<T>(r: PublicRecord<T>, path: string) {
        if (!r.receipt.version || digest(r.value) !== r.receipt.digest)
            fail(path, 'approval version/digest mismatch');
        inspect(r.value, '', r.receipt);
    }
    if (release) {
        if (!content.profile)
            fail('hero/about/contact', 'approved profile required');
        for (const key of ['experiences', 'projects', 'skills'] as const)
            required(content[key], key);
    }
    const ids = new Set<string>();
    const slugs = new Set<string>();
    function identity(id: string) { if (!id || ids.has(id))
        fail('id', 'missing/duplicate ID'); ids.add(id); }
    if (content.profile) {
        record(content.profile, 'profile');
        const p = content.profile.value;
        for (const key of ['displayName', 'role', 'headline', 'intro', 'primaryCTA', 'secondaryCTA'] as const)
            required(p.hero[key], `hero.${key}`);
        if (p.hero.role !== 'Backend Developer')
            fail('hero.role', 'invalid role');
        for (const key of ['intro', 'fullstackContext', 'backendFocus'] as const)
            required(p.about[key], `about.${key}`);
        required(p.contact.channels, 'contact.channels');
    }
    for (const r of content.projects) {
        record(r, 'project');
        const p = r.value;
        identity(p.id);
        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug) || slugs.has(p.slug))
            fail('slug', 'invalid/duplicate slug');
        slugs.add(p.slug);
        if (!projectCategories.includes(p.category))
            fail(p.id, 'unknown project category');
        for (const key of ['publicTitle', 'summary', 'roleSummary', 'stack', 'problem', 'constraintsAndDecisions', 'implementation', 'outcome', 'outcomeSummary', 'retrospective'] as const)
            required(p[key], key);
        for (const key of ['purpose', 'audience', 'periodLabel'] as const)
            required(p.overview[key], `overview.${key}`);
        for (const key of ['frontend', 'backend', 'database', 'integration'] as const) {
            const role = p.roles[key];
            if (!role || !['direct', 'shared', 'none'].includes(role.status) || !role.description)
                fail(key, 'unconfirmed role');
        }
        for (const tech of p.stack) {
            required(tech.name, 'stack.name');
            required(tech.usage, 'stack.usage');
        }
        for (const decision of p.constraintsAndDecisions)
            for (const key of ['constraint', 'decision', 'owner', 'reason'] as const)
                required(decision[key], `decision.${key}`);
        if (p.implementationStatus !== undefined && p.implementationStatus !== 'planned')
            fail('implementationStatus', 'invalid implementation status');
        for (const t of p.troubleshooting ?? [])
            for (const key of ['title', 'symptom', 'cause', 'solution', 'result'] as const)
                required(t[key], `troubleshooting.${key}`);
        required(p.verification.limitations, 'verification.limitations');
        if (p.verification.status === 'performed')
            for (const key of ['method', 'conditions', 'observations'] as const)
                required(p.verification[key], key);
        else if (p.verification.status === 'notPerformed') {
            required(p.verification.statement, 'verification.statement');
            if (['method', 'conditions', 'observations'].some(k => k in p.verification))
                fail('verification', 'performed fields on notPerformed');
        }
        else
            fail('verification', 'unknown verification');
        for (const m of p.metrics ?? [])
            for (const key of ['value', 'unit', 'measuredAt', 'environment', 'method', 'baseline', 'sourceLabel'] as const)
                required(m[key], `metrics.${key}`);
    }
    const projectIds = new Set(content.projects.map(r => r.value.id));
    for (const id of content.profile?.value.about.featuredProjectIds ?? [])
        if (!projectIds.has(id))
            fail(id, 'unpublished featured project');
    for (const r of content.experiences) {
        record(r, 'experience');
        const e = r.value;
        identity(e.id);
        for (const key of ['organizationLabel', 'position', 'responsibilities'] as const)
            required(e[key], key);
        if (!e.period.start || (!e.period.current && !e.period.end) || (e.period.current && e.period.end))
            fail('period', 'incomplete period');
        for (const id of e.projectIds ?? [])
            if (!projectIds.has(id))
                fail(id, 'unpublished project reference');
    }
    for (const r of content.skills) {
        record(r, 'skill');
        const s = r.value;
        identity(s.id);
        required(s.name, 'skill.name');
        required(s.usageContext, 'skill.usageContext');
        required(s.evidenceRefs, 'skill.evidenceRefs');
        for (const ref of s.evidenceRefs)
            if (ref.type === 'project' ? !projectIds.has(ref.id) : ref.type !== 'statement' || !ref.description)
                fail(s.id, 'invalid skill evidence');
    }
    for (const r of content.contributions) {
        record(r, 'contribution');
        const c = r.value;
        identity(c.id);
        for (const key of ['shortName', 'role', 'summary', 'targetBranch', 'changes'] as const)
            required(c[key], `contribution.${key}`);
        for (const key of ['label', 'href', 'fullName'] as const)
            required(c.repository[key], `repository.${key}`);
        const repo = c.repository.href.replace(/\/+$/, '');
        if (!/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+$/.test(repo) || repo !== `https://github.com/${c.repository.fullName}`)
            fail(c.id, 'repository URL/fullName mismatch');
        if (!c.allChangesLink.href.startsWith(`${repo}/pulls?`))
            fail(c.id, 'all-changes link outside repository');
        const numbers = new Set<number>();
        for (const change of c.changes) {
            const path = `${c.id}#${change.number}`;
            for (const key of ['title', 'summary'] as const)
                required(change[key], `change.${key}`);
            if (!Number.isInteger(change.number) || change.number < 1 || numbers.has(change.number))
                fail(path, 'invalid/duplicate change number');
            numbers.add(change.number);
            // Only merged work is publishable: open, closed or draft pull requests never reach the page.
            if (change.status !== 'merged')
                fail(path, 'unmerged change');
            if (!contributionKinds.includes(change.kind))
                fail(path, 'unknown change kind');
            // The visible number and the link must point at the same pull request.
            if (change.href !== `${repo}/pull/${change.number}`)
                fail(path, 'change URL/number mismatch');
        }
    }
    return errors;
}
