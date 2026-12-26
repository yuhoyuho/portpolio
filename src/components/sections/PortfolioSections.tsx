import type { ReactNode } from 'react';
import type { PublicProfile, PublicExperience, PublicSkill, PublicProject, PublicProjectCard, PublicContribution, Period } from '@/lib/content/types';
import { Container } from '@/components/layout/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { EmptyState } from '@/components/ui/EmptyState';
import { ActionLink } from '@/components/ui/ActionLink';
import { ProjectCard } from '@/components/projects/ProjectCard';
import { ContributionCard } from '@/components/open-source/ContributionCard';
import { injectedFaults } from '@/components/projects/features';
import { firstSentence, mergedChanges } from '@/lib/content/public-selectors';

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
    return <section id={id} tabIndex={-1} aria-labelledby={`${id}-title`} className="section-frame">
        <Container>
            <SectionHeading id={`${id}-title`} title={title}/>
            {children}
        </Container>
    </section>;
}
/** Decorative: one server feeding eight channels, the sixth one cut off. Hidden below 900px. */
function HeroScene() {
    const channels = [30, 125, 220, 315, 410, 505, 600, 695];
    return <svg className="hero-scene" viewBox="0 0 1440 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
        <defs>
            <radialGradient id="hero-glow"><stop offset="0" stopColor="#fff" stopOpacity=".34"/><stop offset=".45" stopColor="#fff" stopOpacity=".09"/><stop offset="1" stopColor="#fff" stopOpacity="0"/></radialGradient>
            <linearGradient id="hero-fade"><stop offset="0" stopColor="#0a0a0a"/><stop offset=".36" stopColor="#0a0a0a" stopOpacity=".85"/><stop offset=".6" stopColor="#0a0a0a" stopOpacity="0"/></linearGradient>
        </defs>
        <circle cx="772" cy="360" r="430" fill="url(#hero-glow)"/>
        <g transform="translate(212 0)" fill="none" stroke="#fff" strokeWidth="1.5">
            {channels.map((y, i) => <g key={y}>
                <path d={`M560 360C760 360 820 ${y} 1010 ${y}H1440`} strokeOpacity={i === 5 ? .16 : .42} strokeDasharray={i === 5 ? '3 9' : undefined}/>
                <circle cx="1010" cy={y} r="4" fill={i === 5 ? '#0a0a0a' : '#cfcfcf'} stroke="#8a8a8a" strokeWidth="1"/>
            </g>)}
            <rect x="500" y="300" width="120" height="120" rx="22" fill="#0a0a0a" strokeOpacity=".85"/>
            <path d="M528 340h64M528 360h64M528 380h64" strokeOpacity=".8"/>
        </g>
        <rect width="1440" height="720" fill="url(#hero-fade)"/>
    </svg>;
}

