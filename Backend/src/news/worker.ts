import { prisma } from "../lib/prisma";
import { fetchNews, type NormalizedNews } from "./feed";

type Options = {
  once: boolean;
  dryRun: boolean;
};

function parseArgs(argv: string[]): Options {
  const dryRun = argv.includes("--dry-run");
  const once = argv.includes("--once") || dryRun;
  return { once, dryRun };
}

function autoPublish(): boolean {
  const raw = process.env.NEWS_AUTO_PUBLISH?.trim().toLowerCase();
  return raw !== "false" && raw !== "0" && raw !== "no";
}

function intervalMs(): number {
  const minutes = Number(process.env.NEWS_FETCH_INTERVAL_MIN ?? 15);
  const safe = Number.isFinite(minutes) && minutes > 0 ? minutes : 15;
  return safe * 60_000;
}

async function existingIds(items: NormalizedNews[]): Promise<Set<string>> {
  if (items.length === 0) return new Set();

  const source = items[0].source;
  const ids = items.map((item) => item.externalId);

  const rows = await prisma.news.findMany({
    where: { source, externalId: { in: ids } },
    select: { externalId: true },
  });

  return new Set(
    rows
      .map((row) => row.externalId)
      .filter((id): id is string => typeof id === "string"),
  );
}

function printItem(index: number, item: NormalizedNews): void {
  const date = item.publishedAt.toISOString().slice(0, 10);
  console.log(`  ${String(index + 1).padStart(2, "0")}. [${date}] ${item.title}`);
  if (item.sourceUrl) console.log(`      ${item.sourceUrl}`);
}

async function importOnce(dryRun: boolean): Promise<void> {
  const startedAt = new Date();
  console.log(
    `[news] ${startedAt.toISOString()} import started${dryRun ? " (DRY RUN)" : ""}`,
  );

  const { feedUrl, items, skipped } = await fetchNews();
  console.log(`[news] feed: ${feedUrl}`);
  console.log(`[news] received: ${items.length}, skipped: ${skipped}`);

  const known = await existingIds(items);
  const fresh = items.filter((item) => !known.has(item.externalId));
  const duplicates = items.length - fresh.length;

  console.log(`[news] new: ${fresh.length}, already in DB: ${duplicates}`);

  if (dryRun) {
    items.forEach((item, index) => printItem(index, item));
    console.log("[news] DRY RUN: 0 rows written");
    return;
  }

  if (fresh.length === 0) {
    console.log("[news] nothing to import");
    return;
  }

  const isHidden = !autoPublish();
  let created = 0;
  const errors: string[] = [];

  for (const item of fresh) {
    try {
      await prisma.news.upsert({
        where: {
          source_externalId: {
            source: item.source,
            externalId: item.externalId,
          },
        },
        create: {
          title: item.title,
          content: item.content,
          tag: item.tag,
          sourceUrl: item.sourceUrl,
          source: item.source,
          externalId: item.externalId,
          createdAt: item.publishedAt,
          isHidden,
          authorId: null,
        },
        update: {
          title: item.title,
          content: item.content,
          tag: item.tag,
          sourceUrl: item.sourceUrl,
        },
      });
      created += 1;
      printItem(created - 1, item);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      errors.push(`${item.title}: ${message}`);
      console.error(`[news] failed: ${item.title}: ${message}`);
    }
  }

  // Повторный импорт тех же новостей ничего не пишет: дедупликация
  // выполняется по уникальной паре source + externalId.

  console.log(
    `[news] done: created=${created}, errors=${errors.length}`,
  );
  if (errors.length > 0) {
    console.error(`[news] errors:\n  ${errors.join("\n  ")}`);
    process.exitCode = 1;
  }
}

async function main(): Promise<void> {
  const options = parseArgs(process.argv.slice(2));

  if (options.once) {
    try {
      await importOnce(options.dryRun);
    } catch (error) {
      console.error(
        `[news] import failed: ${error instanceof Error ? error.message : String(error)}`,
      );
      process.exitCode = 1;
    } finally {
      await prisma.$disconnect();
    }
    return;
  }

  const run = async () => {
    try {
      await importOnce(false);
    } catch (error) {
      console.error(
        `[news] import failed: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  };

  await run();

  const every = intervalMs();
  console.log(`[news] next import in ${every / 60_000} min`);
  const timer = setInterval(run, every);

  const shutdown = async (signal: string) => {
    console.log(`[news] ${signal} received, shutting down`);
    clearInterval(timer);
    await prisma.$disconnect();
    process.exit(0);
  };

  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));
}

void main();
