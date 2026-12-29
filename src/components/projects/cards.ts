import type { PublicContribution, PublicProject } from '@/lib/content/types';
import { firstSentence, mergedChanges } from '../../lib/content/public-selectors.ts';
import { catalog, openSource, type Filter } from './catalog.ts';
import { projectFeatures } from './features.ts';

export type CardData = {
    slug: string; href: string; filters: readonly Filter[]; badges: readonly string[]; tint: string;
    title: string; headline: string; problem: string;
    figures: { value: string; unit: string; label: string; condition?: string }[];
    keywords: readonly string[];
};

/** Problem sentences and figures come straight from the approved record; only the headline and keywords are editorial (features.ts). */
export function projectCardData(p: PublicProject): CardData {
    const entry = catalog[p.slug] ?? { filters: [], badges: p.tags ?? [], tint: 'var(--violet-bright)' };
    const feature = projectFeatures[p.slug];
    return {
        slug: p.slug, href: `/projects/${p.slug}/`, ...entry, title: p.publicTitle,
        headline: feature ? feature.title.join(' ') : firstSentence(p.summary),
        problem: firstSentence(p.problem[0]),
        figures: feature?.figures.map(({ value, unit, label, condition }) => ({ value, unit, label, condition })) ?? [],
        keywords: feature?.points ?? p.stack.map(s => s.name),
    };
}
export function contributionCardData(c: PublicContribution): CardData {
    const merged = mergedChanges(c);
    const count = (kind: string) => String(merged.filter(change => change.kind === kind).length);
    const lead = firstSentence(c.summary);
    return {
        ...openSource, ...catalog[openSource.slug], title: 'Open Source',
        headline: `${c.repository.fullName}에 PR ${merged.length}건 병합`,
        problem: lead,
        figures: [{ value: count('code'), unit: '건', label: '코드와 회귀 테스트' }, { value: count('guide'), unit: '건', label: '가이드와 재현 SQL' }],
        keywords: ['Stop 훅', '프로세스 출력', '파괴적 SQL 감지', 'PostgreSQL 마이그레이션'],
    };
}
