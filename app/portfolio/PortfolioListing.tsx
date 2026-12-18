import Link from 'next/link';
import { portfolioEntries } from '../../lib/portfolio';
import PortfolioDeck from './PortfolioDeck';
import PortfolioIntro from './PortfolioIntro';
import styles from './portfolio.module.css';

const openingProjects = ['motorsport-portfolio', 'brand-work-study', 'trivio', 'coastal-hotel',
  'commerce-work-study', 'erp', 'roofing-website'];

export default function PortfolioListing({ service }: { service?: string }) {
  const entries = portfolioEntries.filter(entry => !service || entry.service === service);
  const slides = entries.map(({id, title, href, image, imageWidth, alt, niche}) => ({id, title, href, image, imageWidth, alt, niche}));
  const openingCards = [
    ...openingProjects.flatMap(id => slides.filter(project => project.id === id)),
    ...slides.filter(project => !openingProjects.includes(project.id)),
  ].map(({title, href, image}) => ({title, href, image: `/assets/covers/${image.split('/').pop()}`}));
  return <main className={styles.main} id="main">
    {!service && <PortfolioIntro projects={openingCards} />}
    <div className={styles.deckLayout} data-portfolio-deck="">
    <header className={styles.intro}>
      <h1>Our Portfolio<span>.</span></h1>
      {service && entries.length > 0 && <Link className={styles.open} href="/portfolio">See all projects</Link>}
    </header>
    {entries.length ? <PortfolioDeck key={service ?? 'all'} entries={slides}/> : <div className={styles.empty}>
      <h2>No projects in this service yet.</h2>
      <Link href="/portfolio" className={styles.open}>See all projects</Link>
    </div>}
    </div>
  </main>;
}
