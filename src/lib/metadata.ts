import type { Metadata } from 'next';

export const siteTitle = '이유호 | Backend Developer';
/** Every page sets its own title and description; Next.js replaces openGraph as a whole, so it is repeated here in one place. */
export function pageMetadata({ title, description, type = 'website' }: { title: string; description: string; type?: 'website' | 'article' }): Metadata {
    return { title, description, openGraph: { title, description, locale: 'ko_KR', type } };
}
