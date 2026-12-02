import Parser from "rss-parser";
import sanitizeHtml from "sanitize-html";

export type NormalizedNews = {
  title: string;
  content: string;
  tag: string;
  source: string;
  externalId: string;
  sourceUrl: string | null;
  publishedAt: Date;
};

export type FetchResult = {
  feedUrl: string;
  items: NormalizedNews[];
  skipped: number;
};

type RawItem = {
  title?: string;
  content?: string;
  contentSnippet?: string;
  summary?: string;
  link?: string;
  guid?: string;
  pubDate?: string;
  isoDate?: string;
  categories?: string[];
};

type BloggerEntry = {
  id?: { $t?: string };
  published?: { $t?: string };
  updated?: { $t?: string };
  title?: { $t?: string };
  content?: { $t?: string };
  summary?: { $t?: string };
  link?: Array<{ rel?: string; href?: string }>;
  category?: Array<{ term?: string }>;
};

const DEFAULT_FEED_URL = "https://feeds.feedburner.com/TheHackersNews";
// The Hacker News runs on Blogger. The XML feed redirects to FeedBurner,
// but the official JSON feed is served directly and is reachable when
// FeedBurner is blocked by a provider.
const DEFAULT_FALLBACK_URL =
  "https://thehackernews.com/feeds/posts/default?alt=json";
const FETCH_TIMEOUT_MS = 20_000;
const MAX_TITLE_LENGTH = 255;
const MAX_CONTENT_LENGTH = 5_000;
const MAX_TAG_LENGTH = 50;
const MAX_EXTERNAL_ID_LENGTH = 255;

const USER_AGENT =
  "W2S-Forum-NewsBot/1.0 (+https://github.com/ciadebug/w2s-forum)";

function envList(name: string): string[] {
  return (process.env[name] ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
}

export function feedUrls(): string[] {
  const urls = [
    ...envList("NEWS_FEED_URL"),
    ...envList("NEWS_FEED_FALLBACK_URL"),
  ];
  if (urls.length === 0) urls.push(DEFAULT_FEED_URL);
  if (urls.length === 1) urls.push(DEFAULT_FALLBACK_URL);
  return [...new Set(urls)];
}

function cleanText(value: string | undefined | null): string {
  if (!value) return "";
  return sanitizeHtml(value, { allowedTags: [], allowedAttributes: {} })
    .replace(/\s+/g, " ")
    .trim();
}

function truncate(value: string, max: number): string {
  return value.length > max ? value.slice(0, max).trimEnd() : value;
}

function parsePublishedAt(raw: string | undefined): Date {
  if (raw) {
    const date = new Date(raw);
    if (!Number.isNaN(date.getTime())) return date;
  }
  return new Date();
}

function normalizeItem(
  item: RawItem,
  source: string,
  defaultTag: string,
): NormalizedNews | null {
  const title = truncate(cleanText(item.title), MAX_TITLE_LENGTH);
  if (!title) return null;

  const externalId = truncate(
    cleanText(item.guid ?? item.link),
    MAX_EXTERNAL_ID_LENGTH,
  );
  if (!externalId) return null;

  const excerpt = cleanText(
    item.contentSnippet ?? item.summary ?? item.content ?? item.title,
  );
  const content = truncate(excerpt, MAX_CONTENT_LENGTH) || title;

  const feedTag = item.categories?.map(cleanText).find(Boolean);
  const tag = truncate(feedTag || defaultTag, MAX_TAG_LENGTH) || "Security";

  const sourceUrl =
    item.link && /^https?:\/\//i.test(item.link) ? item.link.trim() : null;

  return {
    title,
    content,
    tag,
    source,
    externalId,
    sourceUrl,
    publishedAt: parsePublishedAt(item.isoDate ?? item.pubDate),
  };
}

async function parseRssAsync(xml: string): Promise<RawItem[]> {
  const parser = new Parser();
  const feed = await parser.parseString(xml);
  return (feed.items ?? []).map((item) => ({
    title: item.title,
    content: item.content,
    contentSnippet: item.contentSnippet,
    summary: item.summary,
    link: item.link,
    guid: item.guid,
    pubDate: item.pubDate,
    isoDate: item.isoDate,
    categories: item.categories,
  }));
}

function parseBloggerJson(json: string): RawItem[] {
  const data = JSON.parse(json) as { feed?: { entry?: BloggerEntry[] } };
  const entries = data.feed?.entry ?? [];

  return entries.map((entry) => {
    const alternate = entry.link?.find((link) => link.rel === "alternate");
    return {
      title: entry.title?.$t,
      content: entry.content?.$t,
      contentSnippet: entry.summary?.$t,
      link: alternate?.href ?? entry.link?.[0]?.href,
      guid: entry.id?.$t,
      pubDate: entry.published?.$t ?? entry.updated?.$t,
      categories: entry.category
        ?.map((category) => category.term)
        .filter((term): term is string => Boolean(term)),
    };
  });
}

async function fetchText(url: string): Promise<{ body: string; isJson: boolean }> {
  const res = await fetch(url, {
    headers: {
      "User-Agent": USER_AGENT,
      Accept:
        "application/rss+xml, application/atom+xml, application/json, application/xml, text/xml;q=0.9, */*;q=0.8",
    },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    redirect: "follow",
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status} ${res.statusText}`);
  }

  const body = await res.text();
  const contentType = res.headers.get("content-type") ?? "";
  const isJson =
    contentType.includes("json") || body.trimStart().startsWith("{");

  return { body, isJson };
}

export async function fetchNews(): Promise<FetchResult> {
  const source = process.env.NEWS_SOURCE_NAME?.trim() || "TheHackerNews";
  const defaultTag = process.env.NEWS_TAG?.trim() || "Security";

  const errors: string[] = [];

  for (const feedUrl of feedUrls()) {
    try {
      const { body, isJson } = await fetchText(feedUrl);
      const rawItems = isJson ? parseBloggerJson(body) : await parseRssAsync(body);

      const items: NormalizedNews[] = [];
      let skipped = 0;

      for (const raw of rawItems) {
        const normalized = normalizeItem(raw, source, defaultTag);
        if (normalized) items.push(normalized);
        else skipped += 1;
      }

      return { feedUrl, items, skipped };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.warn(`[news] feed unavailable (${feedUrl}): ${message}`);
      errors.push(`${feedUrl}: ${message}`);
    }
  }

  throw new Error(`Could not load RSS feed:\n  ${errors.join("\n  ")}`);
}
