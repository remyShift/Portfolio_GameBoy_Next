import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

// Why: CSP allows 'unsafe-inline' for styles because the HTML carries style attributes, such as the height of the
// scroll; vercel.live entries cover Speed Insights and the live preview toolbar.
// Why: 'unsafe-eval' is dev-only — React/Turbopack needs it in development to
// reconstruct stack traces. React never uses it in production builds.
const isDev = process.env.NODE_ENV !== 'production';
const devOnlyScriptSources = isDev ? "'unsafe-eval' " : '';

// Why: connect-src allows blob: because three.js reads the images packed inside a model through it.
// A blob: address only ever points to something the page itself made.
const cspDirectives = [
  "default-src 'self'",
  "img-src 'self' data: blob:",
  `script-src 'self' 'unsafe-inline' ${devOnlyScriptSources}https://vercel.live https://*.vercel-scripts.com`,
  "connect-src 'self' blob: https://vercel.live https://*.vercel-insights.com https://*.vercel-scripts.com",
  "font-src 'self' data:",
  "style-src 'self' 'unsafe-inline'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
];

const securityHeaders = [
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()' },
  { key: 'Content-Security-Policy', value: cspDirectives.join('; ') },
];

// The pages of the former GameBoy, drawn in CSS, and the address where the 3D one was built.
const FORMER_PAGES = ['/projects', '/projects/fun-stats', '/about', '/contact', '/settings', '/gameboy-3d'];

// Why: temporary, because a browser keeps a permanent redirect for good, and a later portfolio may want one of
// these addresses (ADR 0002).
const redirectsToTheHomePage = FORMER_PAGES.flatMap((path) => [
  { source: path, destination: '/', permanent: false },
  { source: `/:locale(fr|en)${path}`, destination: '/:locale', permanent: false },
]);

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Why: each portfolio has its own root layout, so an unknown address has none to render in (ADR 0001).
  experimental: { globalNotFound: true },
  // Why: a page is made again every hour, but the first visitor after that still gets the former one. Past a day they
  // wait for the new one instead: nobody reads that Rémy will be available on a day long gone. In seconds.
  expireTime: 86_400,
  redirects: () => redirectsToTheHomePage,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
    ];
  },
};

export default withNextIntl(nextConfig);
