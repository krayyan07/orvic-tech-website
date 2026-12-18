import StackStrip from '../components/StackStrip';
import ScrollMain from '../components/ScrollMain';
import AgencyChapters from '../components/AgencyChapters';
import ServiceReveal from '../components/ServiceReveal';
import OpeningScreen from '../components/OpeningScreen';
import { ContactWater, CurvedReel, ScreenWell } from '../components/ConceptShowcase';
import { portfolioEntries } from '../lib/portfolio';

const reelProducts = portfolioEntries.filter(entry => entry.href.startsWith('/products/'));

export default function Home() {
  return <ScrollMain className="homepage concept-home">
    <OpeningScreen />
    <ScreenWell work={portfolioEntries} />
    <ServiceReveal />
    <div id="products"><CurvedReel work={reelProducts} /></div>
    <StackStrip />
    <section className="wrap project-intake" id="project-intake" aria-labelledby="project-question" data-reveal="group">
        <h2 id="project-question"><label htmlFor="idea">What are you trying to build or improve?</label></h2>
        <form id="project-form">
          <input id="idea" name="idea" placeholder="E.g. a website for my studio" maxLength={2000} required />
          <button type="submit" className="send">Start project brief</button>
        </form>
    </section>
    <div id="studio" aria-hidden="true" />
    <AgencyChapters />
    <ContactWater />
  </ScrollMain>;
}
