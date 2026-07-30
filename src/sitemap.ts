import { readFile } from 'node:fs/promises';

export type SitemapEntry = {
  loc: string;
  lastmod?: string;
};

const ENTITY_MAP: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: String.fromCharCode(34),
  apos: String.fromCharCode(39),
};

function codePointToString(code: number, fallback: string): string {
  if (!Number.isInteger(code) || code < 0 || code > 0x10ffff) {
    return fallback;
  }
  return String.fromCodePoint(code);
}

export function decodeEntities(value: string): string {
  return value.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (match, body: string) => {
    const token = body.toLowerCase();
    if (token.startsWith('#x')) {
      return codePointToString(Number.parseInt(token.slice(2), 16), match);
    }
    if (token.startsWith('#')) {
      return codePointToString(Number.parseInt(token.slice(1), 10), match);
    }
    return ENTITY_MAP[token] ?? match;
  });
}

export function extractLocs(xml: string): string[] {
  const locs: string[] = [];
  const pattern = new RegExp('<loc[^>]*>([^<]*)</loc>', 'gi');
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(xml)) !== null) {
    const value = decodeEntities(match[1].trim());
    if (value.length > 0) {
      locs.push(value);
    }
  }
  return locs;
}

export function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  try {
    const url = new URL(trimmed);
    url.hash = '';
    return url.href;
  } catch {
    return trimmed;
  }
}

export async function readSitemap(path: string): Promise<string[]> {
  const xml = await readFile(path, 'utf8');
  return extractLocs(xml).map(normalizeUrl);
}
