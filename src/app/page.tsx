import { content } from '@/content';
import { selectPublicContent, selectPublicProjectCards } from '@/lib/content/public-selectors';
import { Hero, TechStrip, About, Experience, Projects, OpenSource, Contact } from '@/components/sections/PortfolioSections';
import { GitHubActivity } from '@/components/sections/GitHubActivity';
export default function Home() {
    const data = selectPublicContent(content);
    const cards = selectPublicProjectCards(content);
    const github = data.profile?.contact.channels.find(c => c.type === 'github')?.href;
    return <>
        <Hero hero={data.profile?.hero} projects={data.projects} contribution={data.contributions[0]} githubUrl={github}/>
        <TechStrip/>
        <Projects projects={cards}/>
        <div className="section-pair">
            <OpenSource contributions={data.contributions}/>
            <Experience experiences={data.experiences} projects={data.projects}/>
        </div>
        <About about={data.profile?.about} skills={data.skills} projects={data.projects}/>
        <GitHubActivity profileUrl={github}/>
        <Contact contact={data.profile?.contact}/>
    </>;
}
