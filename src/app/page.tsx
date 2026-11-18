import { content } from '@/content';
import { selectPublicContent, selectPublicProjectCards } from '@/lib/content/public-selectors';
import { IntroCover } from '@/components/intro/IntroCover';
import { Hero, About, Experience, Projects, OpenSource, Skills, Contact } from '@/components/sections/PortfolioSections';
export default function Home() {
    const data = selectPublicContent(content);
    const hero = data.profile?.hero;
    return <><IntroCover name={hero?.displayName ?? '이유호'} role={hero?.role ?? 'Backend Developer'} line="기억을 잇고, 신뢰를 만드는"/><Hero hero={hero} contribution={data.contributions[0]}/><Projects projects={selectPublicProjectCards(content)}/><OpenSource contributions={data.contributions}/><About about={data.profile?.about}/><Experience experiences={data.experiences} projects={data.projects}/><Skills skills={data.skills} projects={data.projects}/><Contact contact={data.profile?.contact}/></>;
}
