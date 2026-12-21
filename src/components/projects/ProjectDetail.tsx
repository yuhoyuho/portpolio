import Image from 'next/image';
import Link from 'next/link';
import { Fragment, type ReactNode } from 'react';
import { Container } from '@/components/layout/Container';
import { ActionLink } from '@/components/ui/ActionLink';
import { firstSentence } from '@/lib/content/public-selectors';
import type { PublicProject } from '@/lib/content/types';
import { ProjectFlow, ProjectFlowPreview } from './ProjectFlow';
import { ProjectProgress } from './ProjectProgress';

type Anchor = readonly [id: string, label: string];
/** The troubleshooting block (and its links) exists only for projects that publish cases. */
function anchors(p: PublicProject, implementationTitle: string) {
    const trouble = !!p.troubleshooting?.length;
    const blocks: Anchor[] = [
        ['problem', '해결할 문제'],
        ['decisions', '제약과 판단'],
        ['implementation', implementationTitle],
        ...(trouble ? [['troubleshooting', '트러블슈팅'] as const] : []),
        ['verification', '검증과 결과'],
        ['retrospective', '회고'],
        ['overview', '개요'],
        ['roles', '담당 범위'],
        ['stack', '기술 스택'],
    ];
    const quickLinks: Anchor[] = [
        ['problem', '문제'],
        ['decisions', '설계'],
        ['implementation', '흐름'],
        ...(trouble ? [['troubleshooting', '트러블슈팅'] as const] : []),
        ['verification', '검증'],
    ];
    return { blocks, quickLinks };
}
const roleNames = { frontend: 'Frontend', backend: 'Backend', database: 'Database', integration: 'Integration' };
const roleStatus = { direct: '직접 담당', shared: '공동 담당', none: '미담당' };

/** Static system sketches shown in the overview. Each one restates the public record; projects without one render nothing. */
type Layer = { title: string; body: string } | { arrow: string };
const architectures: Record<string, { status?: string; layers: Layer[] }> = {
    staygate: {
        status: '실제 OTA · 도어락이 아닌 가상 계약과 시뮬레이터',
        layers: [
            { title: '채널 시뮬레이터 · 가상 채널 8개', body: '중앙 승인(HOLD · 확정) / 선확정 웹훅 · 실패 · 타임아웃 · 순서 역전 주입' }, { arrow: '↓ HMAC 서명 요청 / 최신 상태 전송 ↑' },
            { title: 'core · Spring Boot', body: '견적 · HOLD → Mongo 트랜잭션(재고 · 예약 · 원장 · Outbox) → 대상별 전달 워커 · 대사 · 객실 배정 · 가격 배치' }, { arrow: '↕' },
            { title: 'MongoDB 7.0 / 도어락 시뮬레이터', body: '재고 원천 · Outbox · Batch JobRepository / 권한 버전 · 회수 묘비 · 장애 주입' }, { arrow: '↑ 앱을 거치지 않고 직접 읽기' },
            { title: '독립 검사기', body: '불변식 판정 · 종료 코드 0 위반 없음 / 1 위반 / 2 판정 불가' },
        ],
    },
    triprush: {
        status: '제휴사는 WireMock 모의 구현',
        layers: [
            { title: 'detail · 단일 Spring Boot 배포(Modular Monolith)', body: '요청 시한(1,000ms) → 숙소 필수 조회 → 객실 · 리뷰 조합 → 부분 응답 / 재확인 전 판매 상태 확인' }, { arrow: '↓ 모듈 공개 API만 호출 · Spring Modulith · ArchUnit으로 검사' },
            { title: 'catalog · review — 계층형', body: '숙소 조회 · Caffeine 캐시(5분 · 10,000건) / 리뷰 요약 한 건 조회 · 서비스 → JPA Repository' },
            { title: 'offer — 헥사고날', body: 'OfferQuery · PriceCheck 포트 → OfferService → PriceComparison(순수 Java) / adapter.out: HttpClient 5 · Bulkhead → Circuit Breaker' }, { arrow: '↓ 외부 호출은 DB 트랜잭션 밖에서' },
            { title: 'MySQL 8.4 / 모의 제휴사', body: '숙소 · 제휴사 매핑 · 리뷰 요약(Flyway) / 50 · 100 · 200ms 지연 등급 · 503 · 2초 지연 주입' },
        ],
    },
};

