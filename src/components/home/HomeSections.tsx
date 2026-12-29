import type { CSSProperties, ReactNode } from 'react';
import Link from 'next/link';
import type { PublicContribution, PublicExperience, PublicProfile, PublicProject } from '@/lib/content/types';
import { firstSentence, mergedChanges } from '@/lib/content/public-selectors';
import { periodLabel } from '@/lib/content/period';
import { Container } from '@/components/layout/Container';
import { ActionLink } from '@/components/ui/ActionLink';
import { Badges } from '@/components/ui/Badges';
import { Icon, type IconName } from '@/components/ui/Icon';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { HeroWave } from '@/components/hero/HeroWave';
import { ProjectVisual } from '@/components/projects/ProjectVisual';
import { catalog, openSource } from '@/components/projects/catalog';
import { inFeatureOrder, injectedFaults, latencySteps, projectFeatures } from '@/components/projects/features';

const vars = (values: Record<string, string | number>) => values as CSSProperties;

/** The words on the wave are the four themes of the projects below, and each one opens the project that shows it best. */
const heroLabels = [
    { label: 'Reservation', target: 'StayGate', href: '/projects/staygate/', icon: <Icon name="reserve"/> },
    { label: 'Synchronization', target: 'StayGate 아키텍처', href: '/projects/staygate/#implementation', icon: <Icon name="layers"/> },
    { label: 'Integration', target: 'WE-TRADE', href: '/projects/we-trade/', icon: <Icon name="link"/> },
    { label: 'Reliability', target: 'TripRush', href: '/projects/triprush/', icon: <Icon name="shield"/> },
];
const accent = '0건';

export function Hero({ hero, projects, contribution }: { hero?: PublicProfile['hero']; projects: PublicProject[]; contribution?: PublicContribution }) {
    // Every figure is read from its approved record; a missing record drops the figure instead of showing a stale one.
    const metric = (slug: string, unit: string) => projects.find(p => p.slug === slug)?.metrics?.find(m => m.unit.includes(unit));
    const overbooking = metric('staygate', '초과 확정');
    const latency = metric('triprush', '제휴사 2초 지연');
    const stats: { icon: IconName; value: number; unit: string; label: string; scope: string }[] = [
        ...(overbooking ? [{ icon: 'reserve' as const, value: overbooking.value, unit: '건', label: '장애 주입 중 초과 확정', scope: 'StayGate · 중앙 승인 모델' }] : []),
        ...(latency ? [{ icon: 'bolt' as const, value: latency.value, unit: 'ms', label: '제휴사 2초 지연 때 상세 p95', scope: `TripRush · ${latency.baseline.split(' · ')[0]}` }] : []),
        ...(contribution ? [{ icon: 'merge' as const, value: mergedChanges(contribution).length, unit: '건', label: '오픈소스에 병합된 PR', scope: contribution.repository.fullName }] : []),
        ...(projects.length ? [{ icon: 'cube' as const, value: projects.length, unit: '개', label: '주요 프로젝트', scope: `실무 ${projects.filter(p => p.category === 'work').length} · 개인 ${projects.filter(p => p.category === 'personal').length}` }] : []),
    ];
    return <section id="hero" aria-labelledby="hero-title" className="hero">
        <Container>
            <div className="hero-copy">
                <p className="hero-role">{hero?.role ?? 'Backend Developer'}</p>
                <h1 id="hero-title">{(hero?.headline ?? '').split('\n').map(line => {
                    const at = line.indexOf(accent);
                    return <span key={line} className="line">{at < 0 ? line : <>{line.slice(0, at)}<em>{accent}</em>{line.slice(at + accent.length)}</>} </span>;
                })}</h1>
                {hero?.intro && <p className="hero-intro">{hero.intro}</p>}
                {hero && <div className="actions">
                    <ActionLink {...hero.primaryCTA} variant="primary" magnetic/>
                    <ActionLink {...hero.secondaryCTA} variant="secondary" magnetic/>
                    {hero.resumeLink && <ActionLink {...hero.resumeLink}/>}
                </div>}
            </div>
            {!!stats.length && <dl className="hero-stats">{stats.map(stat => <div key={stat.label}>
                <Icon name={stat.icon}/>
                <dt><span className="stat-label">{stat.label}</span><span className="stat-scope">{stat.scope}</span></dt>
                <dd>{stat.value}<span className="unit">{stat.unit}</span></dd>
            </div>)}</dl>}
        </Container>
        {/* Behind the text on screen, after it for keyboards and screen readers. */}
        <div className="hero-stage"><HeroWave labels={heroLabels}/></div>
        <a className="hero-next" href="#results"><span className="sr-only">핵심 결과로 이동</span><Icon name="down"/></a>
    </section>;
}

