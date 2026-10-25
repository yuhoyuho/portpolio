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
    return <section id="hero" aria-labelledby="hero-title" data-tone="inverse" className="section-frame tone-grid hero"><Container><div className="hero-content"><p className="meta">01 / {hero?.role ?? 'Backend Developer'}</p><h1 id="hero-title">{hero?.headline ?? <>Backend<br/>Developer</>}</h1>{hero ? <><p className="hero-name">{hero.displayName}</p><p className="lead prose">{hero.intro}</p><div className="actions"><ActionLink {...hero.primaryCTA} variant="primary"/><ActionLink {...hero.secondaryCTA} variant="secondary"/>{hero.resumeLink && <ActionLink {...hero.resumeLink}/>}</div></> : <><EmptyState sectionName="Hero" missingFields={['표기명', '핵심 메시지', '소개', 'CTA 승인']}/><div className="actions"><ActionLink href="/#projects" label="프로젝트 섹션으로" variant="primary"/><ActionLink href="/#contact" label="연락 섹션으로" variant="secondary"/></div></>}</div></Container></section>;
}
export function About({ about }: { about?: PublicProfile['about'] }) {
    return <Section id="about" index="02" title="About"><div className="editorial-body">{about ? <><p className="lead prose">{about.intro}</p><dl className="fact-list"><div><dt>개발 경험</dt><dd>{about.fullstackContext}</dd></div><div><dt>백엔드 관점</dt><dd>{about.backendFocus}</dd></div></dl>{!!about.workingPrinciples?.length && <ul className="principles">{about.workingPrinciples.map((text, i) => <li key={i}>{text}</li>)}</ul>}</> : <EmptyState sectionName="About" missingFields={['소개', '개발 경험', '백엔드 관점']}/>}</div></Section>;
}
function dateLabel(date: Period['start']) { return `${date.year}${date.month ? `.${String(date.month).padStart(2, '0')}` : ''}`; }
export function periodLabel(period: Period) { return `${dateLabel(period.start)} — ${period.current ? '재직 중' : dateLabel(period.end)}`; }
export function Experience({ experiences, projects }: { experiences: PublicExperience[]; projects: PublicProject[] }) {
    return <Section id="experience" index="03" title="Experience">{experiences.length ? <ol className="experience-list">{experiences.map(e => <li key={e.id} className="experience-row"><div className="meta"><p>{periodLabel(e.period)}</p>{e.employmentType && <p>{e.employmentType}</p>}</div><article className="flow"><h3>{e.organizationLabel}</h3><p className="lead">{e.position}</p><ul>{e.responsibilities.map((text, i) => <li key={i}>{text}</li>)}</ul>{!!e.projectIds?.length && <ul className="related-links">{e.projectIds.map(id => { const p = projects.find(p => p.id === id); return p ? <li key={id}><ActionLink href={`/projects/${p.slug}/`} label={p.publicTitle}/></li> : null; })}</ul>}</article></li>)}</ol> : <EmptyState sectionName="Experience" missingFields={['공개 경력', '기간', '담당 업무']}/>}</Section>;
}
export function Projects({ projects }: { projects: PublicProjectCard[] }) {
    return <Section id="projects" index="04" title="Projects">{projects.length ? <div className="project-grid">{projects.map(project => <ProjectCard key={project.id} project={project}/>)}</div> : <EmptyState sectionName="Projects" missingFields={['공개 프로젝트', '역할', '기술', '검증 결과']}/>}</Section>;
}
export function Skills({ skills, projects }: { skills: PublicSkill[]; projects: PublicProject[] }) {
    const categories = [...new Set(skills.map(s => s.category ?? '기술 및 활용'))];
    return <Section id="skills" index="05" title="Skills">{skills.length ? <div className="skills-grid">{categories.map(category => <div className="skill-group flow" key={category}><h3>{category}</h3><dl className="skill-list">{skills.filter(s => (s.category ?? '기술 및 활용') === category).map(s => <div className="flow" key={s.id}><dt>{s.name}</dt><dd className="flow"><p>{s.usageContext}</p>{s.experiencePeriod && <p className="meta">{periodLabel(s.experiencePeriod)}</p>}<ul>{s.evidenceRefs.map((ref, i) => { if (ref.type === 'statement') return <li key={i}>{ref.description}</li>; const p = projects.find(p => p.id === ref.id); return p ? <li key={i}><ActionLink href={`/projects/${p.slug}/`} label={p.publicTitle}/></li> : null; })}</ul></dd></div>)}</dl></div>)}</div> : <EmptyState sectionName="Skills" missingFields={['기술 분류', '실제 활용 맥락', '공개 근거']}/>}</Section>;
}
export function Contact({ contact }: { contact?: PublicProfile['contact'] }) {
    return <Section id="contact" index="06" title="Contact" inverse>{contact?.channels.length ? <ul className="contact-links">{contact.channels.map(channel => <li key={channel.href}><ActionLink href={channel.href} label={channel.label} variant="secondary"/></li>)}</ul> : <EmptyState sectionName="Contact" missingFields={['공개 연락 수단', '외부 링크 승인']}/>}</Section>;
}
