'use client';

import { useState } from 'react';
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type Column,
  type ColumnDef,
  type SortingState,
} from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ChevronsUpDown, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { EmptyState } from './empty-state';
import { ErrorState } from './error-state';
import { TableSkeleton } from './table-skeleton';

// Module-level constant: a fresh [] on every render would make the table re-render endlessly.
const EMPTY: never[] = [];

/** Use when the server does the paging and the searching, so the data is only one page. */
export type ServerPagination = {
  page: number; // 1-based
  pages: number;
  total: number;
  onPageChange: (page: number) => void;
};

type DataTableProps<TData, TValue> = {
  columns: ColumnDef<TData, TValue>[];
  data?: TData[];
  isLoading?: boolean;
  /** True while new data loads but old rows are still shown (for example, changing page). */
  isFetching?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  searchPlaceholder?: string;
  /** Controlled search text — pass together with `onSearchChange` (e.g. to sync to the URL). */
  search?: string;
  onSearchChange?: (value: string) => void;
  emptyTitle?: string;
  emptyDescription?: string;
  /** Extra content inside the empty state — e.g. suggestion chips. */
  emptyAction?: React.ReactNode;
  pageSize?: number;
  /** Server-side mode: the table shows the rows it is given and never filters or pages them itself. */
  serverPagination?: ServerPagination;
  toolbar?: React.ReactNode; // extra controls rendered alongside the search bar (e.g. Filters drawer trigger)
  quickFilters?: React.ReactNode; // horizontal pill strip rendered directly under the search row
  onRowClick?: (row: TData) => void;
};

export function DataTable<TData, TValue>({
  columns,
  data = EMPTY,
  isLoading,
  isFetching,
  isError,
  onRetry,
  searchPlaceholder = 'Search…',
  search,
  onSearchChange,
  emptyTitle = 'No results',
  emptyDescription = 'Try changing your search or filters.',
  emptyAction,
  pageSize = 10,
  serverPagination,
  toolbar,
  quickFilters,
  onRowClick,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [internalSearch, setInternalSearch] = useState('');
  const isControlled = search !== undefined && onSearchChange !== undefined;
  const globalFilter = isControlled ? search : internalSearch;
  const setGlobalFilter = (value: string) =>
    isControlled ? onSearchChange(value) : setInternalSearch(value);

  // TanStack Table returns unmemoizable functions; the React Compiler skips this component, which is fine.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      globalFilter,
      ...(serverPagination
        ? { pagination: { pageIndex: serverPagination.page - 1, pageSize } }
        : {}),
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    manualPagination: !!serverPagination,
    manualFiltering: !!serverPagination,
    pageCount: serverPagination?.pages,
    getCoreRowModel: getCoreRowModel(),
    // Sorting always works on the rows currently shown (on one page in server mode).
    getSortedRowModel: getSortedRowModel(),
    ...(serverPagination
      ? {}
      : {
          getFilteredRowModel: getFilteredRowModel(),
          getPaginationRowModel: getPaginationRowModel(),
          initialState: { pagination: { pageSize } },
        }),
  });

  const rows = table.getRowModel().rows;

  const resultCount = serverPagination
    ? serverPagination.total
    : table.getFilteredRowModel().rows.length;
  const currentPage = serverPagination
    ? serverPagination.page
    : table.getState().pagination.pageIndex + 1;
  const pageCount = serverPagination ? serverPagination.pages : table.getPageCount();
  const canPrevious = serverPagination ? serverPagination.page > 1 : table.getCanPreviousPage();
  const canNext = serverPagination
    ? serverPagination.page < serverPagination.pages
    : table.getCanNextPage();
  const goPrevious = () =>
    serverPagination ? serverPagination.onPageChange(serverPagination.page - 1) : table.previousPage();
  const goNext = () =>
    serverPagination ? serverPagination.onPageChange(serverPagination.page + 1) : table.nextPage();

  return (
    <div className="space-y-4">
      {/* The search box and filters stay pinned while the list scrolls, so they
          are always reachable without scrolling back up. */}
      <div className="sticky top-0 z-20 -mx-4 space-y-2.5 bg-background/90 px-4 py-2.5 backdrop-blur-md md:-mx-6 md:px-6">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-brand-1" />
            <input
              type="text"
              value={globalFilter}
              onChange={(e) => setGlobalFilter(e.target.value)}
              placeholder={searchPlaceholder}
              aria-label="Search table"
              className="glass-card h-10 w-full rounded-full pr-9 pl-10 text-xs text-foreground placeholder:text-muted-foreground focus:border-brand-1/50 focus:ring-2 focus:ring-brand-1/20 focus:outline-none sm:text-sm"
            />
            {globalFilter && (
              <button
                type="button"
                onClick={() => setGlobalFilter('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-0.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
            {!isLoading && (
              <span className="text-xs text-muted-foreground tabular-nums">
                Showing <span className="font-semibold text-foreground">{rows.length}</span> of{' '}
                {resultCount}
              </span>
            )}
            {toolbar}
          </div>
        </div>

        {quickFilters}
      </div>

      <div
        className={cn(
          'glass-card overflow-hidden rounded-2xl transition-opacity',
          isFetching && !isLoading && 'opacity-60',
        )}
        aria-busy={isFetching ? true : undefined}
      >
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((group) => (
              <TableRow key={group.id}>
                {group.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>

          {isLoading ? (
            <TableSkeleton columns={columns.length} />
          ) : (
            <TableBody>
              {rows.length > 0 &&
                rows.map((row) => (
                  <TableRow
                    key={row.id}
                    onClick={onRowClick ? () => onRowClick(row.original) : undefined}
                    className={onRowClick ? 'cursor-pointer' : undefined}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
            </TableBody>
          )}
        </Table>

        {!isLoading && isError && <ErrorState message="Could not load data." onRetry={onRetry} />}
        {!isLoading && !isError && rows.length === 0 && (
          <EmptyState title={emptyTitle} description={emptyDescription}>
            {emptyAction}
          </EmptyState>
        )}
      </div>

      {/* On a phone the buttons drop onto their own row and sit on the left,
          so they stay clear of the floating assistant button. */}
      <div className="flex flex-col gap-3 pb-1 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <span>
          {resultCount} {resultCount === 1 ? 'result' : 'results'}
        </span>
        <div className="flex items-center gap-2">
          <span>
            Page {currentPage} of {Math.max(pageCount, 1)}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={goPrevious}
            disabled={!canPrevious}
            className="rounded-full"
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={goNext}
            disabled={!canNext}
            className="rounded-full"
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}

/** Use inside a column's `header` to make it sortable. */
export function SortableHeader<TData, TValue>({
  column,
  title,
}: {
  column: Column<TData, TValue>;
  title: string;
}) {
  const sorted = column.getIsSorted();
  return (
    <Button
      variant="ghost"
      size="sm"
      className="-ml-3"
      onClick={() => column.toggleSorting(sorted === 'asc')}
    >
      {title}
      {sorted === 'asc' ? (
        <ArrowUp className="ml-1 size-3.5" />
      ) : sorted === 'desc' ? (
        <ArrowDown className="ml-1 size-3.5" />
      ) : (
        <ChevronsUpDown className="ml-1 size-3.5 opacity-50" />
      )}
    </Button>
  );
}