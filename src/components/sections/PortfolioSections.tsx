import type { ReactNode } from 'react';
import type { PublicProfile, PublicExperience, PublicSkill, PublicProject, PublicProjectCard, Period } from '@/lib/content/types';
import { Container } from '@/components/layout/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { EmptyState } from '@/components/ui/EmptyState';
import { ActionLink } from '@/components/ui/ActionLink';
import { ProjectCard } from '@/components/projects/ProjectCard';

function Section({ id, index, title, children, inverse = false }: { id: string; index: string; title: string; children: ReactNode; inverse?: boolean }) {
    return <section id={id} aria-labelledby={`${id}-title`} className={`section-frame${inverse ? ' tone-grid' : ''}`} {...(inverse ? { 'data-tone': 'inverse' } : {})}><Container><SectionHeading id={`${id}-title`} index={index} title={title}/>{children}</Container></section>;
}
export function Hero({ hero }: { hero?: PublicProfile['hero'] }) {
    return <section id="hero" aria-labelledby="hero-title" data-tone="inverse" className="section-frame tone-grid hero"><Container><div className="hero-topline"><p className="meta">YUHO LEE / PORTFOLIO</p><span className="meta">BACKEND · MOBILE · AI</span></div><div className="hero-layout"><div className="hero-content"><p className="hero-name">{hero?.displayName ?? '이유호'} <span>/ {hero?.role ?? 'Backend Developer'}</span></p><h1 id="hero-title">{hero?.headline ?? '기억을 잇고, 신뢰를 만드는 개발자.'}</h1><p className="lead prose">{hero?.intro}</p><div className="actions"><ActionLink href="/#projects" label={hero?.primaryCTA.label ?? '프로젝트 섹션으로'} variant="primary"/><ActionLink href="/#contact" label={hero?.secondaryCTA.label ?? '연락 섹션으로'} variant="secondary"/>{hero?.resumeLink && <ActionLink {...hero.resumeLink}/>}</div></div><aside className="hero-index" aria-label="대표 프로젝트 소개"><span className="meta">CURRENTLY BUILDING</span><p>Murmur<span aria-hidden="true">↗</span></p><span>대화의 다음을 설계합니다.</span><div className="hero-index-lines"><span>01 / Backend systems</span><span>02 / AI conversations</span><span>03 / Mobile experience</span></div><span className="meta">2026.09 — IN PROGRESS</span></aside></div><div className="hero-bottom"><span className="meta">작은 기능도, 끝까지 이어지는 흐름으로.</span><a href="#projects" className="nav-link">작업 살펴보기 ↓</a></div></Container></section>;
}
export function About({ about }: { about?: PublicProfile['about'] }) {
    return <Section id="about" index="03" title="About"><div className="editorial-body">{about ? <><p className="lead prose">{about.intro}</p><dl className="fact-list"><div><dt>개발 경험</dt><dd>{about.fullstackContext}</dd></div><div><dt>백엔드 관점</dt><dd>{about.backendFocus}</dd></div></dl>{!!about.workingPrinciples?.length && <ul className="principles">{about.workingPrinciples.map((text, i) => <li key={i}>{text}</li>)}</ul>}</> : <EmptyState sectionName="About" missingFields={['소개', '개발 경험', '백엔드 관점']}/>}</div></Section>;
}
function dateLabel(date: Period['start']) { return `${date.year}${date.month ? `.${String(date.month).padStart(2, '0')}` : ''}`; }
export function periodLabel(period: Period) { return `${dateLabel(period.start)} — ${period.current ? '재직 중' : dateLabel(period.end)}`; }
export function Experience({ experiences, projects }: { experiences: PublicExperience[]; projects: PublicProject[] }) {
    return <Section id="experience" index="04" title="Experience">{experiences.length ? <ol className="experience-list">{experiences.map(e => <li key={e.id} className="experience-row"><div className="meta"><p>{periodLabel(e.period)}</p>{e.employmentType && <p>{e.employmentType}</p>}</div><article className="flow"><h3>{e.organizationLabel}</h3><p className="lead">{e.position}</p><ul>{e.responsibilities.map((text, i) => <li key={i}>{text}</li>)}</ul>{!!e.projectIds?.length && <ul className="related-links">{e.projectIds.map(id => { const p = projects.find(p => p.id === id); return p ? <li key={id}><ActionLink href={`/projects/${p.slug}/`} label={p.publicTitle}/></li> : null; })}</ul>}</article></li>)}</ol> : <EmptyState sectionName="Experience" missingFields={['공개 경력', '기간', '담당 업무']}/>}</Section>;
}
export function Projects({ projects }: { projects: PublicProjectCard[] }) {
    return <Section id="projects" index="02" title="Projects"><p className="section-intro">만드는 과정까지 설명할 수 있는 작업.</p>{projects.length ? <div className={`project-grid${projects.length === 1 ? ' project-grid-single' : ''}`}>{projects.map(project => <ProjectCard key={project.id} project={project}/>)}</div> : <EmptyState sectionName="Projects" missingFields={['공개 프로젝트', '역할', '기술', '검증 결과']}/>}</Section>;
}
export function Skills({ skills, projects }: { skills: PublicSkill[]; projects: PublicProject[] }) {
    const categories = [...new Set(skills.map(s => s.category ?? '기술 및 활용'))];
    return <Section id="skills" index="05" title="Skills">{skills.length ? <div className="skills-grid">{categories.map(category => <div className="skill-group flow" key={category}><h3>{category}</h3><dl className="skill-list">{skills.filter(s => (s.category ?? '기술 및 활용') === category).map(s => <div className="flow" key={s.id}><dt>{s.name}</dt><dd className="flow"><p>{s.usageContext}</p>{s.experiencePeriod && <p className="meta">{periodLabel(s.experiencePeriod)}</p>}<ul>{s.evidenceRefs.map((ref, i) => { if (ref.type === 'statement') return <li key={i}>{ref.description}</li>; const p = projects.find(p => p.id === ref.id); return p ? <li key={i}><ActionLink href={`/projects/${p.slug}/`} label={p.publicTitle}/></li> : null; })}</ul></dd></div>)}</dl></div>)}</div> : <EmptyState sectionName="Skills" missingFields={['기술 분류', '실제 활용 맥락', '공개 근거']}/>}</Section>;
}
export function Contact({ contact }: { contact?: PublicProfile['contact'] }) {
    return <Section id="contact" index="06" title="Contact" inverse>{contact?.channels.length ? <div className="flow contact-content"><p className="contact-title">다음 문제를<br/>함께 풀어볼까요?</p>{contact.intro && <p className="lead prose">{contact.intro}</p>}<ul className="contact-links">{[...contact.channels].sort((a, b) => Number(b.type === 'email') - Number(a.type === 'email')).map(channel => <li key={channel.href}><ActionLink href={channel.href} label={channel.label} variant="secondary"/></li>)}</ul></div> : <EmptyState sectionName="Contact" missingFields={['공개 연락 수단', '외부 링크 승인']}/>}</Section>;
}
