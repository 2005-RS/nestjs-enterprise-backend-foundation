import { Request } from 'express';

type CookieAwareRequest = Request & {
  cookies?: Record<string, string | undefined>;
};

function readCookieFromHeader(
  cookieHeader: string | string[] | undefined,
  cookieName: string,
): string | null {
  const headerValue = Array.isArray(cookieHeader)
    ? cookieHeader.join(';')
    : cookieHeader;

  if (!headerValue) {
    return null;
  }

  const rawCookies = headerValue.split(';');

  for (const rawCookie of rawCookies) {
    const separatorIndex = rawCookie.indexOf('=');

    if (separatorIndex <= 0) {
      continue;
    }

    const name = rawCookie.slice(0, separatorIndex).trim();

    if (name !== cookieName) {
      continue;
    }

    return decodeURIComponent(rawCookie.slice(separatorIndex + 1).trim());
  }

  return null;
}

export function createCookieJwtExtractor(cookieName: string) {
  return (request: CookieAwareRequest): string | null => {
    if (!request) {
      return null;
    }

    const parsedCookie = request.cookies?.[cookieName];

    if (parsedCookie) {
      return parsedCookie;
    }

    return readCookieFromHeader(request.headers.cookie, cookieName);
  };
}

