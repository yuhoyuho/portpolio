import type { Content, PublicProjectCard } from './types.ts';
import { validateContent } from './validate.ts';
export function selectPublicContent(content: Content) {
    const errors = validateContent(content, false);
    if (errors.length)
        throw new Error(errors.join('\n'));
    return { profile: content.profile?.value ?? null, experiences: content.experiences.map(x => x.value), projects: content.projects.map(x => x.value), skills: content.skills.map(x => x.value) };
}
export function selectPublicProjectCards(content: Content): PublicProjectCard[] {
    return selectPublicContent(content).projects.map(p => ({ id: p.id, slug: p.slug, publicTitle: p.publicTitle, summary: p.summary, roleSummary: p.roleSummary, stack: p.stack, outcomeSummary: p.outcomeSummary, detailRef: p.id, ...(p.media?.[0] ? { thumbnail: p.media[0] } : {}), ...(p.tags ? { tags: p.tags } : {}) }));
}
// Phase 5 generateStaticParams must return this list; no synthetic fallback slug.
export function selectStaticProjectParams(content: Content) { return selectPublicContent(content).projects.map(({ slug }) => ({ slug })); }
