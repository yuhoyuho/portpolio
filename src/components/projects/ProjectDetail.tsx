import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { Container } from '@/components/layout/Container';
import { ActionLink } from '@/components/ui/ActionLink';
import { Badges } from '@/components/ui/Badges';
import { Icon, type IconName } from '@/components/ui/Icon';
import { firstSentence } from '@/lib/content/public-selectors';
import type { PublicProject } from '@/lib/content/types';
import { architectures, type ArchitectureLink, type ArchitectureRow } from './architecture';
import { catalog } from './catalog';
import { FaultConsole } from './FaultConsole';
import { projectFeatures } from './features';
import { LanePanel } from './LanePanel';
import { LatencyPanel } from './LatencyPanel';
import { ProjectFlow } from './ProjectFlow';
import { ProjectProgress } from './ProjectProgress';
import { ProjectVisual } from './ProjectVisual';
import { CacheChart, PropagationChart } from './ResultCharts';
import { SectionTabs } from './SectionTabs';

/** Drawings sit where they are explained: behaviour beside the architecture, measurements beside the results. */
const behaviourPanels: Record<string, () => ReactNode> = { staygate: FaultConsole, 'we-trade': LanePanel };
const resultPanels: Record<string, (() => ReactNode)[]> = { staygate: [PropagationChart], triprush: [LatencyPanel, CacheChart] };

const roleNames = { frontend: 'Frontend', backend: 'Backend', database: 'Database', integration: 'Integration' };
const roleStatus = { direct: '직접 담당', shared: '공동 담당', none: '미담당' };

function Block({ id, title, lead, children }: { id: string; title: string; lead?: string; children: ReactNode }) {
    return <section id={id} tabIndex={-1} aria-labelledby={`${id}-title`} className="case-block">
        <Container>
            <div className="case-grid">
                <div className="case-title"><h2 id={`${id}-title`}>{title}</h2>{lead && <p className="meta">{lead}</p>}</div>
                <div className="case-content">{children}</div>
            </div>
        </Container>
    </section>;
}

/** "영역 — 설명" items become a scannable list; anything else is numbered. */
function Items({ values }: { values: string[] }) {
    const items = values.map(text => text.match(/^([^—]{2,20}) — ([\s\S]+)$/));
    if (items.every(item => item)) return <dl className="fact-list impl-list">{items.map(item => <div key={item![1]}><dt>{item![1]}</dt><dd>{item![2]}</dd></div>)}</dl>;
    return <ol className="numbered" role="list">{values.map(text => <li key={text}>{text}</li>)}</ol>;
}

function Architecture({ slug }: { slug: string }) {
    const architecture = architectures[slug];
    if (!architecture) return null;
    const names = (row?: ArchitectureRow) => row && 'nodes' in row ? row.nodes.map(node => node.title).join(', ') : '';
    // The arrows, in words: which box talks to which.
    const direction = (link: ArchitectureLink, above: string, below: string) => link.direction === 'both' ? `${above}와 ${below} 양방향 연결` : link.direction === 'down' ? `${above}에서 ${below} 방향: ` : `${below}에서 ${above} 방향: `;
    return <figure className="architecture" aria-label="시스템 구성" data-reveal="" data-draw="">
        <figcaption>시스템 구성 · {architecture.status}</figcaption>
        {architecture.rows.map((row, i) => 'links' in row
            ? <p key={i} className="arch-links">{row.links.map(link => <span key={link.direction} className={`arch-${link.direction}`}><Icon name={link.direction === 'both' ? 'both' : 'arrow'}/><span className="sr-only">{direction(link, names(architecture.rows[i - 1]), names(architecture.rows[i + 1]))}</span>{link.label}</span>)}</p>
            : <div key={i} className="arch-row">{row.nodes.map(node => <div key={node.title} className="arch-node"><h3>{node.title}</h3><p>{node.body}</p></div>)}</div>)}
    </figure>;
}

/** Judgement and reason are always open. What was rejected and what it costs folds under them, so six decisions stay scannable. */
function Decision({ decision: d, index }: { decision: PublicProject['constraintsAndDecisions'][number]; index: number }) {
    const more = [d.alternatives?.length && '검토한 대안', d.tradeoff && '감수한 비용', d.revisit && '재검토 조건'].filter(Boolean).join(' · ');
    return <article className="decision" id={`decision-${index}`} tabIndex={-1}>
        <header><span className="decision-index" aria-hidden="true">{index}</span><h3>{d.constraint}</h3><p className="meta">결정 주체 · {d.owner}</p></header>
        <dl className="decision-main">
            <div><dt>판단</dt><dd>{d.decision}</dd></div>
            <div><dt>선택 이유</dt><dd>{d.reason}</dd></div>
        </dl>
        {more && <details className="decision-more">
            <summary><span>{more}</span><Icon name="down"/></summary>
            <dl className="fact-list">
                {!!d.alternatives?.length && <div><dt>검토한 대안</dt><dd><ul className="alternatives" role="list">{d.alternatives.map(text => {
                    const [, option, why] = text.match(/^([^—]{2,40}) — ([\s\S]+)$/) ?? [];
                    return <li key={text}>{option ? <><strong>{option}</strong>{why}</> : text}</li>;
                })}</ul></dd></div>}
                {d.tradeoff && <div><dt>감수한 비용</dt><dd>{d.tradeoff}</dd></div>}
                {d.revisit && <div><dt>재검토 조건</dt><dd>{d.revisit}</dd></div>}
            </dl>
        </details>}
    </article>;
}

