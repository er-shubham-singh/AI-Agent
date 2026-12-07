import { useEffect, useRef, useState } from 'react';

type Item = { id: string };

/**
 * Turns a paginated list into one growing list.
 *
 * The screens show a "load more" button, so the pages that were loaded stay
 * on screen and the next one is added to them instead of replacing them.
 * The list starts again from the first page whenever the filters change.
 *
 * `filterKey` describes everything except the page: when it changes, the
 * list is thrown away and built again.
 */
export function usePagedRows<T extends Item>(
  data: { items: T[] } | undefined,
  isPlaceholderData: boolean,
  filterKey: string,
): T[] {
  const [rows, setRows] = useState<T[]>([]);
  const state = useRef<{ key: string; items: T[] }>({ key: filterKey, items: [] });

  useEffect(() => {
    // While the next page is on its way the previous one is still on screen.
    // That is the old data, so it must not be merged in twice.
    if (!data || isPlaceholderData) return;

    const current = state.current;
    if (current.key !== filterKey) {
      // The filters changed, so the list starts again from the first page.
      state.current = { key: filterKey, items: data.items };
      setRows(data.items);
      return;
    }

    // Rows that are already on screen are refreshed with the new copy, and
    // rows that are not on screen yet are added at the end.
    const fresh = new Map(data.items.map((item) => [item.id, item]));
    const seen = new Set<string>();
    const merged: T[] = [];

    for (const item of current.items) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      merged.push(fresh.get(item.id) ?? item);
    }
    for (const item of data.items) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      merged.push(item);
    }

    if (merged.length === current.items.length) {
      // Nothing new, but the rows that are on screen may have changed.
      const changed = merged.some((item, index) => item !== current.items[index]);
      if (!changed) return;
    }

    state.current = { key: filterKey, items: merged };
    setRows(merged);
  }, [data, isPlaceholderData, filterKey]);

  return rows;
}
