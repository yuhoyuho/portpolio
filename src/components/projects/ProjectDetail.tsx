import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Container } from '@/components/layout/Container';
import { ActionLink } from '@/components/ui/ActionLink';
import { firstSentence } from '@/lib/content/public-selectors';
import type { PublicProject } from '@/lib/content/types';
import { ProjectFlow, ProjectFlowPreview } from './ProjectFlow';
import { ProjectProgress } from './ProjectProgress';

const blocks = [
    ['problem', '해결할 문제'],
    ['decisions', '제약과 판단'],
    ['implementation', '핵심 구현'],
    ['verification', '검증과 결과'],
    ['retrospective', '회고'],
    ['overview', '개요'],
    ['roles', '담당 범위'],
    ['stack', '기술 스택'],
] as const;
const quickLinks = [
    ['problem', '문제'],
    ['decisions', '설계'],
    ['implementation', '흐름'],
    ['verification', '검증'],
] as const;
const roleNames = { frontend: 'Frontend', backend: 'Backend', database: 'Database', integration: 'Integration' };
const roleStatus = { direct: '직접 담당', shared: '공동 담당', none: '미담당' };

function Block({ id, title, children }: { id: string; title: string; children: ReactNode }) {
    return <section id={id} tabIndex={-1} aria-labelledby={`${id}-title`} className="detail-block flow">
        <h2 id={`${id}-title`}>{title}</h2>
        {children}
    </section>;
}

function Paragraphs({ values }: { values: string[] }) {
    return <div className="flow">{values.map((text, i) => <p key={i}>{text}</p>)}</div>;
}

function VerificationSummary({ project }: { project: PublicProject }) {
    const { verification } = project;
    const stayGateMetrics = project.slug === 'staygate' ? project.metrics : undefined;
    const metric = (unit: string) => stayGateMetrics?.find(m => m.unit === unit);
    const overbooking = metric('건 · 초과 확정');
    const recovery = metric('초 · 장애 해제 후 수렴');
    const doorlock = metric('초 · 도어락 전면 장애 해제 후 수렴');
    const pricing = metric('건 · 가격 변경 중 예약 스냅샷 = 사용한 견적');
    const latency = stayGateMetrics?.find(m => m.unit.includes('2초 안 전파'));

    return <div className="case-results">
        <h2>검증 요약</h2>
        {verification.status === 'performed'
            ? overbooking && recovery && doorlock && pricing && latency
                ? <>
                    <p className="case-context">가상 채널·도어락 계약 · 장애 주입 실험 · 독립 검사기 판정</p>
                    <dl className="case-metrics">
                        <div><dt>초과 확정(중앙 승인)</dt><dd>{overbooking.value}<span>건</span></dd></div>
                        <div><dt>채널 장애 해제 후 수렴</dt><dd>{recovery.value}<span>초 이내</span></dd></div>
                        <div><dt>도어락 전면 장애 후 수렴</dt><dd>{doorlock.value}<span>초</span></dd></div>
                        <div><dt>가격 변경 중 스냅샷 일치</dt><dd>{pricing.value}<span>/ {pricing.value}건</span></dd></div>
                    </dl>
                    <p className="case-limit">
                        <strong>정상 50 VU 2초 안 전파 최고 {latency.value}% (EC2)</strong>{' '}
                        <span>{latency.baseline}</span>
                    </p>
                </>
                : <>
                    <p className="case-context">{project.slug === 'murmur' ? '기존 로컬·Fake Provider 검증 기록' : firstSentence(verification.conditions)}</p>
                    <p className="case-observation">{firstSentence(verification.observations)}</p>
                    <p className="case-limit">{firstSentence(verification.limitations)}</p>
                </>
            : <>
                <p className="case-observation">{verification.statement}</p>
                <p className="case-limit">{verification.limitations}</p>
            </>}
    </div>;
}

