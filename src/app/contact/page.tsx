import { content } from '@/content';
import { selectPublicContent } from '@/lib/content/public-selectors';
import { pageMetadata } from '@/lib/metadata';
import { Container } from '@/components/layout/Container';
import { Page, PageHeader } from '@/components/layout/Page';
import { ActionLink } from '@/components/ui/ActionLink';
import { CopyButton } from '@/components/ui/CopyButton';
import { Icon } from '@/components/ui/Icon';

export const metadata = pageMetadata({ title: 'Contact | 이유호', description: '채용이나 협업 관련 연락은 메일로 받습니다. 공개 프로젝트의 코드와 실험 리포트는 GitHub에서 확인할 수 있습니다.' });

export default function ContactPage() {
    const contact = selectPublicContent(content).profile?.contact;
    const email = contact?.channels.find(c => c.type === 'email');
    const others = contact?.channels.filter(c => c !== email) ?? [];
    return <Page>
        <PageHeader eyebrow="Contact" title="함께 이야기해 보고 싶다면" lead={contact?.intro}/>
        <div className="page-body"><Container>
            <ul className="channels-list" role="list">
                {email && <li>
                    <span className="icon-tile"><Icon name="mail"/></span>
                    <div><h2>메일</h2><p className="channel-value">{email.label}</p></div>
                    <div className="actions"><ActionLink href={email.href} label="메일 쓰기" variant="primary" small magnetic/><CopyButton text={email.label} label="주소 복사"/></div>
                </li>}
                {others.map(channel => <li key={channel.href}>
                    <span className="icon-tile"><Icon name="code"/></span>
                    <div><h2>{channel.label}</h2><p className="channel-value">{channel.href.replace(/^https?:\/\//, '')}</p></div>
                    <div className="actions"><ActionLink href={channel.href} label={`${channel.label} 열기`} variant="secondary" small newTab/></div>
                </li>)}
            </ul>
        </Container></div>
    </Page>;
}
