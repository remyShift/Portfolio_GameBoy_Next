import createMiddleware from 'next-intl/middleware';
import { type NextRequest, NextResponse } from 'next/server';
import { routing } from './i18n/routing';
import { isSomeoneWatching } from './lib/audience';
import { answerTo, LEAVING_KEY, PORTFOLIO_KEY } from './lib/portfolioChoice';

const ONE_YEAR_IN_SECONDS = 31_536_000;

const settleLanguage = createMiddleware(routing);

export default function proxy(request: NextRequest): NextResponse {
  const { pathname, searchParams } = request.nextUrl;
  const answer = answerTo({
    pathname,
    asked: searchParams.get(PORTFOLIO_KEY),
    left: searchParams.get(LEAVING_KEY),
    remembered: request.cookies.get(PORTFOLIO_KEY)?.value,
    isSomeoneWatching: isSomeoneWatching({
      userAgent: request.headers.get('user-agent'),
      destination: request.headers.get('sec-fetch-dest'),
    }),
    chance: Math.random(),
  });

  if (answer.kind === 'redirect') {
    const address = request.nextUrl.clone();
    address.pathname = answer.home;
    address.searchParams.set(PORTFOLIO_KEY, answer.portfolio);
    return NextResponse.redirect(address);
  }

  const response = settleLanguage(request);
  const isSentToTheirLanguage = !response.ok;
  if (answer.kind === 'unknown' || isSentToTheirLanguage) return response;

  const home = answer.innerRoute ? showInnerRoute(answer.innerRoute, { request, response }) : response;
  if (answer.isToRemember) {
    home.cookies.set(PORTFOLIO_KEY, answer.portfolio, { path: '/', sameSite: 'lax', maxAge: ONE_YEAR_IN_SECONDS });
  }
  // Why: for a page that the browser already has, Vercel answers that it has not changed, without the cookie. And going
  // back to the page of the wheel would show it again, to a visitor who has gone in since.
  if (!answer.canBeKept) home.headers.set('Cache-Control', 'no-store');
  return home;
}

/** The same response, language included, with the pages of another route under the same address. */
function showInnerRoute(route: string, { request, response }: { request: NextRequest; response: NextResponse }) {
  const address = request.nextUrl.clone();
  address.pathname = route;
  const rewritten = NextResponse.rewrite(address, { headers: response.headers });
  // Why: next-intl leaves /fr as it is, which this header says. A response cannot say both.
  rewritten.headers.delete('x-middleware-next');
  return rewritten;
}

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
