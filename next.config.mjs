export default {
  ...(process.env.ORVIC_STANDALONE === '1' ? { output: 'standalone' } : {}),
  async redirects() {
    return [
      { source: '/portfolio/morrow-identity', destination: '/portfolio/serein-identity', permanent: true },
      { source: '/portfolio/mobile-booking', destination: '/portfolio/meter-energy', permanent: true },
      { source: '/portfolio/wayline-rail', destination: '/portfolio/meter-energy', permanent: true },
      { source: '/portfolio/studio-website', destination: '/portfolio/archive-studio', permanent: true },
      { source: '/portfolio/appointment-journey', destination: '/portfolio/tern-library', permanent: true },
      { source: '/portfolio/spoke-workshop', destination: '/portfolio/tern-library', permanent: true },
    ];
  },
  async rewrites() {
    return { beforeFiles: [{
      source: '/portfolio', has: [{ type: 'query', key: 'service' }], destination: '/portfolio/by-service',
    }], afterFiles: [], fallback: [] };
  },
  async headers() {
    return [{
      source: '/assets/:size(covers|gallery|walls)/:file*',
      headers: [{ key: 'Cache-Control', value: 'public, max-age=3600' }],
    }];
  },
};
