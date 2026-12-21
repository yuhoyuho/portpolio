// Runtime allowlist: unknown properties cannot cross the publication boundary.
type Shape = 'string' | 'number' | 'boolean' | readonly [
    Shape
] | {
    [key: string]: Shape;
};
const link: Shape = { label: 'string', href: 'string' };
const media: Shape = { src: 'string', alt: 'string', width: 'number', height: 'number', 'caption?': 'string' };
const date: Shape = { year: 'number', 'month?': 'number' };
const period: Shape = { start: date, current: 'boolean', 'end?': date };
const role: Shape = { status: 'string', description: 'string' };
const project: Shape = { id: 'string', category: 'string', slug: 'string', publicTitle: 'string', summary: 'string', roleSummary: 'string', overview: { purpose: 'string', audience: 'string', periodLabel: 'string', 'teamSize?': 'string' }, roles: { frontend: role, backend: role, database: role, integration: role }, stack: [{ name: 'string', usage: 'string', 'version?': 'string' }], problem: ['string'], constraintsAndDecisions: [{ constraint: 'string', decision: 'string', owner: 'string', reason: 'string', 'alternatives?': ['string'], 'tradeoff?': 'string', 'revisit?': 'string' }], 'implementationStatus?': 'string', implementation: ['string'], 'troubleshooting?': [{ title: 'string', symptom: 'string', cause: 'string', solution: 'string', result: 'string' }], verification: { status: 'string', limitations: 'string', 'method?': 'string', 'conditions?': 'string', 'observations?': 'string', 'statement?': 'string' }, outcome: 'string', outcomeSummary: 'string', retrospective: ['string'], 'metrics?': [{ value: 'number', unit: 'string', measuredAt: 'string', environment: 'string', method: 'string', baseline: 'string', sourceLabel: 'string' }], 'links?': [link], 'media?': [media], 'tags?': ['string'] };
const shapes: Record<string, Shape> = {
    profile: { hero: { displayName: 'string', role: 'string', headline: 'string', intro: 'string', primaryCTA: link, secondaryCTA: link, 'resumeLink?': link }, about: { intro: 'string', fullstackContext: 'string', backendFocus: 'string', 'workingPrinciples?': ['string'], 'featuredProjectIds?': ['string'] }, contact: { 'intro?': 'string', channels: [{ label: 'string', href: 'string', type: 'string' }] } },
    projects: project,
    experiences: { id: 'string', organizationLabel: 'string', period, position: 'string', responsibilities: ['string'], 'projectIds?': ['string'], 'employmentType?': 'string' },
    skills: { id: 'string', name: 'string', usageContext: 'string', evidenceRefs: [{ type: 'string', 'id?': 'string', 'description?': 'string' }], 'category?': 'string', 'experiencePeriod?': period },
    contributions: { id: 'string', shortName: 'string', repository: { label: 'string', href: 'string', fullName: 'string' }, role: 'string', summary: 'string', targetBranch: 'string', changes: [{ number: 'number', title: 'string', summary: 'string', kind: 'string', status: 'string', href: 'string' }], allChangesLink: link },
};
function check(value: unknown, shape: Shape, path: string, errors: string[]) {
    if (typeof shape === 'string') {
        if (typeof value !== shape)
            errors.push(`${path}: expected ${shape}`);
        return;
    }
    if (Array.isArray(shape)) {
        if (!Array.isArray(value))
            errors.push(`${path}: expected array`);
        else
            value.forEach((v, i) => check(v, shape[0], `${path}.${i}`, errors));
        return;
    }
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
        errors.push(`${path}: expected object`);
        return;
    }
    const data = value as Record<string, unknown>;
    const spec = shape as Record<string, Shape>;
    const allowed = Object.keys(spec).map(k => k.replace(/\?$/, ''));
    for (const key of Object.keys(data))
        if (!allowed.includes(key))
            errors.push(`${path}.${key}: unknown/private property`);
    for (const [key, s] of Object.entries(spec)) {
        const name = key.replace(/\?$/, '');
        if (key.endsWith('?') && !(name in data))
            continue;
        check(data[name], s, `${path}.${name}`, errors);
    }
}
export function validateShape(content: unknown): string[] {
    const errors: string[] = [];
    if (!content || typeof content !== 'object')
        return ['content: expected object'];
    const c = content as Record<string, unknown>;
    for (const key of Object.keys(c))
        if (!Object.keys(shapes).includes(key))
            errors.push(`${key}: unknown content`);
    for (const [key, shape] of Object.entries(shapes)) {
        if (key === 'profile' && c[key] === null)
            continue;
        const records = key === 'profile' ? [c[key]] : c[key];
        if (!Array.isArray(records)) {
            errors.push(`${key}: expected records`);
            continue;
        }
        for (const [i, r] of records.entries())
            check(r, { value: shape, receipt: { digest: 'string', approvedPaths: ['string'], evidencePaths: ['string'], version: 'string' } }, `${key}.${i}`, errors);
    }
    return errors;
}
