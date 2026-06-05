import { parseRss, parseXml } from './xml';

describe('parseRss', () => {
  it('parses an RSS 2.0 feed into normalized items', () => {
    const xml = `<?xml version="1.0"?>
      <rss version="2.0"><channel>
        <title>Вакансії на DOU.ua</title>
        <link>https://jobs.dou.ua/</link>
        <description>jobs</description>
        <item>
          <title>Python Developer</title>
          <link>https://jobs.dou.ua/vacancies/1/</link>
          <description><![CDATA[Great role]]></description>
          <pubDate>Mon, 01 Jun 2026 10:00:00 +0000</pubDate>
          <guid>https://jobs.dou.ua/vacancies/1/</guid>
        </item>
        <item>
          <title>Go Developer</title>
          <link>https://jobs.dou.ua/vacancies/2/</link>
        </item>
      </channel></rss>`;
    const feed = parseRss(xml);
    expect(feed.title).toBe('Вакансії на DOU.ua');
    expect(feed.items).toHaveLength(2);
    expect(feed.items[0]).toMatchObject({
      title: 'Python Developer',
      link: 'https://jobs.dou.ua/vacancies/1/',
      description: 'Great role',
      guid: 'https://jobs.dou.ua/vacancies/1/',
    });
    expect(feed.items[1].title).toBe('Go Developer');
  });

  it('handles a single-item feed (not wrapped in an array)', () => {
    const xml = `<rss version="2.0"><channel><title>One</title>
      <item><title>Only</title><link>http://x/1</link></item></channel></rss>`;
    const feed = parseRss(xml);
    expect(feed.items).toHaveLength(1);
    expect(feed.items[0].title).toBe('Only');
  });

  it('parses an Atom feed (feed/entry with link@href)', () => {
    const xml = `<feed xmlns="http://www.w3.org/2005/Atom">
      <title>Atom jobs</title>
      <entry><title>Dev</title><link href="http://x/atom/1"/><id>urn:1</id>
        <updated>2026-06-01T10:00:00Z</updated><summary>sum</summary></entry>
    </feed>`;
    const feed = parseRss(xml);
    expect(feed.title).toBe('Atom jobs');
    expect(feed.items[0]).toMatchObject({
      title: 'Dev',
      link: 'http://x/atom/1',
      description: 'sum',
      guid: 'urn:1',
    });
  });

  it('returns an empty items array for a feed with no items', () => {
    const feed = parseRss('<rss version="2.0"><channel><title>Empty</title></channel></rss>');
    expect(feed.title).toBe('Empty');
    expect(feed.items).toEqual([]);
  });
});

describe('parseXml', () => {
  it('parses arbitrary XML into an object', () => {
    const obj = parseXml<{ a: { b: string } }>('<a><b>hi</b></a>');
    expect(obj.a.b).toBe('hi');
  });
});
