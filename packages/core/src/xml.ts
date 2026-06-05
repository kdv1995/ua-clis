import { XMLParser } from 'fast-xml-parser';

export interface RssItem {
  title?: string;
  link?: string;
  description?: string;
  pubDate?: string;
  guid?: string;
  category?: string | string[];
  [key: string]: unknown;
}

export interface RssFeed {
  title?: string;
  description?: string;
  link?: string;
  items: RssItem[];
}

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  trimValues: true,
  // Entity decoding stays ON (so &amp; in URLs decodes), but raise the *count*
  // limits — real RSS feeds legitimately contain thousands of predefined
  // entities. The depth/size guards still bound "billion laughs" expansion.
  processEntities: {
    enabled: true,
    maxTotalExpansions: 5_000_000,
    maxExpandedLength: 50_000_000,
  },
} as ConstructorParameters<typeof XMLParser>[0]);

/** Parse arbitrary XML into a plain object. */
export function parseXml<T = unknown>(xml: string): T {
  return parser.parse(xml) as T;
}

/**
 * Parse an RSS 2.0 or Atom feed into a normalized { title, items[] } shape.
 * Handles single-vs-array items and the rss/channel vs atom/feed layouts.
 */
export function parseRss(xml: string): RssFeed {
  const doc = parser.parse(xml) as Record<string, any>;
  const channel = doc?.rss?.channel ?? doc?.feed ?? {};
  const rawItems = channel.item ?? channel.entry ?? [];
  const list = Array.isArray(rawItems) ? rawItems : [rawItems];

  const items: RssItem[] = list.filter(Boolean).map((it: Record<string, any>) => {
    const link =
      typeof it.link === 'object' && it.link !== null
        ? (it.link['@_href'] ?? it.link['#text'])
        : it.link;
    return {
      ...it,
      title: text(it.title),
      link: text(link),
      description: text(it.description ?? it.summary ?? it.content),
      pubDate: text(it.pubDate ?? it.published ?? it.updated),
      guid: text(typeof it.guid === 'object' ? it.guid?.['#text'] : (it.guid ?? it.id)),
    };
  });

  return {
    title: text(channel.title),
    description: text(channel.description ?? channel.subtitle),
    link: text(typeof channel.link === 'object' ? channel.link?.['@_href'] : channel.link),
    items,
  };
}

function text(value: unknown): string | undefined {
  if (value === undefined || value === null) {
    return undefined;
  }
  if (typeof value === 'object') {
    const cdata = (value as Record<string, unknown>)['#text'];
    return cdata === undefined ? undefined : String(cdata);
  }
  return String(value);
}
