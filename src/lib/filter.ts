import type { RssFeedItem } from "../types.ts";

interface FeedFilter {
  exclude?: RegExp;
  include?: RegExp;
}

// Compile optional title filters; empty patterns disable their side.
const compileFilter = (
  includePattern: string,
  excludePattern: string
): FeedFilter | undefined => {
  const include =
    includePattern.length > 0 ? new RegExp(includePattern, "iu") : undefined;
  const exclude =
    excludePattern.length > 0 ? new RegExp(excludePattern, "iu") : undefined;

  if (!(include || exclude)) {
    return undefined;
  }

  return { exclude, include };
};

// Apply optional title filters; include must match, exclude always wins.
const filterItems = (
  items: RssFeedItem[],
  filter: FeedFilter | undefined
): RssFeedItem[] => {
  if (!filter) {
    return items;
  }

  return items.filter((item) => {
    const title = item.title ?? "";

    if (filter.include && !filter.include.test(title)) {
      return false;
    }

    return !filter.exclude?.test(title);
  });
};

export { compileFilter, filterItems };