/** "영역 — 설명" items lead with their area; anything else renders as a plain paragraph. */
function Implementation({ values }: { values: string[] }) {
    return <div className="flow">{values.map((text, i) => {
        const [, area, rest] = text.match(/^([^—]{2,20}) — ([\s\S]+)$/) ?? [];
        return <p key={i}>{area ? <><strong className="impl-area">{area}</strong>{rest}</> : text}</p>;
    })}</div>;
}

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
    const metric = (prefix: string) => stayGateMetrics?.find(m => m.unit.startsWith(prefix));
    const overbooking = metric('건 · 초과 확정');
    const undetected = metric('건 · 채널 선확정 판매 미탐지');
    const doorlock = metric('초 · 도어락 전면 장애 해제 후 수렴');
    const batch = metric('건 · 배치 강제 종료 후 요금 버전 중복');
    const latency = stayGateMetrics?.find(m => m.unit.includes('2초 안 전파'));

    return <div className="case-results">
        <h2>{project.implementationStatus === 'planned' ? '현재 진행 상태' : '검증 요약'}</h2>
        {verification.status === 'performed'
            ? overbooking && undetected && doorlock && batch && latency
                ? <>
                    <p className="case-context">가상 채널·도어락 계약 · 장애 주입 실험 · 독립 검사기 판정</p>
                    <dl className="case-metrics">
                        <div><dt>초과 확정(중앙 승인)</dt><dd>{overbooking.value}<span>건</span></dd></div>
                        <div><dt>선확정 판매 미탐지</dt><dd>{undetected.value}<span>건</span></dd></div>
                        <div><dt>도어락 전면 장애 후 수렴</dt><dd>{doorlock.value}<span>초</span></dd></div>
                        <div><dt>배치 재시작 후 요금 중복</dt><dd>{batch.value}<span>건</span></dd></div>
                    </dl>
                    <p className="case-limit">
                        <strong>정상 50 VU 2초 안 전파 최고 {latency.value}% (EC2)</strong>{' '}
                        <span>{latency.baseline}</span>
                    </p>
                </>
                : <>
                    <p className="case-context">{firstSentence(verification.conditions)}</p>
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
    const implementationTitle = p.implementationStatus === 'planned' ? '상세 설계' : '핵심 구현';
    const { blocks, quickLinks } = anchors(p, implementationTitle);
    const architecture = architectures[p.slug];

    return <>
        <header className="section-frame detail-header">
            <Container>
                <nav aria-label="현재 위치">
                    <ol className="breadcrumbs">
                        <li><Link href="/" prefetch={false}>Home</Link></li>
                        <li><Link href="/#projects" prefetch={false}>Projects</Link></li>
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
                                    {!!d.alternatives?.length && <div><dt>검토한 대안</dt><dd><ul className="decision-alternatives">{d.alternatives.map((text, j) => {
                                        const [, option, why] = text.match(/^([^—]{2,40}) — ([\s\S]+)$/) ?? [];
                                        return <li key={j}>{option ? <><strong className="impl-area">{option}</strong>{why}</> : text}</li>;
                                    })}</ul></dd></div>}
                                    {d.tradeoff && <div><dt>감수한 비용</dt><dd>{d.tradeoff}</dd></div>}
                                    {d.revisit && <div><dt>재검토 조건</dt><dd>{d.revisit}</dd></div>}
                                    <div><dt>결정 주체</dt><dd>{d.owner}</dd></div>
                                </dl>
                            </article>)}
                        </Block>
                        <Block id="implementation" title={implementationTitle}>
                            <ProjectFlow slug={p.slug}/>
                            <Implementation values={p.implementation}/>
                            {p.media?.map(media => <figure key={media.src}>
                                <Image src={media.src} alt={media.alt} width={media.width} height={media.height} loading="lazy"/>
                                {media.caption && <figcaption>{media.caption}</figcaption>}
                            </figure>)}
                        </Block>
                        {!!p.troubleshooting?.length && <Block id="troubleshooting" title="트러블슈팅">
                            <ol className="trouble-list" role="list">{p.troubleshooting.map((t, i) => <li key={i} className="trouble">
                                <p className="trouble-label">TROUBLE {String(i + 1).padStart(2, '0')}</p>
                                <h3>{t.title}</h3>
                                <dl className="fact-list">
                                    <div><dt>증상</dt><dd>{t.symptom}</dd></div>
                                    <div><dt>원인</dt><dd>{t.cause}</dd></div>
                                    <div><dt>해결</dt><dd>{t.solution}</dd></div>
                                    <div className="trouble-result"><dt>결과</dt><dd>{t.result}</dd></div>
                                </dl>
                            </li>)}</ol>
                        </Block>}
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
                            {architecture && <div className="architecture" aria-label="시스템 아키텍처">
                                {architecture.layers.map((layer, i) => 'arrow' in layer
                                    ? <span key={i} className="architecture-arrow" aria-hidden="true">{layer.arrow}</span>
                                    : <div key={i}><h3>{layer.title}</h3><p>{layer.body}</p></div>)}
                            </div>}
                            {architecture?.status && <p className="meta">{architecture.status}</p>}
                        </Block>
                        <Block id="roles" title="담당 범위">
                            <dl className="fact-list">{(Object.keys(roleNames) as (keyof typeof roleNames)[]).map(key => <div key={key}>
                                <dt><span className="tech-item">{roleNames[key]}{'\u00a0·'}</span> {roleStatus[p.roles[key].status]}</dt>
                                <dd>{p.roles[key].description}</dd>
                            </div>)}</dl>
                        </Block>
                        <Block id="stack" title="기술 스택">
                            <dl className="fact-list fact-list-stack">{p.stack.map(s => <div key={s.name}>
                                <dt>{s.name.split(' · ').map((tech, i, all) => <Fragment key={tech}><span className="tech-item">{tech}{i < all.length - 1 && '\u00a0·'}</span>{i < all.length - 1 && ' '}</Fragment>)}{s.version && ` (${s.version})`}</dt>
                                <dd>{s.usage}</dd>
                            </div>)}</dl>
                        </Block>
                        <ActionLink href="/#projects" label="All Projects"/>
                    </div>
                </div>
            </Container>
        </div>
    </>;
}
