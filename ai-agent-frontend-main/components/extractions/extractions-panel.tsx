'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { DataTable, SortableHeader } from '@/components/shared/data-table';
import { StatusBadge } from '@/components/shared/status-badge';
import { useExtractionsPage, useUploadExtraction } from '@/hooks/useExtractions';
import { useUrlTableState } from '@/hooks/useUrlTableState';
import { useAuth } from '@/providers/auth-provider';
import type { ExtractionJob } from '@/types/extraction';
import { UploadDropzone } from './upload-dropzone';

const PAGE_SIZE = 10;

export const formatBytes = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${Math.round(bytes / 1024)} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

const columns: ColumnDef<ExtractionJob>[] = [
  { accessorKey: 'id', header: 'Job' },
  {
    accessorKey: 'fileName',
    header: ({ column }) => <SortableHeader column={column} title="File" />,
  },
  {
    accessorKey: 'fileSize',
    header: 'Size',
    cell: ({ row }) => formatBytes(row.original.fileSize),
  },
  {
    accessorKey: 'status',
    header: ({ column }) => <SortableHeader column={column} title="Status" />,
    cell: ({ row }) => <StatusBadge status={row.original.status} />,
  },
  {
    id: 'fields',
    header: 'Fields',
    cell: ({ row }) => (row.original.fields.length > 0 ? row.original.fields.length : '—'),
  },
  {
    accessorKey: 'createdAt',
    header: ({ column }) => <SortableHeader column={column} title="Uploaded" />,
    cell: ({ row }) => new Date(row.original.createdAt).toLocaleString('en-IN'),
  },
];

export function ExtractionsPanel() {
  const router = useRouter();
  const { can } = useAuth();
  const upload = useUploadExtraction();
  const { search, searchDraft, setSearchDraft, page, setPage } = useUrlTableState();

  const { data, isLoading, isFetching, isError, refetch } = useExtractionsPage({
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
    <div className="space-y-6">
      {can('extractions:upload') ? (
        <UploadDropzone onFile={(file) => upload.mutate(file)} uploading={upload.isPending} />
      ) : (
        <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
          Your role can view extraction results but not upload documents.
        </p>
      )}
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
        searchPlaceholder="Search jobs…"
        search={searchDraft}
        onSearchChange={setSearchDraft}
        emptyTitle={search ? 'No jobs found' : 'No extraction jobs yet'}
        emptyDescription={
          search
            ? 'No job matches that search. Try a file name or a job id like EXT-003.'
            : can('extractions:upload')
              ? 'Upload a document to start.'
              : 'No documents have been processed yet.'
        }
        onRowClick={(job) => router.push(`/extractions/${job.id}`)}
      />
    </div>
  );
}