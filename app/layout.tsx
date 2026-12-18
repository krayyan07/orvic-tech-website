import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import Planner from '../components/Planner';
import SavLive from '../components/SavLive';
import { portfolioEntries } from '../lib/portfolio';
import PortfolioListing from './portfolio/PortfolioListing';
import SiteNavigation from '../components/HeaderNav';
import ScrollHandles from '../components/ScrollHandles';
import './globals.css';
import './planner.css';
import './motion.css';
import './controls.css';
import '../components/hover-icon.css';
import './concept.css';

export const viewport: Viewport = {width: 'device-width', initialScale: 1, viewportFit: 'cover'};
export const metadata: Metadata = {
  title: { default: 'Orvic Tech — Digital agency for brands and products', template: '%s | Orvic Tech' },
  description: 'Explore Orvic Tech’s brand strategy, web and app development, growth marketing and AI automation services. See our work or start a project brief.',
  icons: { icon: '/assets/orvic-lime-mark.svg' },
};

function Brand() {
  return <Link className="brand" href="/" aria-label="Orvic Tech home"><img src="/assets/orvic-lime-mark.svg" width="42" height="32" alt="" />
    <span className="brand-wordmark"><span>Orvic</span>{' '}<small>Tech</small></span>
  </Link>;
}

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" data-theme="dark" suppressHydrationWarning><head>
    <script dangerouslySetInnerHTML={{__html:`(() => {
      const key = 'orvic-site-motion';
      let mode = new URLSearchParams(location.search).get('motion');
      try {
        if (mode === 'on' || mode === 'off') sessionStorage.setItem(key, mode);
        else mode = sessionStorage.getItem(key);
      } catch {}
      if (mode === 'off') document.documentElement.dataset.siteMotion = 'off';
    })()`}} />
  </head><body>
    <a className="skip" href="#main">Skip to content</a>
    <SiteNavigation brand={<Brand />} portfolio={<PortfolioListing />}
      firstCovers={portfolioEntries.slice(0, 2).map(({image, imageWidth}) => ({image, imageWidth}))}>
      {children}
    </SiteNavigation>
    <footer className="wrap concept-footer"><Brand /><nav aria-label="Footer">
      <Link href="/#agency">Agency</Link><Link href="/#pricing">Pricing</Link><a href="#top">Back to top</a>
    </nav></footer>
    <Planner /><SavLive /><ScrollHandles />
  </body></html>;
}
