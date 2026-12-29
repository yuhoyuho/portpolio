import { content } from '@/content';
import { selectPublicContent } from '@/lib/content/public-selectors';
import { pageMetadata } from '@/lib/metadata';
import { Container } from '@/components/layout/Container';
import { Page, PageHeader } from '@/components/layout/Page';
import { contributionCardData, projectCardData } from '@/components/projects/cards';
import { ProjectCard } from '@/components/projects/ProjectCard';
import { ProjectGrid } from '@/components/projects/ProjectGrid';
import { inFeatureOrder } from '@/components/projects/features';

export const metadata = pageMetadata({ title: 'Projects | 이유호', description: '숙박 재고 정합성 엔진 StayGate, 숙소 상세·가격 재확인 API TripRush, WE-TRADE 실무 프로젝트와 오픈소스 기여를 문제, 설계, 검증 결과와 함께 소개합니다.' });
export default function ProjectsPage() {
    const { projects, contributions } = selectPublicContent(content);
    const cards = [...inFeatureOrder(projects).map(projectCardData), ...contributions.slice(0, 1).map(contributionCardData)];
    return <Page>
        <PageHeader eyebrow="Projects" title="주요 프로젝트" lead="실제 문제를 정의하고, 설계부터 검증까지 수행한 프로젝트들입니다."/>
        <div className="page-body"><Container>
            <ProjectGrid cards={cards.map((card, i) => ({ slug: card.slug, filters: card.filters, node: <ProjectCard card={card} priority={i < 2}/> }))}/>
        </Container></div>
    </Page>;
}