function ResultPanel({ slug, name, title, note, children, result, linkLabel }: { slug: string; name: string; title: string; note: string; children: ReactNode; result: ReactNode; linkLabel: string }) {
    return <article className="result-panel" data-reveal="" data-draw="" style={vars({ '--tint': catalog[slug].tint })}>
        <header><h3>{title}</h3><p className="meta">{note}</p></header>
        {children}
        <footer>
            <p className="result-value">{result}</p>
            <ActionLink href={`/projects/${slug}/#verification`} label={linkLabel} context={name}/>
        </footer>
    </article>;
}

/** Two measured results drawn on true linear scales, then the company project, which was never timed and says so. */
export function Results({ projects }: { projects: PublicProject[] }) {
    const has = (slug: string) => projects.some(p => p.slug === slug);
    const wetrade = has('we-trade') ? projectFeatures['we-trade'] : undefined;
    const max = latencySteps[0].ms;
    return <section id="results" tabIndex={-1} aria-labelledby="results-title" className="section results">
        <Container>
            <SectionHeading id="results-title" title={'외부 연동이 실패해도\n데이터가 맞는 서버'} lead="장애를 일부러 넣고 결과를 측정했습니다. 목표에 못 미친 값도 그대로 적었습니다."/>
            <div className="result-grid">
                {has('staygate') && <ResultPanel slug="staygate" name="StayGate" title="StayGate에 주입한 장애" note="50 VU · 10분" linkLabel="실험 조건"
                    result={<><span>종료 후 초과 확정</span> <strong>{projectFeatures.staygate.figures[0].value}<span className="unit">건</span></strong></>}>
                    <dl className="hbars">{injectedFaults.map((fault, i) => <div key={fault.label}>
                        <dt>{fault.label}</dt>
                        {/* True 0–100% scale: a 20% failure rate fills a fifth of the bar. */}
                        <dd><span className="bar" aria-hidden="true"><span style={vars({ '--r': fault.percent / 100, '--i': i })}/></span><span className="hbar-value">{fault.percent}%</span></dd>
                    </div>)}</dl>
                </ResultPanel>}
                {has('triprush') && <ResultPanel slug="triprush" name="TripRush" title="제휴사가 2초 늦을 때 상세 p95" note="110 req/s · 모의 제휴사 · 낮을수록 빠름" linkLabel="측정 방법"
                    result={<><span>{latencySteps[0].text} →</span> <strong>{projectFeatures.triprush.figures[0].value}<span className="unit">ms</span></strong></>}>
                    <dl className="hbars">{latencySteps.map((step, i) => <div key={step.label} className={i === latencySteps.length - 1 ? 'is-final' : undefined}>
                        <dt>{step.label}</dt>
                        <dd><span className="bar" aria-hidden="true"><span style={vars({ '--r': step.ms / max, '--i': i })}/></span><span className="hbar-value">{step.text}</span></dd>
                    </div>)}</dl>
                </ResultPanel>}
            </div>
            {wetrade && <article className="result-strip" data-reveal="" style={vars({ '--tint': catalog['we-trade'].tint })}>
                <div>
                    <h3>{wetrade.title.join(' ')}</h3>
                    <p className="meta">{wetrade.lead} 병렬 전송의 처리 시간은 측정하지 않았습니다.</p>
                </div>
                <dl>{wetrade.figures.map(figure => <div key={figure.label}><dt>{figure.label}</dt><dd>{figure.value}<span className="unit">{figure.unit}</span></dd></div>)}</dl>
                <ActionLink href="/projects/we-trade/" label="WE-TRADE 보기"/>
            </article>}
        </Container>
    </section>;
}

function FeatureCard({ project: p, wide }: { project: PublicProject; wide: boolean }) {
    const feature = projectFeatures[p.slug];
    const entry = catalog[p.slug];
    return <article className={`feature-card${wide ? ' is-wide' : ''}`} data-reveal="" style={vars({ '--tint': entry?.tint ?? 'var(--violet-bright)' })}>
        <ProjectVisual slug={p.slug} className="feature-visual" wide={wide}/>
        <div className="feature-body">
            {entry && <Badges items={entry.badges} label={`${p.publicTitle} 분류`}/>}
            <h3><Link className="card-link" href={`/projects/${p.slug}/`}>{p.publicTitle}</Link></h3>
            <p className="feature-title">{feature ? feature.title.join(' ') : firstSentence(p.summary)}</p>
            <p className="feature-lead">{feature ? `${feature.lead} ${feature.rest}` : p.outcomeSummary}</p>
            <span className="card-more" aria-hidden="true">자세히 보기<Icon name="arrow"/></span>
        </div>
    </article>;
}

