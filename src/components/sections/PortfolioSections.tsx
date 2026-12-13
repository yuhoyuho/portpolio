import type { ReactNode } from 'react';
import type { PublicProfile, PublicExperience, PublicSkill, PublicProject, PublicProjectCard, PublicContribution, Period } from '@/lib/content/types';
import { Container } from '@/components/layout/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { EmptyState } from '@/components/ui/EmptyState';
import { ActionLink } from '@/components/ui/ActionLink';
import { ProjectCard } from '@/components/projects/ProjectCard';
import { ContributionCard } from '@/components/open-source/ContributionCard';
import { firstSentence, mergedChanges } from '@/lib/content/public-selectors';

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
    return <section id={id} tabIndex={-1} aria-labelledby={`${id}-title`} className="section-frame">
        <Container>
            <SectionHeading id={`${id}-title`} title={title}/>
            {children}
        </Container>
    </section>;
}
/** Shared by the section id and the hero evidence link so the two can never drift apart. */
const OPEN_SOURCE_ID = 'open-source';

export function Hero({ hero, projects = [], contribution }: { hero?: PublicProfile['hero']; projects?: PublicProjectCard[]; contribution?: PublicContribution }) {
    const proofs = [
        ...projects.map(project => ({
            key: `project-${project.id}`,
            href: `/#project-${project.slug}`,
            name: project.publicTitle,
            meta: firstSentence(project.summary),
            target: `${project.publicTitle} 프로젝트로 이동`,
        })),
        ...(contribution ? [{
            key: `contribution-${contribution.id}`,
            href: `/#${OPEN_SOURCE_ID}`,
            name: `${contribution.shortName} PR ${mergedChanges(contribution).length}건`,
            meta: contribution.role,
            target: '병합된 PR이 있는 Open Source 섹션으로 이동',
        }] : []),
    ];
    return <section id="hero" aria-labelledby="hero-title" className="section-frame hero">
        <Container>
            <div className="hero-content">
                <div className="hero-copy">
                    <p className="hero-name">
                        {hero?.displayName ?? '이유호'}{' '}
                        <span className="hero-role">{hero?.role ?? 'Backend Developer'}</span>{' '}
                        <span className="hero-strength">Java · Spring</span>
                    </p>
                    <h1 id="hero-title">{(hero?.headline ?? '외부 연동이 실패해도\n데이터가 맞는 서버를 만듭니다.').split('\n').map((line, i) => <span key={i} className="hero-line">{line}</span>)}</h1>
                    {hero?.intro && <p className="lead hero-intro">{hero.intro}</p>}
                    <div className="actions">
                        <ActionLink href="/#projects" label={hero?.primaryCTA.label ?? 'View Projects'} variant="primary"/>
                        <ActionLink href="/#contact" label={hero?.secondaryCTA.label ?? 'Contact'}/>
                        {hero?.resumeLink && <ActionLink {...hero.resumeLink}/>}
                    </div>
                </div>
                {!!proofs.length && <div className="hero-evidence">
                    <p className="hero-evidence-label" id="hero-evidence-title">주요 작업</p>
                    <ul className="hero-proof-list" role="list" aria-labelledby="hero-evidence-title">
                        {proofs.map(proof => <li key={proof.key}>
                            <a className="hero-proof" href={proof.href} aria-describedby={`proof-${proof.key}`}>
                                <span className="proof-name">{proof.name}</span>{' '}
                                <span className="proof-meta" id={`proof-${proof.key}`} aria-hidden="true">{proof.meta}</span>
                                <span className="sr-only"> — {proof.target}</span>
                                <span className="proof-arrow" aria-hidden="true">↗</span>
                            </a>
                        </li>)}
                    </ul>
                </div>}
            </div>
        </Container>
    </section>;
}
const projectGroups = [{ category: 'work', title: '실무 프로젝트' }, { category: 'personal', title: '개인·팀 프로젝트' }] as const;
export function Projects({ projects }: { projects: PublicProjectCard[] }) {
    return <Section id="projects" title="Projects">{projects.length ? projectGroups.map(group => {
        const items = projects.filter(p => p.category === group.category);
        if (!items.length) return null;
        const titleId = `projects-${group.category}-title`;
        return <div key={group.category} className="project-group" role="group" aria-labelledby={titleId}>
            <h3 id={titleId} className="eyebrow project-group-title">{group.title}</h3>
            <div className="project-grid">{items.map(project => <ProjectCard key={project.id} project={project}/>)}</div>
        </div>;
    }) : <EmptyState sectionName="Projects" missingFields={['공개 프로젝트', '역할', '기술', '검증 결과']}/>}</Section>;
}
export function OpenSource({ contributions }: { contributions: PublicContribution[] }) {
    return <Section id={OPEN_SOURCE_ID} title="Open Source">{contributions.length ? <div className="oss-list">{contributions.map(c => <ContributionCard key={c.id} contribution={c}/>)}</div> : <EmptyState sectionName="Open Source" missingFields={['기여 저장소', '병합된 PR', '공개 승인']}/>}</Section>;
}
function dateLabel(date: Period['start']) { return `${date.year}${date.month ? `.${String(date.month).padStart(2, '0')}` : ''}`; }
export function periodLabel(period: Period) { return `${dateLabel(period.start)} — ${period.current ? '재직 중' : dateLabel(period.end)}`; }

