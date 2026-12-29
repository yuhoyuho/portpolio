import { Page, PageHeader } from '@/components/layout/Page';
import { ActionLink } from '@/components/ui/ActionLink';
export default function NotFound() {
    return <Page>
        <PageHeader eyebrow="404" title="페이지를 찾을 수 없습니다" lead="주소가 바뀌었거나 없는 페이지입니다.">
            <div className="actions not-found-actions">
                <ActionLink href="/" label="홈으로" variant="primary"/>
                <ActionLink href="/projects/" label="프로젝트 보기" variant="secondary"/>
            </div>
        </PageHeader>
    </Page>;
}
