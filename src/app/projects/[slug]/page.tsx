import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { content } from '@/content';
import { selectPublicContent, selectStaticProjectParams } from '@/lib/content/public-selectors';
import { ProjectDetail } from '@/components/projects/ProjectDetail';
export const dynamicParams = false;
export function generateStaticParams() { return selectStaticProjectParams(content); }
function findProject(slug: string) { return selectPublicContent(content).projects.find(project => project.slug === slug); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const project = findProject((await params).slug);
    if (!project) notFound();
    return { title: `${project.publicTitle} | 이유호`, description: project.summary, openGraph: { title: `${project.publicTitle} | 이유호`, description: project.summary, locale: 'ko_KR', type: 'article' } };
}
export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
    const project = findProject((await params).slug);
    if (!project) notFound();
    return <ProjectDetail project={project}/>;
}
