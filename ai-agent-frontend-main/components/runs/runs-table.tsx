'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { DataTable, SortableHeader } from '@/components/shared/data-table';
import { StatusBadge } from '@/components/shared/status-badge';
import { SuggestionChips } from '@/components/shared/suggestion-chips';
import { useRunsPage } from '@/hooks/useRun';
import { useUrlTableState } from '@/hooks/useUrlTableState';
import type { Run } from '@/types/run';
import { Workflow } from 'lucide-react';

const PAGE_SIZE = 10;

function formatDuration(run: Run) {
  if (!run.finishedAt) return '—';
  const seconds = Math.round(
    (new Date(run.finishedAt).getTime() - new Date(run.startedAt).getTime()) / 1000,
  );
  return `${seconds}s`;
}

const columns: ColumnDef<Run>[] = [
  {
    accessorKey: 'id',
    header: 'Run',
    cell: ({ row }) => (
      <Link
        href={`/runs/${row.original.id}`}
        className="font-medium underline-offset-4 hover:underline"
        onClick={(e) => e.stopPropagation()}
      >
        {row.original.id}
      </Link>
    ),
  },
  {
    accessorKey: 'workflowName',
    header: ({ column }) => <SortableHeader column={column} title="Workflow" />,
  },
  {
    accessorKey: 'status',
    header: ({ column }) => <SortableHeader column={column} title="Status" />,
    cell: ({ row }) => <StatusBadge status={row.original.status} />,
  },
  {
    id: 'progress',
    header: 'Steps',
    cell: ({ row }) => {
      const done = row.original.steps.filter((s) => s.status === 'completed').length;
      return `${done} / ${row.original.steps.length}`;
    },
  },
  {
    accessorKey: 'startedAt',
    header: ({ column }) => <SortableHeader column={column} title="Started" />,
    cell: ({ row }) => new Date(row.original.startedAt).toLocaleString('en-IN'),
  },
  {
    id: 'duration',
    header: 'Duration',
    cell: ({ row }) => formatDuration(row.original),
  },
];

export function RunsTable() {
  const router = useRouter();
  const { search, searchDraft, setSearchDraft, page, setPage } = useUrlTableState();

  const { data, isLoading, isFetching, isError, refetch } = useRunsPage({
    search: search || undefined,
    page,
    limit: PAGE_SIZE,
  });

  // If the page in the URL is past the end, step back to the last page.
  const lastPage = data?.pages;
  useEffect(() => {
    if (lastPage && page > lastPage) setPage(lastPage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastPage, page]);

  return (
    <DataTable
      columns={columns}
      data={data?.items}
      isLoading={isLoading}
      isFetching={isFetching}
      isError={isError}
      onRetry={() => refetch()}
      pageSize={PAGE_SIZE}
      serverPagination={
        data
          ? { page: data.page, pages: data.pages, total: data.total, onPageChange: setPage }
          : { page: 1, pages: 1, total: 0, onPageChange: () => {} }
      }
      searchPlaceholder="Search runs…"
      search={searchDraft}
      onSearchChange={setSearchDraft}
      emptyTitle={search ? 'No runs found' : 'No runs yet'}
      emptyDescription={
        search ? 'No run matches that search. Try a different word.' : 'Run a workflow and it will appear here.'
      }
      emptyAction={
        <SuggestionChips
          suggestions={[{ label: 'Browse workflows', icon: Workflow, href: '/workflows' }]}
        />
      }
      onRowClick={(run) => router.push(`/runs/${run.id}`)}
    />
  );
}