import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import { FileSearch, UploadCloud } from 'lucide-react-native';

import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { LoadMore } from '@/components/shared/LoadMore';
import { SearchField } from '@/components/shared/SearchField';
import { StatusBadge } from '@/components/ui/Badges';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { EmptyState, ErrorState } from '@/components/ui/States';
import { SkeletonList } from '@/components/ui/Skeleton';
import { useExtractionsPage, useUploadExtraction } from '@/hooks/useExtractions';
import { usePagedRows } from '@/hooks/usePagedRows';
import { formatBytes, formatRelative } from '@/lib/format';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/components/ui/Toast';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';
import type { ExtractionJob } from '@/types/extraction';

const PAGE_SIZE = 20;

const ACCEPTED = ['application/pdf', 'image/png', 'image/jpeg'];
const MAX_BYTES = 10 * 1024 * 1024;

export default function ExtractionsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { can } = useAuth();
  const toast = useToast();
  const upload = useUploadExtraction();

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [picked, setPicked] = useState<{ uri: string; name: string; mimeType: string; size?: number } | null>(
    null,
  );

  const query = { search: search.trim() || undefined, page, limit: PAGE_SIZE };
  const { data, isLoading, isError, isFetching, isPlaceholderData, refetch } =
    useExtractionsPage(query);
  const rows = usePagedRows<ExtractionJob>(data, isPlaceholderData, search.trim());

  const pickFile = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: ACCEPTED,
      copyToCacheDirectory: true,
      multiple: false,
    });
    if (result.canceled || !result.assets?.length) return;

    const asset = result.assets[0];
    if (asset.size && asset.size > MAX_BYTES) {
      setPicked(null);
      // Without this the picker closes and nothing happens, so the file looks
      // like it was lost.
      toast.error('That file is too large (10 MB maximum).');
      return;
    }
    setPicked({
      uri: asset.uri,
      name: asset.name,
      mimeType: asset.mimeType ?? 'application/octet-stream',
      size: asset.size,
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title="Data extraction"
        subtitle="Upload documents and review extracted fields"
        back
        actions={
          can('extractions:upload') ? (
            <Pressable
              onPress={() => setUploadOpen(true)}
              style={[styles.newBtn, { backgroundColor: colors.primary }]}
              accessibilityRole="button"
              accessibilityLabel="Upload a document"
            >
              <UploadCloud size={17} color={colors.primaryForeground} />
            </Pressable>
          ) : null
        }
      />

      <View style={styles.searchRow}>
        <SearchField value={search} onChangeText={setSearch} placeholder="Search documents…" />
      </View>

      <FlatList
        data={rows}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        onRefresh={() => void refetch()}
        refreshing={isFetching && !isLoading}
        renderItem={({ item }) => (
          <ExtractionRow job={item} onPress={() => router.push(`/extraction/${item.id}`)} />
        )}
        ListEmptyComponent={
          isLoading ? (
            <SkeletonList count={4} />
          ) : isError ? (
            <ErrorState message="Could not load extraction jobs." onRetry={() => void refetch()} />
          ) : (
            <EmptyState
              icon={<FileSearch size={22} color={colors.mutedForeground} />}
              title="No documents yet"
              description="Upload a PDF and the platform will pull out the key fields for you."
            />
          )
        }
        ListFooterComponent={
          data ? (
            <View style={styles.footer}>
              <LoadMore
                page={page}
                pages={data.pages}
                total={data.total}
                loading={isFetching}
                onLoadMore={() => setPage((p) => p + 1)}
              />
            </View>
          ) : undefined
        }
      />

      <Dialog
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Upload a document"
        description="PDF, PNG or JPG. Up to 10 MB per file."
        footer={
          <>
            <Button
              label="Cancel"
              variant="outline"
              style={{ flex: 1 }}
              onPress={() => {
                setUploadOpen(false);
                setPicked(null);
              }}
            />
            <Button
              label={upload.isPending ? 'Uploading…' : 'Upload'}
              style={{ flex: 1 }}
              loading={upload.isPending}
              disabled={upload.isPending || !picked}
              onPress={() => {
                if (!picked) return;
                upload.mutate(picked, {
                  onSuccess: () => {
                    setUploadOpen(false);
                    setPicked(null);
                  },
                });
              }}
            />
          </>
        }
      >
        <Pressable
          onPress={() => void pickFile()}
          style={[styles.dropzone, { borderColor: colors.border, backgroundColor: colors.background }]}
          accessibilityRole="button"
        >
          <UploadCloud size={22} color={colors.primary} />
          <Text style={[styles.dropTitle, { color: colors.foreground }]}>
            {picked ? picked.name : 'Choose a file'}
          </Text>
          <Text style={[styles.dropSub, { color: colors.mutedForeground }]}>
            {picked ? formatBytes(picked.size) : 'Tap to browse your files'}
          </Text>
        </Pressable>
      </Dialog>
    </View>
  );
}

function ExtractionRow({ job, onPress }: { job: ExtractionJob; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[styles.row, { backgroundColor: colors.card, borderColor: colors.border }]}
      accessibilityRole="button"
      accessibilityLabel={`Extraction ${job.id}: ${job.fileName}`}
    >
      <View style={styles.rowTop}>
        <Text style={[styles.rowId, { color: colors.primary }]}>{job.id}</Text>
        <StatusBadge status={job.status} />
      </View>
      <Text style={[styles.rowName, { color: colors.foreground }]} numberOfLines={1}>
        {job.fileName}
      </Text>
      <Text style={[styles.rowMeta, { color: colors.mutedForeground }]}>
        {formatBytes(job.fileSize)}
        {job.documentType ? ` · ${job.documentType}` : ''} · {formatRelative(job.createdAt)}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  newBtn: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchRow: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  list: { padding: spacing.lg, gap: spacing.sm, paddingBottom: spacing['3xl'] },
  row: {
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.lg,
    gap: 6,
  },
  rowTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowId: { fontSize: 12, fontWeight: '700' },
  rowName: { fontSize: 15, fontWeight: '600' },
  rowMeta: { fontSize: 11 },
  footer: { paddingVertical: spacing.lg },
  dropzone: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: radius.md,
    paddingVertical: spacing.xl,
  },
  dropTitle: { fontSize: 14, fontWeight: '600' },
  dropSub: { fontSize: 12 },
});
