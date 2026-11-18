import type { ReactNode } from 'react';
import type { PublicProfile, PublicExperience, PublicSkill, PublicProject, PublicProjectCard, PublicContribution, Period } from '@/lib/content/types';
import { Container } from '@/components/layout/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { EmptyState } from '@/components/ui/EmptyState';
import { ActionLink } from '@/components/ui/ActionLink';
import { ProjectCard } from '@/components/projects/ProjectCard';
import { ContributionCard } from '@/components/open-source/ContributionCard';
import { mergedLabel } from '@/lib/content/public-selectors';

type Tone = 'paper' | 'cream' | 'inverse';
function Section({ id, title, children, tone = 'paper' }: { id: string; title: string; children: ReactNode; tone?: Tone }) {
    return <section id={id} aria-labelledby={`${id}-title`} className={`section-frame tone-${tone}`} {...(tone === 'inverse' ? { 'data-tone': 'inverse' } : {})}><div className="ink-layer" aria-hidden="true"><span className="ink"/></div><Container><SectionHeading id={`${id}-title`} index={`~/${id}`} title={title}/>{children}</Container></section>;
}
export function Hero({ hero, contribution }: { hero?: PublicProfile['hero']; contribution?: PublicContribution }) {
    return <section id="hero" aria-labelledby="hero-title" data-tone="inverse" className="section-frame tone-inverse hero"><Container><div className="hero-content">
        <div className="hero-badges">
            <p className="meta hero-status"><span className="pulse-dot" aria-hidden="true"/>Currently building · Murmur</p>
            {contribution && <a className="meta hero-status hero-badge" href={`/#${OPEN_SOURCE_ID}`}>{contribution.shortName} Contributor · {mergedLabel(contribution)}<span className="sr-only"> — Open Source 섹션으로 이동</span><span className="hero-badge-arrow" aria-hidden="true">↗</span></a>}
        </div>
        <p className="hero-greeting">안녕하세요, <strong data-roll="">{hero?.displayName ?? '이유호'}</strong>입니다.</p>
        <h1 id="hero-title">{hero?.headline ?? '기억을 잇고, 신뢰를 만드는 개발자.'}</h1>
        <p className="meta hero-handle">@{hero?.role ?? 'Backend Developer'} <span aria-hidden="true">·</span> Java · Spring · Mobile · AI</p>
        <p className="lead hero-intro">{hero?.intro}</p>
        <div className="actions"><ActionLink href="/#projects" label={hero?.primaryCTA.label ?? '프로젝트 섹션으로'} variant="primary"/><ActionLink href="/#contact" label={hero?.secondaryCTA.label ?? '연락 섹션으로'} variant="secondary"/>{hero?.resumeLink && <ActionLink {...hero.resumeLink} variant="secondary"/>}</div>
    </div><a href="#projects" className="hero-scroll" aria-label="프로젝트로 스크롤"><span aria-hidden="true">↓</span></a></Container></section>;
}
export function About({ about }: { about?: PublicProfile['about'] }) {
    return <Section id="about" title="About Me" tone="cream">{about ? <div className="about-grid">
        <div className="about-intro" data-motion="rise"><div className="about-id"><span className="monogram" aria-hidden="true">YH</span><div><p className="eyebrow">whoami</p><p className="about-title">{about.intro}</p></div></div>
            {!!about.workingPrinciples?.length && <div className="paper-card principles-card"><p className="eyebrow eyebrow-muted">$ cat principles.md</p><ul className="principles">{about.workingPrinciples.map((text, i) => <li key={i}>{text}</li>)}</ul></div>}</div>
        <dl className="fact-cards" data-motion="stagger"><div className="paper-card"><dt className="eyebrow eyebrow-muted">개발 경험</dt><dd>{about.fullstackContext}</dd></div><div className="paper-card"><dt className="eyebrow eyebrow-muted">백엔드 관점</dt><dd>{about.backendFocus}</dd></div></dl>
    </div> : <EmptyState sectionName="About" missingFields={['소개', '개발 경험', '백엔드 관점']}/>}</Section>;
}
function dateLabel(date: Period['start']) { return `${date.year}${date.month ? `.${String(date.month).padStart(2, '0')}` : ''}`; }
export function periodLabel(period: Period) { return `${dateLabel(period.start)} — ${period.current ? '재직 중' : dateLabel(period.end)}`; }
export function Experience({ experiences, projects }: { experiences: PublicExperience[]; projects: PublicProject[] }) {
    return <Section id="experience" title="Experience">{experiences.length ? <ol className="experience-list">{experiences.map(e => <li key={e.id} className="experience-row paper-card" data-motion="rise"><article><div className="experience-head"><h3>{e.organizationLabel}</h3><p className="meta experience-period">{periodLabel(e.period)}{e.employmentType && <> · {e.employmentType}</>}</p></div><p className="lead">{e.position}</p><div className="experience-body"><p className="eyebrow eyebrow-muted">$ ls responsibilities</p><ul className="chevron-list">{e.responsibilities.map((text, i) => <li key={i}>{text}</li>)}</ul></div>{!!e.projectIds?.length && <ul className="related-links">{e.projectIds.map(id => { const p = projects.find(p => p.id === id); return p ? <li key={id}><ActionLink href={`/projects/${p.slug}/`} label={p.publicTitle}/></li> : null; })}</ul>}</article></li>)}</ol> : <EmptyState sectionName="Experience" missingFields={['공개 경력', '기간', '담당 업무']}/>}</Section>;
}
export function Projects({ projects }: { projects: PublicProjectCard[] }) {
    return <Section id="projects" title="Projects"><div className="section-subhead" data-motion="rise"><div><p className="eyebrow">selected work / 01—{String(projects.length).padStart(2, '0')}</p><p className="subhead-title">대표 프로젝트</p></div><p className="section-intro">만드는 과정까지 설명할 수 있는 작업.</p></div>{projects.length ? <div className={`project-grid${projects.length === 1 ? ' project-grid-single' : ''}`}>{projects.map((project, i) => <ProjectCard key={project.id} project={project} index={i + 1}/>)}</div> : <EmptyState sectionName="Projects" missingFields={['공개 프로젝트', '역할', '기술', '검증 결과']}/>}</Section>;
}
/** Shared by the section id and the hero badge anchor so the two can never drift apart. */
const OPEN_SOURCE_ID = 'open-source';
export function OpenSource({ contributions }: { contributions: PublicContribution[] }) {
    return <Section id={OPEN_SOURCE_ID} title="Open Source">{contributions.length ? <div className="oss-list">{contributions.map(c => <ContributionCard key={c.id} contribution={c}/>)}</div> : <EmptyState sectionName="Open Source" missingFields={['기여 저장소', '병합된 PR', '공개 승인']}/>}</Section>;
}
export function Skills({ skills, projects }: { skills: PublicSkill[]; projects: PublicProject[] }) {
    const categories = [...new Set(skills.map(s => s.category ?? '기술 및 활용'))];
    return <Section id="skills" title="Tech Stack" tone="cream">{skills.length ? <div className="skills-grid" data-motion="stagger">{categories.map(category => <div className="skill-group paper-card" key={category}><h3>{category}</h3><dl className="skill-list">{skills.filter(s => (s.category ?? '기술 및 활용') === category).map(s => <div key={s.id}><dt>{s.name}</dt><dd className="flow"><p>{s.usageContext}</p>{s.experiencePeriod && <p className="meta">{periodLabel(s.experiencePeriod)}</p>}<ul className="chevron-list">{s.evidenceRefs.map((ref, i) => { if (ref.type === 'statement') return <li key={i}>{ref.description}</li>; const p = projects.find(p => p.id === ref.id); return p ? <li key={i}><ActionLink href={`/projects/${p.slug}/`} label={p.publicTitle}/></li> : null; })}</ul></dd></div>)}</dl></div>)}</div> : <EmptyState sectionName="Skills" missingFields={['기술 분류', '실제 활용 맥락', '공개 근거']}/>}</Section>;
}
export function Contact({ contact }: { contact?: PublicProfile['contact'] }) {
    const target = (href: string) => href.replace(/^mailto:/, '').replace(/^https?:\/\//, '');
    return <Section id="contact" title="Contact" tone="inverse">{contact?.channels.length ? <div className="contact-content" data-motion="stagger"><p className="contact-title">다음 문제를<br/>함께 풀어볼까요?</p>{contact.intro && <p className="lead prose">{contact.intro}</p>}<ul className="contact-links">{[...contact.channels].sort((a, b) => Number(b.type === 'email') - Number(a.type === 'email')).map(channel => <li key={channel.href} className="contact-card"><span className="eyebrow eyebrow-muted" aria-hidden="true">~/{channel.type}</span><ActionLink href={channel.href} label={channel.label}/><span className="contact-cmd" aria-hidden="true">$ open {target(channel.href)}</span></li>)}</ul></div> : <EmptyState sectionName="Contact" missingFields={['공개 연락 수단', '외부 링크 승인']}/>}</Section>;
}
