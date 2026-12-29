import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { content } from '@/content';
import { selectPublicContent, selectStaticProjectParams } from '@/lib/content/public-selectors';
import { pageMetadata } from '@/lib/metadata';
import { Page } from '@/components/layout/Page';
import { ProjectDetail } from '@/components/projects/ProjectDetail';
import { inFeatureOrder } from '@/components/projects/features';
export const dynamicParams = false;
export function generateStaticParams() { return selectStaticProjectParams(content); }
function findProject(slug: string) { return selectPublicContent(content).projects.find(project => project.slug === slug); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const project = findProject((await params).slug);
    if (!project) notFound();
    return pageMetadata({ title: `${project.publicTitle} | 이유호`, description: project.summary, type: 'article' });
}
export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
    const project = findProject((await params).slug);
    if (!project) notFound();
    const ordered = inFeatureOrder(selectPublicContent(content).projects);
    const next = ordered[(ordered.findIndex(p => p.slug === project.slug) + 1) % ordered.length];
    return <Page><ProjectDetail project={project} next={next.slug === project.slug ? undefined : next}/></Page>;
}
