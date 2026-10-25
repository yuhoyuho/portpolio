import { Container } from '@/components/layout/Container';
import { ActionLink } from '@/components/ui/ActionLink';
export default function NotFound() { return <div className="section-frame"><Container><h1>페이지를 찾을 수 없어</h1><ActionLink href="/" label="홈으로 돌아가기"/></Container></div>; }
