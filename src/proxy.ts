import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

export default createMiddleware(routing);

export const config = {
  // Every page URL, with or without a locale: /fees goes to /en/fees (or the
  // visitor's language). Skipped: API routes, Next/Vercel internals, the /app
  // and /br short links, and anything with a file extension.
  matcher: ['/((?!(?:api|_next|_vercel|app|br)(?:/|$)|.*\\..*).*)']
};
