/** How each project is filed and pictured in the lists. Wording follows the approved records; tints only colour small accents. */
export const filters = ['전체', '예약·여행', 'ERP·연동', '인프라·안정성', '오픈소스'] as const;
export type Filter = (typeof filters)[number];
/** `focus`: which part of the picture stays when a card crops it to a narrow column. */
export type CatalogEntry = { filters: Filter[]; badges: string[]; tint: string; focus: string };

export const catalog: Record<string, CatalogEntry> = {
    staygate: { filters: ['예약·여행', '인프라·안정성'], badges: ['예약·여행', '동시성', '정합성'], tint: '#b3a1ff', focus: '82%' },
    'we-trade': { filters: ['ERP·연동'], badges: ['ERP·연동', '병렬 처리', '실무'], tint: '#8fb0ff', focus: '90%' },
    triprush: { filters: ['예약·여행', '인프라·안정성'], badges: ['예약·여행', '성능', '장애 격리'], tint: '#ffb596', focus: '70%' },
    'open-source': { filters: ['오픈소스'], badges: ['오픈소스', 'PostgreSQL', '회귀 테스트'], tint: '#c5b8ff', focus: '74%' },
};
export const openSource = { slug: 'open-source', href: '/projects/open-source/' } as const;

/** Rendered by scripts/scenes. Mood pictures only: they document nothing, so they carry no alternative text. */
export function projectImage(slug: string) {
    return slug in catalog ? { full: `/images/projects/${slug}.webp`, card: `/images/projects/${slug}-card.webp`, focus: catalog[slug].focus } : undefined;
}
