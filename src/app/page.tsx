import { content } from '@/content';
import { selectPublicContent } from '@/lib/content/public-selectors';
import { Page } from '@/components/layout/Page';
import { Background, ContactBand, FeaturedProjects, Hero, Results, WorkingStyle } from '@/components/home/HomeSections';
export default function Home() {
    const { profile, projects, experiences, contributions } = selectPublicContent(content);
    return <Page>
        <Hero hero={profile?.hero} projects={projects} contribution={contributions[0]}/>
        <Results projects={projects}/>
        <FeaturedProjects projects={projects}/>
        <Background experiences={experiences} projects={projects} contribution={contributions[0]}/>
        <WorkingStyle about={profile?.about}/>
        <ContactBand contact={profile?.contact}/>
    </Page>;
}
