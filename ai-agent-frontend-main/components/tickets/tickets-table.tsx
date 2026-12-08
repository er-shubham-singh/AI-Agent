'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { DataTable } from '@/components/shared/data-table';
import type { FilterChip } from '@/components/shared/filter-bar';
import {
  FilterDrawerTrigger,
  FilterPillStrip,
  type FilterDrawerSection,
  type QuickFilterOption,
} from '@/components/shared/table-filter-bar';
import { SuggestionChips } from '@/components/shared/suggestion-chips';
import { useTickets } from '@/hooks/useTickets';
import { Eraser, Plus } from 'lucide-react';
import {
  agents,
  rangeCutoff,
  rangeLabels,
  ticketPriorities,
  ticketRanges,
  ticketStatuses,
} from '@/types/ticket';
import { ticketColumns } from './ticket-columns';
import { TicketDrawer } from './ticket-drawer';

const EMPTY: never[] = [];
const SEARCH_DEBOUNCE_MS = 300;
const PAGE_SIZE = 10;

/** The value from the url when the server knows it, otherwise null. */
function oneOf<T extends string>(value: string | null, allowed: readonly T[]): T | null {
  return value !== null && (allowed as readonly string[]).includes(value) ? (value as T) : null;
}

export function TicketsTable() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Filters and the page live in the URL so a view can be shared and restored.
  // A value that the server does not know (a hand-edited link, or one from an
  // older release) falls back to "all" instead of being sent and rejected.
  const status = oneOf(searchParams.get('status'), ticketStatuses) ?? 'all';
  const priority = oneOf(searchParams.get('priority'), ticketPriorities) ?? 'all';
  const agent = oneOf(searchParams.get('agent'), agents) ?? 'all';
  const range = oneOf(searchParams.get('range'), ticketRanges) ?? 'all';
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
      if (!value || value === 'all' || (key === 'page' && value === '1')) params.delete(key);
      else params.set(key, value);
    }
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  // Debounced search: keep keystrokes local, push to the URL when typing pauses.
  // Refs are only touched inside effects so no prop ever closes over them.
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

  const onSearchChange = (value: string) => setSearchDraft(value);

  const clearSearch = () => {
    setSearchDraft('');
    setParams({ q: '' });
  };

  const cutoff = useMemo(() => rangeCutoff(range), [range]);
  const query = useMemo(
    () => ({
      status: status === 'all' ? undefined : status,
      priority: priority === 'all' ? undefined : priority,
      assignedAgent: agent === 'all' ? undefined : agent,
      createdAfter: cutoff ? cutoff.toISOString() : undefined,
      search: search || undefined,
      page,
      limit: PAGE_SIZE,
    }),
    [status, priority, agent, cutoff, search, page],
  );

  const { data, isLoading, isFetching, isError, refetch } = useTickets(query);
  const rows = data?.items ?? EMPTY;

  // If the page in the URL is past the end (for example, tickets were removed), step back.
  const lastPage = data?.pages;
  useEffect(() => {
    if (lastPage && page > lastPage) setParams({ page: String(lastPage) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastPage, page]);

  const secondaryChips: FilterChip[] = [];
  if (priority !== 'all')
    secondaryChips.push({
      id: 'priority',
      label: `Priority: ${priority}`,
      onRemove: () => setParams({ priority: 'all' }),
    });
  if (agent !== 'all')
    secondaryChips.push({
      id: 'agent',
      label: `Agent: ${agent}`,
      onRemove: () => setParams({ agent: 'all' }),
    });
  if (range !== 'all')
    secondaryChips.push({
      id: 'range',
      label: rangeLabels[range],
      onRemove: () => setParams({ range: 'all' }),
    });
  if (search) secondaryChips.push({ id: 'q', label: `“${search}”`, onRemove: clearSearch });

  const hasFilters =
    status !== 'all' ||
    priority !== 'all' ||
    agent !== 'all' ||
    range !== 'all' ||
    search.length > 0;

  const activeFilterCount =
    (status !== 'all' ? 1 : 0) +
    (priority !== 'all' ? 1 : 0) +
    (agent !== 'all' ? 1 : 0) +
    (range !== 'all' ? 1 : 0) +
    (search.trim() ? 1 : 0);

  const quickStatusOptions: QuickFilterOption[] = [
    { id: 'all', label: 'All' },
    ...ticketStatuses.map((s) => ({ id: s, label: s })),
  ];

  const filterSections: FilterDrawerSection[] = [
    {
      id: 'status',
      title: 'Status',
      value: status,
      options: [
        { value: 'all', label: 'All statuses' },
        ...ticketStatuses.map((s) => ({ value: s, label: s })),
      ],
    },
    {
      id: 'priority',
      title: 'Priority',
      value: priority,
      options: [
        { value: 'all', label: 'All priorities' },
        ...ticketPriorities.map((p) => ({ value: p, label: p })),
      ],
    },
    {
      id: 'agent',
      title: 'Assigned agent',
      value: agent,
      options: [
        { value: 'all', label: 'All agents' },
        ...agents.map((a) => ({ value: a, label: a })),
      ],
    },
    {
      id: 'range',
      title: 'Time range',
      value: range,
      options: ticketRanges.map((r) => ({ value: r, label: rangeLabels[r] })),
    },
  ];

  const resetAllFilters = () => {
    setSearchDraft('');
    committedSearch.current = '';
    router.replace(pathname, { scroll: false });
  };

  return (
    <>
      <DataTable
        columns={ticketColumns}
        data={rows}
        isLoading={isLoading}
        isFetching={isFetching}
        isError={isError}
        onRetry={() => refetch()}
        pageSize={PAGE_SIZE}
        serverPagination={
          data
            ? {
                page: data.page,
                pages: data.pages,
                total: data.total,
                onPageChange: (p) => setParams({ page: String(p) }),
              }
            : { page: 1, pages: 1, total: 0, onPageChange: () => {} }
        }
        searchPlaceholder="Search tickets…"
        search={searchDraft}
        onSearchChange={onSearchChange}
        emptyTitle="No tickets found"
        emptyDescription="Nothing matches right now. Clear your search or filters, or check back as new requests arrive."
        emptyAction={
          <SuggestionChips
            suggestions={[
              ...(hasFilters || searchDraft
                ? [
                    {
                      label: 'Clear search & filters',
                      icon: Eraser,
                      onClick: resetAllFilters,
                    },
                  ]
                : []),
              { label: 'New workflow', icon: Plus, href: '/workflows/new' },
            ]}
          />
        }
        onRowClick={(ticket) => setSelectedId(ticket.id)}
        toolbar={
          <FilterDrawerTrigger
            sections={filterSections}
            search={searchDraft}
            searchPlaceholder="Search tickets…"
            activeCount={activeFilterCount}
            onApply={(values, nextSearch) => {
              setSearchDraft(nextSearch);
              committedSearch.current = nextSearch;
              setParams({
                status: values.status ?? 'all',
                priority: values.priority ?? 'all',
                agent: values.agent ?? 'all',
                range: values.range ?? 'all',
                q: nextSearch,
              });
            }}
            onReset={resetAllFilters}
          />
        }
        quickFilters={
          <FilterPillStrip
            options={quickStatusOptions}
            value={status}
            onChange={(nextStatus) => setParams({ status: nextStatus })}
            chips={secondaryChips}
          />
        }
      />
      <TicketDrawer ticketId={selectedId} onClose={() => setSelectedId(null)} />
    </>
  );
}