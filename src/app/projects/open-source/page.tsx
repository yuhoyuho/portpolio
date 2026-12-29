import Link from 'next/link';
import type { CSSProperties } from 'react';
import { notFound } from 'next/navigation';
import { content } from '@/content';
import { firstSentence, mergedChanges, selectPublicContent } from '@/lib/content/public-selectors';
import { pageMetadata } from '@/lib/metadata';
import { Container } from '@/components/layout/Container';
import { Page } from '@/components/layout/Page';
import { ContributionList } from '@/components/open-source/ContributionList';
import { catalog, openSource } from '@/components/projects/catalog';
import { ProjectVisual } from '@/components/projects/ProjectVisual';
import { ActionLink } from '@/components/ui/ActionLink';
import { Badges } from '@/components/ui/Badges';
import { Icon } from '@/components/ui/Icon';

const [contribution] = selectPublicContent(content).contributions;
export const metadata = pageMetadata({ title: 'Open Source | 이유호', description: contribution?.summary ?? '오픈소스 기여 기록', type: 'article' });

/** Same opening as a project page, then one block per merged pull request. */
export default function OpenSourcePage() {
    if (!contribution) notFound();
    const { summary, repository, role, targetBranch, allChangesLink } = contribution;
    const lead = firstSentence(summary);
    const entry = catalog[openSource.slug];
    return <Page><article className="case" style={{ '--tint': entry.tint } as CSSProperties}>
        <header className="case-hero">
            <ProjectVisual slug={openSource.slug} className="case-visual" wide priority/>
            <Container>
                <nav aria-label="현재 위치"><ol className="breadcrumbs" role="list">
                    <li><Link href="/projects/">Projects</Link></li>
                    <li aria-current="page"><Icon name="chevron"/>Open Source</li>
                </ol></nav>
                <div className="case-intro">
                    <Badges items={entry.badges} label="분류"/>
                    <h1>Open Source</h1>
                    <p className="case-headline">{repository.fullName}에 PR {mergedChanges(contribution).length}건 병합</p>
                    <p className="case-summary">{lead}</p>
                    <dl className="case-facts">
                        <div><dt>역할</dt><dd>{role}</dd></div>
                        <div><dt>저장소</dt><dd>{repository.label}</dd></div>
                        <div><dt>병합 브랜치</dt><dd>{targetBranch}</dd></div>
                    </dl>
                    <ul className="actions" role="list"><li><ActionLink href={repository.href} label="GitHub 저장소" variant="secondary" small newTab/></li></ul>
                </div>
            </Container>
        </header>
        <section className="section" aria-labelledby="changes-title"><Container>
            <div className="section-head-row">
                <div className="section-heading"><h2 id="changes-title">병합된 변경</h2><p className="lead">{summary.slice(lead.length).trimStart()}</p></div>
                <ActionLink {...allChangesLink} variant="secondary" small newTab/>
            </div>
            <ContributionList contribution={contribution}/>
        </Container></section>
    </article></Page>;
}
