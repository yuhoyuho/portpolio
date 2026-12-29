import type { Content, PublicContribution } from './types.ts';
import { validateContent } from './validate.ts';
export function selectPublicContent(content: Content) {
    const errors = validateContent(content, false);
    if (errors.length)
        throw new Error(errors.join('\n'));
    return { profile: content.profile?.value ?? null, experiences: content.experiences.map(x => x.value), projects: content.projects.map(x => x.value), skills: content.skills.map(x => x.value), contributions: content.contributions.map(x => x.value) };
}
// Phase 5 generateStaticParams must return this list; no synthetic fallback slug.
export function selectStaticProjectParams(content: Content) { return selectPublicContent(content).projects.map(({ slug }) => ({ slug })); }
/** Reuse the opening sentence of approved copy where the full text has a dedicated section. */
export function firstSentence(text: string) {
    const end = text.indexOf('. ');
    return end < 0 ? text : text.slice(0, end + 1);
}
/** Every count shown on the page (hero badge, card outcome, kind totals) is derived from the same validated change list. */
export function mergedChanges(contribution: PublicContribution) { return contribution.changes.filter(change => change.status === 'merged'); }
