import { content } from '@/content';
import { selectPublicContent, selectPublicProjectCards } from '@/lib/content/public-selectors';
import { Hero, About, Experience, Projects, Skills, Contact } from '@/components/sections/PortfolioSections';
export default function Home() {
    const data = selectPublicContent(content);
    return <><Hero hero={data.profile?.hero}/><Projects projects={selectPublicProjectCards(content)}/><About about={data.profile?.about}/><Experience experiences={data.experiences} projects={data.projects}/><Skills skills={data.skills} projects={data.projects}/><Contact contact={data.profile?.contact}/></>;
}