type Metric = NonNullable<PublicProject['metrics']>[number];
const metricName = (m: Metric) => { const [unit, ...label] = m.unit.split(' · '); return { unit, label: label.join(' · '), missed: m.baseline.includes('미달') }; };

/** The figure leads. An environment shared with the measurement above is named once instead of repeated. */
function Metrics({ metrics }: { metrics: Metric[] }) {
    return <div className="metrics">{metrics.map((m, i) => {
        const { unit, label, missed } = metricName(m);
        return <article className="metric" key={m.unit} data-reveal="">
            <header>
                <p className="metric-value">{m.value}<span className="unit">{unit}</span></p>
                <h3 className="metric-label">{label}</h3>
                {missed && <span className="badge badge-warn">목표 미달</span>}
                <p className="meta">{m.measuredAt} 측정 · {m.sourceLabel}</p>
            </header>
            <dl className="fact-list">
                <div><dt>비교 기준</dt><dd>{m.baseline}</dd></div>
                <div><dt>방법</dt><dd>{m.method}</dd></div>
                <div><dt>환경</dt><dd>{m.environment === metrics[i - 1]?.environment ? '위 측정과 같은 환경' : m.environment}</dd></div>
            </dl>
        </article>;
    })}</div>;
}

/** Side card of the overview. Projects without measurements show their two confirmed counts instead. */
function KeyResults({ project: p }: { project: PublicProject }) {
    const icons: IconName[] = ['check', 'shield', 'recover', 'layers', 'pulse'];
    const rows = p.metrics?.map(m => ({ ...metricName(m), value: String(m.value) }))
        ?? projectFeatures[p.slug]?.figures.map(({ value, unit, label }) => ({ value, unit, label, missed: false })) ?? [];
    if (!rows.length) return null;
    return <aside className="key-results" aria-labelledby="key-results-title">
        <h3 id="key-results-title">주요 성과</h3>
        <dl>{rows.map((row, i) => <div key={row.label}>
            <Icon name={row.missed ? 'pulse' : icons[i % 4]}/>
            <dt>{row.label}{row.missed && <span className="key-missed">목표 미달</span>}</dt>
            <dd>{row.value}<span className="unit">{row.unit}</span></dd>
        </div>)}</dl>
        <p className="meta">{p.verification.status === 'performed' ? '조건과 한계는 검증과 성과에 적었습니다.' : p.verification.statement}</p>
    </aside>;
}