export function ProjectDetail({ project: p }: { project: PublicProject }) {
    const [status] = p.tags ?? [];
    const summary = firstSentence(p.summary);
    const context = p.summary.slice(summary.length).trimStart();

    return <>
        <header className="section-frame detail-header">
            <Container>
                <nav aria-label="현재 위치">
                    <ol className="breadcrumbs">
                        <li><Link href="/" prefetch={false}>홈</Link></li>
                        <li><Link href="/#projects" prefetch={false}>프로젝트</Link></li>
                        <li aria-current="page">{p.publicTitle}</li>
                    </ol>
                </nav>
                <div className="detail-masthead">
                    <div className="detail-intro">
                        <div className="project-meta">
                            {status && <span className="status-pill"><span className="status-dot" aria-hidden="true"/>{status}</span>}
                            <span className="meta">{p.overview.periodLabel}</span>
                        </div>
                        <h1>{p.publicTitle}</h1>
                        <p className="detail-description">{summary}</p>
                        <p className="detail-role">{p.roleSummary}</p>
                    </div>
                    <VerificationSummary project={p}/>
                </div>
                <nav aria-label="프로젝트 주요 목차" className="detail-quick-links">
                    <ul role="list">{quickLinks.map(([id, label]) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}</ul>
                </nav>
                <ProjectFlowPreview slug={p.slug}/>
                <ProjectProgress slug={p.slug}/>
                {!!p.links?.length && <ul className="related-links detail-external-links">
                    {p.links.map(link => <li key={link.href}><ActionLink {...link}/></li>)}
                </ul>}
            </Container>
        </header>

        <div className="section-frame detail-content">
            <Container>
                <div className="detail-layout">
                    <nav aria-label="프로젝트 목차" className="detail-toc">
                        <p className="detail-toc-label">프로젝트 목차</p>
                        <ol role="list">{blocks.map(([id, title]) => <li key={id}><a href={`#${id}`}>{title}</a></li>)}</ol>
                    </nav>
                    <div className="detail-body">
                        <Block id="problem" title="해결할 문제"><Paragraphs values={p.problem}/></Block>
                        <Block id="decisions" title="제약과 판단">
                            {p.constraintsAndDecisions.map((d, i) => <article className="decision" key={i}>
                                <h3>{d.constraint}</h3>
                                <dl className="fact-list">
                                    <div><dt>판단</dt><dd>{d.decision}</dd></div>
                                    <div><dt>선택 근거</dt><dd>{d.reason}</dd></div>
                                    <div><dt>결정 주체</dt><dd>{d.owner}</dd></div>
                                </dl>
                            </article>)}
                        </Block>
                        <Block id="implementation" title="핵심 구현">
                            <ProjectFlow slug={p.slug}/>
                            <Paragraphs values={p.implementation}/>
                            {p.media?.map(media => <figure key={media.src}>
                                <Image src={media.src} alt={media.alt} width={media.width} height={media.height} loading="lazy"/>
                                {media.caption && <figcaption>{media.caption}</figcaption>}
                            </figure>)}
                        </Block>
                        <Block id="verification" title="검증과 결과">
                            {p.verification.status === 'performed' ? <dl className="fact-list">
                                <div><dt>방법</dt><dd>{p.verification.method}</dd></div>
                                <div><dt>조건</dt><dd>{p.verification.conditions}</dd></div>
                                <div><dt>관찰</dt><dd>{p.verification.observations}</dd></div>
                            </dl> : <p>{p.verification.statement}</p>}
                            <p>{p.outcome}</p>
                            <p><strong>검증 한계</strong> — {p.verification.limitations}</p>
                            {p.metrics?.map((m, i) => <dl className="fact-list metric" key={i}>
                                <div><dt>측정값</dt><dd>{m.value} {m.unit}</dd></div>
                                <div><dt>측정 시점</dt><dd>{m.measuredAt}</dd></div>
                                <div><dt>환경</dt><dd>{m.environment}</dd></div>
                                <div><dt>방법</dt><dd>{m.method}</dd></div>
                                <div><dt>비교 기준</dt><dd>{m.baseline}</dd></div>
                                <div><dt>출처</dt><dd>{m.sourceLabel}</dd></div>
                            </dl>)}
                        </Block>
                        <Block id="retrospective" title="회고"><Paragraphs values={p.retrospective}/></Block>

                        <Block id="overview" title="개요">
                            {context && <p>{context}</p>}
                            <dl className="fact-list">
                                <div><dt>목적</dt><dd>{p.overview.purpose}</dd></div>
                                <div><dt>대상</dt><dd>{p.overview.audience}</dd></div>
                                <div><dt>기간</dt><dd>{p.overview.periodLabel}</dd></div>
                                {p.overview.teamSize && <div><dt>팀 규모</dt><dd>{p.overview.teamSize}</dd></div>}
                            </dl>
                            {p.slug === 'murmur' && <div className="architecture" aria-label="시스템 아키텍처">
                                <div><h3>Expo Mobile App</h3><p>탐색 · 채팅 · 인증 갱신 · 재연결</p></div>
                                <span className="architecture-arrow" aria-hidden="true">↓ REST / SSE ↑</span>
                                <div><h3>Spring Boot API</h3><p>인증·소유권 → Generation → 문맥 구성 → 출력 검사 → 응답·상태 저장</p></div>
                                <span className="architecture-arrow" aria-hidden="true">↕</span>
                                <div><h3>PostgreSQL + pgvector / AIProvider</h3><p>대화 · 장기 기억 · 요약 / 대사 생성 · 후처리 분석</p></div>
                            </div>}
                        </Block>
                        <Block id="roles" title="담당 범위">
                            <dl className="fact-list">{(Object.keys(roleNames) as (keyof typeof roleNames)[]).map(key => <div key={key}>
                                <dt>{roleNames[key]} · {roleStatus[p.roles[key].status]}</dt>
                                <dd>{p.roles[key].description}</dd>
                            </div>)}</dl>
                        </Block>
                        <Block id="stack" title="기술 스택">
                            <dl className="fact-list">{p.stack.map(s => <div key={s.name}>
                                <dt>{s.name}{s.version && ` (${s.version})`}</dt>
                                <dd>{s.usage}</dd>
                            </div>)}</dl>
                        </Block>
                        <ActionLink href="/#projects" label="프로젝트 목록으로"/>
                    </div>
                </div>
            </Container>
        </div>
    </>;
}
