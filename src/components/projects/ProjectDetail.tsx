import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import type { PublicProject } from '@/lib/content/types';
import { Container } from '@/components/layout/Container';
import { ActionLink } from '@/components/ui/ActionLink';
import { Badge } from '@/components/ui/Badge';
const blocks = [['overview', '개요'], ['roles', '담당 범위'], ['stack', '기술 스택'], ['problem', '해결할 문제'], ['decisions', '제약과 판단'], ['implementation', '핵심 구현'], ['verification', '검증과 결과'], ['retrospective', '회고']] as const;
const roleNames = { frontend: 'Frontend', backend: 'Backend', database: 'Database', integration: 'Integration' };
const roleStatus = { direct: '직접 담당', shared: '공동 담당', none: '미담당' };
function Block({ id, title, children }: { id: string; title: string; children: ReactNode }) { return <section id={id} aria-labelledby={`${id}-title`} className="detail-block flow"><h2 id={`${id}-title`}>{title}</h2>{children}</section>; }
function Paragraphs({ values }: { values: string[] }) { return <div className="flow">{values.map((text, i) => <p key={i}>{text}</p>)}</div>; }
export function ProjectDetail({ project: p }: { project: PublicProject }) {
    return <><header className="section-frame" data-tone="inverse"><Container><nav aria-label="현재 위치"><ol className="breadcrumbs"><li><Link href="/">홈</Link></li><li><Link href="/#projects">프로젝트</Link></li><li aria-current="page">{p.publicTitle}</li></ol></nav><div className="detail-intro flow"><p className="meta">PROJECT / {p.overview.periodLabel}</p><h1>{p.publicTitle}</h1><p className="lead prose">{p.summary}</p><p className="prose">{p.roleSummary}</p><div className="badge-list">{p.stack.map(s => <Badge key={s.name} text={s.name}/>)}</div>{!!p.links?.length && <ul className="related-links">{p.links.map(link => <li key={link.href}><ActionLink {...link}/></li>)}</ul>}</div></Container></header><div className="section-frame"><Container><div className="detail-layout"><nav aria-label="프로젝트 목차" className="detail-toc"><p className="meta">CONTENTS</p><ol>{blocks.map(([id, title]) => <li key={id}><a href={`#${id}`}>{title}</a></li>)}</ol></nav><div className="detail-body">
        <Block id="overview" title="개요"><dl className="fact-list"><div><dt>목적</dt><dd>{p.overview.purpose}</dd></div><div><dt>대상</dt><dd>{p.overview.audience}</dd></div><div><dt>기간</dt><dd>{p.overview.periodLabel}</dd></div>{p.overview.teamSize && <div><dt>팀 규모</dt><dd>{p.overview.teamSize}</dd></div>}</dl></Block>
        <Block id="roles" title="담당 범위"><dl className="fact-list">{(Object.keys(roleNames) as (keyof typeof roleNames)[]).map(key => <div key={key}><dt>{roleNames[key]} · {roleStatus[p.roles[key].status]}</dt><dd>{p.roles[key].description}</dd></div>)}</dl></Block>
        <Block id="stack" title="기술 스택"><dl className="fact-list">{p.stack.map(s => <div key={s.name}><dt>{s.name}{s.version && ` (${s.version})`}</dt><dd>{s.usage}</dd></div>)}</dl></Block>
        <Block id="problem" title="해결할 문제"><Paragraphs values={p.problem}/></Block>
        <Block id="decisions" title="제약과 판단">{p.constraintsAndDecisions.map((d, i) => <dl className="fact-list decision" key={i}><div><dt>제약</dt><dd>{d.constraint}</dd></div><div><dt>판단</dt><dd>{d.decision}</dd></div><div><dt>결정 주체</dt><dd>{d.owner}</dd></div><div><dt>선택 근거</dt><dd>{d.reason}</dd></div></dl>)}</Block>
        <Block id="implementation" title="핵심 구현"><Paragraphs values={p.implementation}/>{p.media?.map(media => <figure key={media.src}><Image src={media.src} alt={media.alt} width={media.width} height={media.height} loading="lazy"/>{media.caption && <figcaption>{media.caption}</figcaption>}</figure>)}</Block>
        <Block id="verification" title="검증과 결과">{p.verification.status === 'performed' ? <dl className="fact-list"><div><dt>방법</dt><dd>{p.verification.method}</dd></div><div><dt>조건</dt><dd>{p.verification.conditions}</dd></div><div><dt>관찰</dt><dd>{p.verification.observations}</dd></div></dl> : <p>{p.verification.statement}</p>}<p>{p.outcome}</p><p><strong>검증 한계</strong> — {p.verification.limitations}</p>{p.metrics?.map((m, i) => <dl className="fact-list metric" key={i}><div><dt>측정값</dt><dd>{m.value} {m.unit}</dd></div><div><dt>측정 시점</dt><dd>{m.measuredAt}</dd></div><div><dt>환경</dt><dd>{m.environment}</dd></div><div><dt>방법</dt><dd>{m.method}</dd></div><div><dt>비교 기준</dt><dd>{m.baseline}</dd></div><div><dt>출처</dt><dd>{m.sourceLabel}</dd></div></dl>)}</Block>
        <Block id="retrospective" title="회고"><Paragraphs values={p.retrospective}/></Block><ActionLink href="/#projects" label="프로젝트 목록으로"/>
    </div></div></Container></div></>;
}