const experienceTopics = new Map([
    ['백엔드 API 및 인증', '인증'],
    ['데이터 처리', '배치·데이터'],
    ['데이터베이스 관리', '배치·데이터'],
    ['배포 자동화', '배포·관측'],
    ['모니터링 및 장애 대응', '배포·관측'],
]);

export function Experience({ experiences, projects }: { experiences: PublicExperience[]; projects: PublicProject[] }) {
    return <Section id="experience" title="Experience">{experiences.length ? <ol className="experience-list">{experiences.map(e => {
        const [lead, ...items] = e.responsibilities;
        const grouped = new Map<string, string[]>();
        const other: string[] = [];
        for (const item of items) {
            const separator = item.indexOf(': ');
            const topic = separator < 0 ? undefined : experienceTopics.get(item.slice(0, separator));
            if (topic) {
                const description = item.slice(separator + 2);
                grouped.set(topic, [...(grouped.get(topic) ?? []), description]);
            } else {
                other.push(item);
            }
        }

        return <li key={e.id} className="experience-row">
            <p className="meta experience-period">{periodLabel(e.period)}{e.employmentType && <> · {e.employmentType}</>}</p>
            <article className="experience-body">
                <h3>{e.organizationLabel}</h3>
                <p className="experience-position">{e.position}</p>
                {grouped.size > 0 && <dl className="experience-topics">
                    {[...grouped].map(([topic, descriptions]) => <div key={topic}>
                        <dt>{topic}</dt>
                        <dd>{descriptions.map((text, i) => <p key={i}>{text}</p>)}</dd>
                    </div>)}
                </dl>}
                {lead && <p className="experience-context">{grouped.size > 0 ? firstSentence(lead) : lead}</p>}
                {!!other.length && <ul className="dash-list">{other.map((text, i) => <li key={i}>{text}</li>)}</ul>}
                {!!e.projectIds?.length && <ul className="related-links">{e.projectIds.map(id => { const p = projects.find(p => p.id === id); return p ? <li key={id}><ActionLink href={`/projects/${p.slug}/`} label={p.publicTitle}/></li> : null; })}</ul>}
            </article>
        </li>;
    })}</ol> : <EmptyState sectionName="Experience" missingFields={['공개 경력', '기간', '담당 업무']}/>}</Section>;
}

export function About({ about, skills = [], projects = [] }: { about?: PublicProfile['about']; skills?: PublicSkill[]; projects?: PublicProject[] }) {
    const categories = [...new Set(skills.map(s => s.category ?? '기술 및 활용'))];
    const featured = (about?.featuredProjectIds ?? []).map(id => projects.find(p => p.id === id)).filter(p => p !== undefined);
    // With featured projects set, About links only to them; other projects stay in the Projects section.
    const linkable = (id: string) => !about?.featuredProjectIds || about.featuredProjectIds.includes(id);
    return <Section id="about" title="About">{about ? <div className="about-grid">
        <div className="about-text">
            <p className="about-title">{about.intro}</p>
            <p>{about.fullstackContext}</p>
            {!!about.workingPrinciples?.length && <ul className="principles">{about.workingPrinciples.map((text, i) => <li key={i}>{text}</li>)}</ul>}
            <div className="about-case">
                <p>{about.backendFocus}</p>
                {!!featured.length && <ul className="about-featured" aria-label="대표 프로젝트">{featured.map(p => <li key={p.id}>
                    <p className="meta">{p.category === 'work' ? '실무 프로젝트' : '개인 프로젝트'}</p>
                    <ActionLink href={`/projects/${p.slug}/`} label={p.publicTitle}/>
                    <p className="about-featured-summary">{p.outcomeSummary}</p>
                </li>)}</ul>}
            </div>
        </div>
        {!!skills.length && <div className="stack-block">
            <h3>Stack</h3>
            <dl className="stack-list">{categories.map(category => <div key={category}>
                <dt>{category}</dt>
                <dd>{skills.filter(s => (s.category ?? '기술 및 활용') === category).map(s => <div className="stack-skill" key={s.id}>
                    <p className="stack-name">{s.name}</p>
                    {s.usageContext !== category && <p className="stack-usage">{s.usageContext}</p>}
                    {s.evidenceRefs.map((ref, i) => {
                        if (ref.type !== 'project' || !linkable(ref.id)) return null;
                        const p = projects.find(p => p.id === ref.id);
                        return p ? <ActionLink key={i} href={`/projects/${p.slug}/`} label={`${p.publicTitle} 활용 사례`}/> : null;
                    })}
                </div>)}</dd>
            </div>)}</dl>
        </div>}
    </div> : <EmptyState sectionName="About" missingFields={['소개', '개발 경험']}/>}</Section>;
}

export function Contact({ contact }: { contact?: PublicProfile['contact'] }) {
    const channels = [...(contact?.channels ?? [])].sort((a, b) => Number(b.type === 'email') - Number(a.type === 'email'));
    return <Section id="contact" title="Contact">{contact?.channels.length ? <div className="contact-content">
        {contact.intro && <p className="lead contact-intro">{contact.intro}</p>}
        <ul className="contact-links" role="list">{channels.map(channel => <li key={channel.href}>
            {channel.type === 'email' ? <a className="action action-primary contact-email" href={channel.href}>
                <span>Email</span>
                <span className="contact-address">{channel.label}</span>
                <span className="contact-arrow" aria-hidden="true">↗</span>
            </a> : <ActionLink href={channel.href} label={channel.label}/>}
        </li>)}</ul>
    </div> : <EmptyState sectionName="Contact" missingFields={['공개 연락 수단', '외부 링크 승인']}/>}</Section>;
}
