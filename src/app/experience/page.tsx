import Link from 'next/link';
import { content } from '@/content';
import { firstSentence, mergedChanges, selectPublicContent } from '@/lib/content/public-selectors';
import { periodLabel } from '@/lib/content/period';
import type { PublicExperience } from '@/lib/content/types';
import { pageMetadata } from '@/lib/metadata';
import { Container } from '@/components/layout/Container';
import { Page, PageHeader } from '@/components/layout/Page';
import { openSource } from '@/components/projects/catalog';
import { projectFeatures } from '@/components/projects/features';
import { GitHubActivity } from '@/components/sections/GitHubActivity';
import { ActionLink } from '@/components/ui/ActionLink';
import { Badges } from '@/components/ui/Badges';
import { Icon } from '@/components/ui/Icon';

export const metadata = pageMetadata({ title: 'Experience | 이유호', description: 'WE-TRADE 실무 프로젝트의 ERP 연계, 2025년 프로젝트 기반 백엔드 개발 경험, 오픈소스에 병합된 PR과 GitHub 활동을 시간순으로 정리했습니다.' });

/** "주제: 설명" responsibilities read as a table; anything else stays a sentence. */
function Responsibilities({ items }: { items: PublicExperience['responsibilities'] }) {
    return <dl className="fact-list">{items.map(item => { const at = item.indexOf(': '); return at < 0 ? <div key={item}><dd>{item}</dd></div> : <div key={item}><dt>{item.slice(0, at)}</dt><dd>{item.slice(at + 2)}</dd></div>; })}</dl>;
}

export default function ExperiencePage() {
    const { profile, projects, experiences, contributions: [contribution] } = selectPublicContent(content);
    const work = projects.filter(p => p.category === 'work');
    return <Page>
        <PageHeader eyebrow="Experience" title="경험" lead="실무 프로젝트와 팀 프로젝트, 오픈소스에서 맡은 일을 최근 순서로 적었습니다."/>
        <div className="page-body"><Container>
            <ol className="timeline" role="list">
                {work.map(p => <li key={p.id} data-reveal="">
                    <p className="timeline-date">{p.overview.periodLabel}</p>
                    <article>
                        <Badges items={p.tags ?? []} label={`${p.publicTitle} 분류`}/>
                        <h2>{p.publicTitle}</h2>
                        <p className="lead">{projectFeatures[p.slug]?.title.join(' ') ?? p.outcomeSummary}</p>
                        <p>{p.roleSummary}</p>
                        <ul className="checks" role="list">{p.constraintsAndDecisions.map(d => <li key={d.constraint}><Icon name="check"/>{firstSentence(d.decision)}</li>)}</ul>
                        <ActionLink href={`/projects/${p.slug}/`} label={`${p.publicTitle} 사례 보기`} variant="secondary" small/>
                    </article>
                </li>)}
                {contribution && <li id="open-source" data-reveal="">
                    <p className="timeline-date">오픈소스</p>
                    <article>
                        <Badges items={[contribution.role]} label="역할"/>
                        <h2>{contribution.repository.fullName}</h2>
                        <p>{contribution.summary}</p>
                        <ul className="checks" role="list">{mergedChanges(contribution).map(change => <li key={change.number}><Icon name="merge"/><Link href={`${openSource.href}#pr-${change.number}`}>{change.title}</Link></li>)}</ul>
                        <ActionLink href={openSource.href} label="기여 내용 보기" variant="secondary" small/>
                    </article>
                </li>}
                {experiences.map(e => {
                    const [lead, ...rest] = e.responsibilities;
                    return <li key={e.id} data-reveal="">
                        <p className="timeline-date">{periodLabel(e.period)}</p>
                        <article>
                            <Badges items={[e.position, ...(e.employmentType ? [e.employmentType] : [])]} label="역할"/>
                            <h2>{e.organizationLabel}</h2>
                            <p>{lead}</p>
                            <Responsibilities items={rest}/>
                            {!!e.projectIds?.length && <ul className="actions" role="list">{e.projectIds.map(id => projects.find(p => p.id === id)).filter(p => p !== undefined).map(p => <li key={p.id}><ActionLink href={`/projects/${p.slug}/`} label={p.publicTitle}/></li>)}</ul>}
                        </article>
                    </li>;
                })}
            </ol>
        </Container></div>
        <GitHubActivity profileUrl={profile?.contact.channels.find(c => c.type === 'github')?.href}/>
    </Page>;
}
