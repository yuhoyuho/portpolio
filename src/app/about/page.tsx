import type { CSSProperties } from 'react';
import Link from 'next/link';
import { content } from '@/content';
import { selectPublicContent } from '@/lib/content/public-selectors';
import { pageMetadata } from '@/lib/metadata';
import { Container } from '@/components/layout/Container';
import { Page, PageHeader } from '@/components/layout/Page';
import { ContactBand, Principles } from '@/components/home/HomeSections';
import { catalog } from '@/components/projects/catalog';
import { projectFeatures } from '@/components/projects/features';
import { ProjectVisual } from '@/components/projects/ProjectVisual';
import { Icon } from '@/components/ui/Icon';
import { SectionHeading } from '@/components/ui/SectionHeading';

const { profile, projects } = selectPublicContent(content);
export const metadata = pageMetadata({ title: 'About | 이유호', description: profile ? `${profile.about.intro} ${profile.about.fullstackContext}` : '백엔드 개발자 소개' });

export default function AboutPage() {
    if (!profile) return null;
    const { about, contact } = profile;
    const featured = (about.featuredProjectIds ?? []).map(id => projects.find(p => p.id === id)).filter(p => p !== undefined);
    return <Page>
        <PageHeader eyebrow="About" title={about.intro}/>
        <div><Container>
            <div className="about-copy"><p>{about.fullstackContext}</p><p>{about.backendFocus}</p></div>
        </Container></div>
        {!!about.workingPrinciples?.length && <section className="section" aria-labelledby="principles-title"><Container>
            <SectionHeading id="principles-title" title="일하는 방식"/>
            <Principles items={about.workingPrinciples}/>
        </Container></section>}
        {!!featured.length && <section className="section section-line" aria-labelledby="featured-title"><Container>
            <SectionHeading id="featured-title" title="대표 프로젝트"/>
            <div className="feature-grid">{featured.map(p => <article key={p.id} className="feature-card" data-reveal="" style={{ '--tint': catalog[p.slug]?.tint ?? 'var(--violet-bright)' } as CSSProperties}>
                <ProjectVisual slug={p.slug} className="feature-visual"/>
                <div className="feature-body">
                    <p className="meta">{p.category === 'work' ? '실무 프로젝트' : '개인 프로젝트'} · {p.overview.periodLabel}</p>
                    <h3><Link className="card-link" href={`/projects/${p.slug}/`}>{p.publicTitle}</Link></h3>
                    <p className="feature-title">{projectFeatures[p.slug]?.title.join(' ')}</p>
                    <p className="feature-lead">{p.outcomeSummary}</p>
                    <span className="card-more" aria-hidden="true">자세히 보기<Icon name="arrow"/></span>
                </div>
            </article>)}</div>
        </Container></section>}
        <ContactBand contact={contact}/>
    </Page>;
}
