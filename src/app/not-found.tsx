import { Container } from '@/components/layout/Container';
import { ActionLink } from '@/components/ui/ActionLink';
export default function NotFound() {
    return <section className="section-frame not-found" aria-labelledby="not-found-title">
        <Container>
            <p className="meta not-found-code">404</p>
            <h1 id="not-found-title">페이지를 찾을 수 없어</h1>
            <div className="actions">
                <ActionLink href="/#projects" label="프로젝트 목록 보기" variant="primary"/>
                <ActionLink href="/" label="홈으로 돌아가기"/>
            </div>
        </Container>
    </section>;
}
