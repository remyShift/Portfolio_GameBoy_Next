import createMiddleware from 'next-intl/middleware';
import { type NextRequest, NextResponse } from 'next/server';
import { routing } from './i18n/routing';
import { isSomeoneWatching } from './lib/audience';
import { answerTo } from './lib/siteAnswer';

const settleLanguage = createMiddleware(routing);

export default function proxy(request: NextRequest): NextResponse {
  const { pathname, search } = request.nextUrl;
  const answer = answerTo({
    pathname,
    search,
    cameFrom: request.headers.get('referer'),
    isSomeoneWatching: isSomeoneWatching({
      userAgent: request.headers.get('user-agent'),
      destination: request.headers.get('sec-fetch-dest'),
    }),
    chance: Math.random(),
  });

  // Why without next-intl: it would first send the visitor to the same unknown address in their language.
  if (answer.kind === 'unknown') return NextResponse.next();
  if (answer.kind === 'redirect') return NextResponse.redirect(new URL(answer.address, request.url));

  const response = settleLanguage(request);
  const isSentToTheirLanguage = !response.ok;
  if (answer.kind === 'page' || isSentToTheirLanguage) return response;
  return showInnerRoute(answer.innerRoute, { request, response });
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
