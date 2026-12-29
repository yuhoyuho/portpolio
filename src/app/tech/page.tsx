import { content } from '@/content';
import { selectPublicContent } from '@/lib/content/public-selectors';
import { pageMetadata } from '@/lib/metadata';
import type { CSSProperties } from 'react';
import { Container } from '@/components/layout/Container';
import { Page, PageHeader } from '@/components/layout/Page';
import { catalog } from '@/components/projects/catalog';
import { inFeatureOrder } from '@/components/projects/features';
import { ActionLink } from '@/components/ui/ActionLink';
import { Icon, type IconName } from '@/components/ui/Icon';
import { SectionHeading } from '@/components/ui/SectionHeading';

export const metadata = pageMetadata({ title: 'Tech | 이유호', description: 'Java·Kotlin·Spring, MySQL·MongoDB·Redis, Docker·AWS EC2, Prometheus·Grafana를 어떤 프로젝트에서 무엇에 썼는지 정리했습니다.' });

const icons: Record<string, IconName> = { Backend: 'server', 'Database & Cache': 'database', 'DevOps & Infrastructure': 'deploy', 'Monitoring & Logging': 'pulse' };

export default function TechPage() {
    const { skills, projects } = selectPublicContent(content);
    return <Page>
        <PageHeader eyebrow="Tech" title="기술 스택" lead="이름만 나열하지 않고, 어디에 어떻게 썼는지 함께 적었습니다."/>
        <div><Container>
            <ul className="skills" role="list">{skills.map(skill => <li key={skill.id} data-reveal="">
                <span className="icon-tile"><Icon name={icons[skill.category ?? ''] ?? 'code'}/></span>
                <div>
                    <p className="meta">{skill.category}</p>
                    <h2>{skill.name}</h2>
                    {skill.usageContext !== skill.category && <p>{skill.usageContext}</p>}
                </div>
                <ul className="checks" role="list">{skill.evidenceRefs.map(ref => ref.type === 'statement' ? <li key={ref.description}><Icon name="check"/>{ref.description}</li> : null)}</ul>
            </li>)}</ul>
        </Container></div>
        <section className="section" aria-labelledby="usage-title"><Container>
            <SectionHeading id="usage-title" title="프로젝트에서 쓴 방식"/>
            <div className="usage">{inFeatureOrder(projects).map(p => <article key={p.id} data-reveal="" style={{ '--tint': catalog[p.slug]?.tint ?? 'var(--violet-bright)' } as CSSProperties}>
                <header><h3>{p.publicTitle}</h3><ActionLink href={`/projects/${p.slug}/#stack`} label="사례 보기" context={p.publicTitle}/></header>
                <dl>{p.stack.map(s => <div key={s.name}><dt>{s.name}{s.version && ` (${s.version})`}</dt><dd>{s.usage}</dd></div>)}</dl>
            </article>)}</div>
        </Container></section>
    </Page>;
}
