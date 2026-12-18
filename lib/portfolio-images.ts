export type CoverSource = { image: string; imageWidth: number };

export type PortfolioSlide = CoverSource & { id: string; title: string; href: string; alt: string; niche: string };


export function canWarmPortfolio() {
  const network = (navigator as Navigator & {connection?: {saveData?: boolean; effectiveType?: string}}).connection;
  return !network?.saveData && !/2g/.test(network?.effectiveType ?? '');
}

export function warmCover(entry: CoverSource, priority: 'auto' | 'low') {
  const cover = new Image();
  cover.fetchPriority = priority;
  cover.src = entry.image;
  void cover.decode().catch(() => {});
  return cover;
}