export function ProjectDetail({ project: p, next }: { project: PublicProject; next?: PublicProject }) {
    const summary = firstSentence(p.summary);
    const context = p.summary.slice(summary.length).trimStart();
    const entry = catalog[p.slug];
    const feature = projectFeatures[p.slug];
    const Behaviour = behaviourPanels[p.slug];
    const tabs = [
        ['overview', '개요'], ['problem', '문제'], ['implementation', '아키텍처'], ['decisions', '기술 선택'],
        ...(p.troubleshooting?.length ? [['troubleshooting', '문제 해결'] as const] : []),
        ['verification', '성과'], ['retrospective', '회고'], ['stack', '스택'],
    ] as const;

    return <article className="case" style={{ '--tint': entry?.tint ?? 'var(--violet-bright)' } as CSSProperties}>
        <header className="case-hero">
            <ProjectVisual slug={p.slug} className="case-visual" wide priority/>
            <Container>
                <nav aria-label="현재 위치"><ol className="breadcrumbs" role="list">
                    <li><Link href="/projects/">Projects</Link></li>
                    <li aria-current="page"><Icon name="chevron"/>{p.publicTitle}</li>
                </ol></nav>
                <div className="case-intro">
                    <Badges items={entry?.badges ?? p.tags ?? []} label="분류"/>
                    <h1>{p.publicTitle}</h1>
                    {feature && <p className="case-headline">{feature.title.join(' ')}</p>}
                    <p className="case-summary">{summary}</p>
                    <dl className="case-facts">
                        <div><dt>구분</dt><dd>{p.category === 'work' ? '실무 프로젝트' : '개인 프로젝트'}{p.overview.teamSize && ` · ${p.overview.teamSize}`}</dd></div>
                        <div><dt>기간</dt><dd>{p.overview.periodLabel}</dd></div>
                    </dl>
                    {!!p.links?.length && <ul className="actions" role="list">{p.links.map(link => <li key={link.href}><ActionLink {...link} variant="secondary" small newTab/></li>)}</ul>}
                </div>
            </Container>
        </header>
        <SectionTabs items={tabs}/>

        <Block id="overview" title="개요">
            <div className="overview-grid">
                <div className="flow">
                    <p className="lead">{p.overview.purpose}</p>
                    {context && <p>{context}</p>}
                    <p>{p.roleSummary}</p>
                    <dl className="fact-list"><div><dt>대상</dt><dd>{p.overview.audience}</dd></div></dl>
                </div>
                <KeyResults project={p}/>
            </div>
            <div id="roles" className="case-sub">
                <h3>담당 범위</h3>
                <dl className="roles">{(Object.keys(roleNames) as (keyof typeof roleNames)[]).map(key => <div key={key} data-status={p.roles[key].status}>
                    <dt>{roleNames[key]}<span className="badge badge-plain">{roleStatus[p.roles[key].status]}</span></dt>
                    <dd>{p.roles[key].description}</dd>
                </div>)}</dl>
            </div>
            <ProjectProgress slug={p.slug}/>
        </Block>

        <Block id="problem" title="문제 정의">
            <ol className="problems" role="list">{p.problem.map(text => { const lead = firstSentence(text); return <li key={text} data-reveal="">
                <p className="problem-lead">{lead}</p>{lead.length < text.length && <p>{text.slice(lead.length).trimStart()}</p>}
            </li>; })}</ol>
            <div className="case-sub">
                <h3>기술적 제약 조건</h3>
                <ol className="constraints" role="list">{p.constraintsAndDecisions.map((d, i) => <li key={d.constraint}><a href={`#decision-${i + 1}`}><span aria-hidden="true">{i + 1}</span>{d.constraint}<Icon name="down"/></a></li>)}</ol>
            </div>
        </Block>

        <Block id="implementation" title="아키텍처" lead={p.implementationStatus === 'planned' ? '상세 설계 단계입니다.' : undefined}>
            <Architecture slug={p.slug}/>
            <ProjectFlow slug={p.slug}/>
            {Behaviour && <Behaviour/>}
            <div className="case-sub"><h3>핵심 구현</h3><Items values={p.implementation}/></div>
            {p.media?.map(media => <figure key={media.src}><Image src={media.src} alt={media.alt} width={media.width} height={media.height} loading="lazy"/>{media.caption && <figcaption>{media.caption}</figcaption>}</figure>)}
        </Block>

        <Block id="decisions" title="기술 선택과 이유" lead={`제약 조건 ${p.constraintsAndDecisions.length}가지에 대한 판단`}>
            {p.constraintsAndDecisions.map((d, i) => <Decision key={d.constraint} decision={d} index={i + 1}/>)}
        </Block>

        {!!p.troubleshooting?.length && <Block id="troubleshooting" title="문제 해결" lead={`${p.troubleshooting.length}건 · 증상에서 결과까지`}>
            <ol className="troubles" role="list">{p.troubleshooting.map(t => <li key={t.title} className="trouble" data-reveal="">
                <h3>{t.title}</h3>
                <dl>
                    <div><dt>증상</dt><dd>{t.symptom}</dd></div>
                    <div><dt>원인</dt><dd>{t.cause}</dd></div>
                    <div><dt>해결</dt><dd>{t.solution}</dd></div>
                    <div className="trouble-result"><dt>결과</dt><dd>{t.result}</dd></div>
                </dl>
            </li>)}</ol>
        </Block>}

        <Block id="verification" title="검증과 성과">
            <p className="lead">{p.outcome}</p>
            {resultPanels[p.slug]?.map((Panel, i) => <Panel key={i}/>)}
            {p.metrics && <Metrics metrics={p.metrics}/>}
            <div className="case-sub">
                <h3>검증 방법</h3>
                {p.verification.status === 'performed' ? <dl className="fact-list">
                    <div><dt>방법</dt><dd>{p.verification.method}</dd></div>
                    <div><dt>조건</dt><dd>{p.verification.conditions}</dd></div>
                    <div><dt>관찰</dt><dd>{p.verification.observations}</dd></div>
                </dl> : <p>{p.verification.statement}</p>}
            </div>
        </Block>

        <Block id="retrospective" title="한계와 개선점">
            <p className="limit-note"><strong>검증 한계</strong>{p.verification.limitations}</p>
            <ol className="numbered" role="list">{p.retrospective.map(text => <li key={text}>{text}</li>)}</ol>
        </Block>

        <Block id="stack" title="기술 스택">
            <dl className="fact-list stack-facts">{p.stack.map(s => <div key={s.name}><dt>{s.name}{s.version && ` (${s.version})`}</dt><dd>{s.usage}</dd></div>)}</dl>
        </Block>

        <footer className="case-next">
            <Container>
                {next && <article className="next-card" style={{ '--tint': catalog[next.slug]?.tint ?? 'var(--violet-bright)' } as CSSProperties}>
                    <ProjectVisual slug={next.slug} className="next-visual"/>
                    <div>
                        <p className="meta">다음 프로젝트</p>
                        <h2><Link className="card-link" href={`/projects/${next.slug}/`}>{next.publicTitle}</Link></h2>
                        <p>{projectFeatures[next.slug]?.title.join(' ') ?? firstSentence(next.summary)}</p>
                    </div>
                    <Icon name="arrow"/>
                </article>}
                <ActionLink href="/projects/" label="프로젝트 전체 보기"/>
            </Container>
        </footer>
    </article>;
}
