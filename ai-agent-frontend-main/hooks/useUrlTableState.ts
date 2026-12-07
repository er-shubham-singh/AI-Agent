import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

const SEARCH_DEBOUNCE_MS = 300;

/**
 * Search (?q) and page (?page) kept in the URL, so a view can be shared and restored.
 * Typing is debounced, and changing the search always goes back to page 1.
 */
export function useUrlTableState() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const search = searchParams.get('q') ?? '';
  const page = Math.max(1, Number(searchParams.get('page')) || 1);
  // The url as it is right now. When it changes the pending search is applied
  // to the new url, so a filter or a page that changed in the meantime is not
  // thrown away.
  const urlSignature = searchParams.toString();

  const setParams = (updates: Record<string, string>) => {
    const params = new URLSearchParams(searchParams.toString());
    // Any change other than the page itself starts again from page 1.
    if (!('page' in updates)) params.delete('page');
    for (const [key, value] of Object.entries(updates)) {
      if (!value || (key === 'page' && value === '1')) params.delete(key);
      else params.set(key, value);
    }
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  // Keep keystrokes local and push to the URL when typing pauses.
  const [searchDraft, setSearchDraft] = useState(search);
  const committedSearch = useRef(search);

  useEffect(() => {
    if (search === committedSearch.current) return;
    committedSearch.current = search;
    setSearchDraft(search);
  }, [search]);

  useEffect(() => {
    if (searchDraft === committedSearch.current) return;
    const timer = setTimeout(() => {
      committedSearch.current = searchDraft;
      setParams({ q: searchDraft });
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
    // The url is part of the dependencies, so a filter that changes while the
    // search is pending is kept when the search is pushed to the url.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchDraft, search, urlSignature]);

  return {
    search,
    searchDraft,
    setSearchDraft,
    page,
    setPage: (next: number) => setParams({ page: String(next) }),
  };
}
