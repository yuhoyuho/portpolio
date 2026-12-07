import type { ReactNode } from 'react';
import type { PublicProfile, PublicExperience, PublicSkill, PublicProject, PublicProjectCard, PublicContribution, Period } from '@/lib/content/types';
import { Container } from '@/components/layout/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { EmptyState } from '@/components/ui/EmptyState';
import { ActionLink } from '@/components/ui/ActionLink';
import { ProjectCard } from '@/components/projects/ProjectCard';
import { ContributionCard } from '@/components/open-source/ContributionCard';
import { mergedLabel } from '@/lib/content/public-selectors';

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
    return <section id={id} aria-labelledby={`${id}-title`} className="section-frame"><Container><SectionHeading id={`${id}-title`} title={title}/>{children}</Container></section>;
}
/** Shared by the section id and the hero evidence link so the two can never drift apart. */
const OPEN_SOURCE_ID = 'open-source';

/** First screen: who, what, and where the evidence is. Left-aligned; the first project starts at the bottom edge. */
export function Hero({ hero, projects = [], contribution }: { hero?: PublicProfile['hero']; projects?: PublicProjectCard[]; contribution?: PublicContribution }) {
    const proofs = [
        ...projects.map(p => ({ key: p.id, href: `/#project-${p.slug}`, name: p.publicTitle, meta: p.tags?.slice(0, 2).join(' · ') || p.period, target: `${p.publicTitle} 프로젝트로 이동` })),
        ...(contribution ? [{ key: contribution.id, href: `/#${OPEN_SOURCE_ID}`, name: contribution.shortName, meta: `${contribution.role} · ${mergedLabel(contribution)}`, target: 'Open Source 섹션으로 이동' }] : []),
    ];
    return <section id="hero" aria-labelledby="hero-title" className="section-frame hero"><Container><div className="hero-content">
        <p className="hero-name">{hero?.displayName ?? '이유호'}<span className="hero-role"> · {hero?.role ?? 'Backend Developer'}</span></p>
        <p className="hero-strength">Java · Spring</p>
        <h1 id="hero-title">{hero?.headline ?? '기억을 잇고, 신뢰를 만드는 개발자.'}</h1>
        {hero?.intro && <p className="lead hero-intro">{hero.intro}</p>}
        <div className="actions"><ActionLink href="/#projects" label={hero?.primaryCTA.label ?? '프로젝트 보기'} variant="primary"/><ActionLink href="/#contact" label={hero?.secondaryCTA.label ?? '연락하기'} variant="secondary"/>{hero?.resumeLink && <ActionLink {...hero.resumeLink} variant="secondary"/>}</div>
        {!!proofs.length && <div className="hero-evidence">
            <p className="eyebrow" id="hero-evidence-title">Selected evidence</p>
            <ul className="hero-proof-list" aria-labelledby="hero-evidence-title">{proofs.map(proof => <li key={proof.key}><a className="hero-proof" href={proof.href}>
                <span className="proof-name">{proof.name}</span>{' '}<span className="proof-meta">{proof.meta}</span><span className="sr-only"> — {proof.target}</span><span className="proof-arrow" aria-hidden="true">→</span>
            </a></li>)}</ul>
        </div>}
    </div></Container></section>;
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
export function Experience({ experiences, projects }: { experiences: PublicExperience[]; projects: PublicProject[] }) {
    return <Section id="experience" title="Experience">{experiences.length ? <ol className="experience-list">{experiences.map(e => {
        const [lead, ...items] = e.responsibilities;
        return <li key={e.id} className="experience-row">
            <p className="meta experience-period">{periodLabel(e.period)}{e.employmentType && <> · {e.employmentType}</>}</p>
            <article className="experience-body">
                <h3>{e.organizationLabel}</h3>
                <p className="experience-position">{e.position}</p>
                {lead && <p>{lead}</p>}
                {!!items.length && <ul className="dash-list">{items.map((text, i) => <li key={i}>{text}</li>)}</ul>}
                {!!e.projectIds?.length && <ul className="related-links">{e.projectIds.map(id => { const p = projects.find(p => p.id === id); return p ? <li key={id}><ActionLink href={`/projects/${p.slug}/`} label={p.publicTitle}/></li> : null; })}</ul>}
            </article>
        </li>;
    })}</ol> : <EmptyState sectionName="Experience" missingFields={['공개 경력', '기간', '담당 업무']}/>}</Section>;
}
/** About + a compact stack table (the former Tech Stack section). Usage notes already appear in Experience, so only names show here. */
export function About({ about, skills = [], projects = [] }: { about?: PublicProfile['about']; skills?: PublicSkill[]; projects?: PublicProject[] }) {
    const categories = [...new Set(skills.map(s => s.category ?? '기술 및 활용'))];
    const featured = (about?.featuredProjectIds ?? []).map(id => projects.find(p => p.id === id)).filter(p => p !== undefined);
    // With featured projects set, About links only to them; other projects stay in the Projects section.
    const linkable = (id: string) => !about?.featuredProjectIds || about.featuredProjectIds.includes(id);
    return <Section id="about" title="About">{about ? <div className="about-grid">
        <div className="about-text">
            <p className="about-title">{about.intro}</p>
            <p>{about.fullstackContext}</p>
            <p>{about.backendFocus}</p>
            {!!featured.length && <ul className="about-featured" aria-label="대표 프로젝트">{featured.map(p => <li key={p.id}>
                <p className="meta">{p.category === 'work' ? '실무 프로젝트' : '개인 프로젝트'}</p>
                <ActionLink href={`/projects/${p.slug}/`} label={p.publicTitle}/>
                <p className="about-featured-summary">{p.outcomeSummary}</p>
            </li>)}</ul>}
            {!!about.workingPrinciples?.length && <ul className="principles">{about.workingPrinciples.map((text, i) => <li key={i}>{text}</li>)}</ul>}
        </div>
        {!!skills.length && <div className="stack-block">
            <h3>Stack</h3>
            <dl className="stack-list">{categories.map(category => <div key={category}>
                <dt>{category}</dt>
                <dd>{skills.filter(s => (s.category ?? '기술 및 활용') === category).map(s => <p key={s.id}>{s.name}{s.evidenceRefs.map((ref, i) => {
                    if (ref.type !== 'project' || !linkable(ref.id)) return null;
                    const p = projects.find(p => p.id === ref.id);
                    return p ? <span key={i} className="stack-ref"> · <ActionLink href={`/projects/${p.slug}/`} label={p.publicTitle}/></span> : null;
                })}</p>)}</dd>
            </div>)}</dl>
        </div>}
    </div> : <EmptyState sectionName="About" missingFields={['소개', '개발 경험']}/>}</Section>;
}
const channelLabel = { email: 'Email', github: 'GitHub', blog: 'Blog', other: 'Link' } as const;
export function Contact({ contact }: { contact?: PublicProfile['contact'] }) {
    return <Section id="contact" title="Contact">{contact?.channels.length ? <div className="contact-content">
        {contact.intro && <p className="lead contact-intro">{contact.intro}</p>}
        <ul className="contact-links">{[...contact.channels].sort((a, b) => Number(b.type === 'email') - Number(a.type === 'email')).map(channel => <li key={channel.href} className="contact-row">
            <span className="meta contact-type" aria-hidden="true">{channelLabel[channel.type]}</span><ActionLink href={channel.href} label={channel.label}/>
        </li>)}</ul>
    </div> : <EmptyState sectionName="Contact" missingFields={['공개 연락 수단', '외부 링크 승인']}/>}</Section>;
}