export function FeaturedProjects({ projects }: { projects: PublicProject[] }) {
    return <section id="projects" tabIndex={-1} aria-labelledby="projects-title" className="section section-line">
        <Container>
            <div className="section-head-row">
                <SectionHeading id="projects-title" title="주요 프로젝트"/>
                <ActionLink href="/projects/" label="프로젝트 전체 보기" variant="secondary" small/>
            </div>
            <div className="feature-grid">{inFeatureOrder(projects).map((project, i) => <FeatureCard key={project.id} project={project} wide={i === 0}/>)}</div>
        </Container>
    </section>;
}

/** Experience and open source side by side: a few rows each, the rest lives on its own page. */
export function Background({ experiences, projects, contribution }: { experiences: PublicExperience[]; projects: PublicProject[]; contribution?: PublicContribution }) {
    const work = projects.filter(p => p.category === 'work');
    return <div className="section section-line"><Container><div className="background-grid">
        <section id="experience" tabIndex={-1} aria-labelledby="experience-title">
            <SectionHeading id="experience-title" title="경험"/>
            <ul className="rows" role="list" data-reveal="">
                {work.map(p => <li key={p.id}><Link className="row-link" href={`/projects/${p.slug}/`}>
                    <span className="row-side">{p.overview.periodLabel}</span>
                    <span className="row-main"><strong>{p.publicTitle}</strong><span>{p.outcomeSummary}</span></span>
                    <Icon name="arrow"/>
                </Link></li>)}
                {experiences.map(e => <li key={e.id}><Link className="row-link" href="/experience/">
                    <span className="row-side">{periodLabel(e.period)}</span>
                    <span className="row-main"><strong>{e.organizationLabel}</strong><span>{firstSentence(e.responsibilities[0])}</span></span>
                    <Icon name="arrow"/>
                </Link></li>)}
            </ul>
            <ActionLink href="/experience/" label="경험 자세히 보기"/>
        </section>
        {contribution && <section id="open-source" tabIndex={-1} aria-labelledby="open-source-title">
            <SectionHeading id="open-source-title" title="오픈소스"/>
            <ul className="rows rows-tight" role="list" data-reveal="">{mergedChanges(contribution).map(change => <li key={change.number}><Link className="row-link" href={`${openSource.href}#pr-${change.number}`}>
                <span className="row-side"><Icon name="merge"/>#{change.number}</span>
                <span className="row-main"><strong>{change.title}</strong></span>
                <Icon name="arrow"/>
            </Link></li>)}</ul>
            <ActionLink href={openSource.href} label={`${contribution.repository.fullName} 기여 보기`}/>
        </section>}
    </div></Container></div>;
}

export function WorkingStyle({ about }: { about?: PublicProfile['about'] }) {
    if (!about?.workingPrinciples?.length) return null;
    return <section id="about" tabIndex={-1} aria-labelledby="about-title" className="section section-line">
        <Container>
            <div className="section-head-row">
                <SectionHeading id="about-title" title="일하는 방식"/>
                <ActionLink href="/about/" label="소개 보기" variant="secondary" small/>
            </div>
            <Principles items={about.workingPrinciples}/>
        </Container>
    </section>;
}
/** First sentence as the rule, the rest as the case behind it. */
export function Principles({ items }: { items: string[] }) {
    return <ol className="principles" role="list">{items.map(text => {
        const rule = firstSentence(text);
        return <li key={text} data-reveal=""><p className="principle-rule">{rule}</p>{rule.length < text.length && <p className="principle-case">{text.slice(rule.length).trimStart()}</p>}</li>;
    })}</ol>;
}

export function ContactBand({ contact }: { contact?: PublicProfile['contact'] }) {
    if (!contact) return null;
    return <section id="contact" tabIndex={-1} aria-labelledby="contact-title" className="contact-band">
        <Container>
            <SectionHeading id="contact-title" title="함께 이야기해 보고 싶다면"/>
            {contact.intro && <p className="lead" data-reveal="">{contact.intro}</p>}
            <div className="actions" data-reveal="">
                <ActionLink href="/contact/" label="연락하기" variant="primary" magnetic/>
                {contact.channels.filter(c => c.type === 'github').map(c => <ActionLink key={c.href} href={c.href} label={c.label} variant="secondary"/>)}
            </div>
        </Container>
    </section>;
}