export function Hero({ hero, projects = [], contribution, githubUrl }: { hero?: PublicProfile['hero']; projects?: PublicProject[]; contribution?: PublicContribution; githubUrl?: string }) {
    // Every figure is read from its approved record; a missing record drops the figure instead of showing a stale one.
    const metric = (slug: string, unit: string) => projects.find(p => p.slug === slug)?.metrics?.find(m => m.unit.includes(unit));
    const overbooking = metric('staygate', '초과 확정');
    const latency = metric('triprush', '제휴사 2초 지연');
    const stats = [
        ...(overbooking ? [{ value: `${overbooking.value}건`, label: '장애 주입 중 초과 확정', scope: '(중앙 승인 모델)' }] : []),
        ...(latency ? [{ value: `${latency.value}ms`, label: '제휴사 2초 지연 때', scope: '숙소 상세 p95' }] : []),
        ...(contribution ? [{ value: `${mergedChanges(contribution).length}건`, label: '오픈소스에', scope: '병합된 PR' }] : []),
    ];
    return <section id="hero" aria-labelledby="hero-title" className="hero">
        <HeroScene/>
        <Container>
            <div className="hero-content">
                <div className="hero-copy">
                    <p className="hero-role">{hero?.role ?? 'Backend Developer'}</p>
                    <h1 id="hero-title">{(hero?.headline ?? '외부 연동이 실패해도\n데이터가 맞는 서버').split('\n').map((line, i) => <span key={i} className="hero-line">{line}</span>)}</h1>
                    {hero?.intro && <p className="hero-intro">{hero.intro}</p>}
                    <div className="actions">
                        <ActionLink href="/#projects" label={hero?.primaryCTA.label ?? 'View Projects'} variant="primary"/>
                        {githubUrl && <ActionLink href={githubUrl} label="GitHub" variant="secondary"/>}
                        {hero?.resumeLink && <ActionLink {...hero.resumeLink}/>}
                    </div>
                    {!!stats.length && <dl className="hero-stats">{stats.map(stat => <div key={stat.label}>
                        <dt>{stat.label}<br/>{stat.scope}</dt><dd>{stat.value}</dd>
                    </div>)}</dl>}
                </div>
                {overbooking && <div className="panel hero-panel">
                    <div className="panel-head"><span>StayGate에 주입한 장애</span><span className="panel-note">50 VU, 10분</span></div>
                    <dl className="faults">{injectedFaults.map(fault => <div key={fault.label}>
                        <dt>{fault.label}</dt>
                        <dd><span className="bar" aria-hidden="true"><span style={{ width: `${fault.percent / injectedFaults[0].percent * 100}%` }}/></span><span>{fault.percent}%</span></dd>
                    </div>)}</dl>
                    <p className="panel-foot"><span>초과 확정</span><span className="tag tag-solid">{overbooking.value}건</span></p>
                </div>}
            </div>
        </Container>
    </section>;
}

const stripNames = ['Java', 'Kotlin', 'Spring', 'MySQL', 'MongoDB', 'Redis', 'Docker', 'AWS EC2', 'Grafana'];
export function TechStrip() {
    return <div className="tech-strip"><Container><ul role="list" aria-label="사용 기술">{stripNames.map(name => <li key={name}>{name}</li>)}</ul></Container></div>;
}

const featureOrder = ['staygate', 'triprush', 'we-trade'];
export function Projects({ projects }: { projects: PublicProjectCard[] }) {
    const rank = (slug: string) => { const i = featureOrder.indexOf(slug); return i < 0 ? featureOrder.length : i; };
    const ordered = [...projects].sort((a, b) => rank(a.slug) - rank(b.slug));
    return <section id="projects" tabIndex={-1} aria-labelledby="projects-title" className="projects">
        <Container>
            <h2 id="projects-title" className="sr-only">Projects</h2>
            {ordered.length ? <div className="project-grid">{ordered.map(project => <ProjectCard key={project.id} project={project}/>)}</div>
                : <EmptyState sectionName="Projects" missingFields={['공개 프로젝트', '역할', '기술', '검증 결과']}/>}
        </Container>
    </section>;
}
export function OpenSource({ contributions }: { contributions: PublicContribution[] }) {
    return <Section id="open-source" title="Open Source">{contributions.length ? <div className="oss-list">{contributions.map(c => <ContributionCard key={c.id} contribution={c}/>)}</div> : <EmptyState sectionName="Open Source" missingFields={['기여 저장소', '병합된 PR', '공개 승인']}/>}</Section>;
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

        return <li key={e.id}>
            <article>
                <h3>{e.organizationLabel}, {e.position}</h3>
                <p className="experience-period">{periodLabel(e.period)}{e.employmentType && <> · {e.employmentType}</>}</p>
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
    return <section id="contact" tabIndex={-1} aria-labelledby="contact-title" className="section-frame contact">
        <Container>
            <SectionHeading id="contact-title" title="함께 이야기해 보고 싶다면"/>
            {contact?.channels.length ? <>
                {contact.intro && <p className="contact-intro">{contact.intro}</p>}
                <ul className="actions contact-links" role="list">{channels.map(channel => <li key={channel.href}>
                    <ActionLink href={channel.href} label={channel.label} variant={channel.type === 'email' ? 'primary' : 'secondary'}/>
                </li>)}</ul>
            </> : <EmptyState sectionName="Contact" missingFields={['공개 연락 수단', '외부 링크 승인']}/>}
        </Container>
    </section>;
}
