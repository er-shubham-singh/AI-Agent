import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { FileDown, Download, TriangleAlert } from 'lucide-react-native';
import * as Sharing from 'expo-sharing';
import { Directory, File, Paths } from 'expo-file-system';

import { DetailRow, Screen } from '@/components/ui/Screen';
import { Card, CardHeader } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/Badges';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/States';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';
import { useExtraction } from '@/hooks/useExtractions';
import { api } from '@/lib/api';
import { fieldsToCsv, fieldsToJson, shareTextFile } from '@/lib/export';
import { formatBytes, formatDateTime } from '@/lib/format';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/tokens';

const LOW_CONFIDENCE = 0.8;

export default function ExtractionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const toast = useToast();

  const { data: job, isLoading, isError, refetch } = useExtraction(id ?? null);
  const [busy, setBusy] = useState(false);

  if (isLoading) {
    return (
      <Screen title="Extraction" back>
        <Skeleton height={80} />
        <Skeleton height={160} />
      </Screen>
    );
  }

  if (isError || !job) {
    return (
      <Screen title="Extraction" back>
        <ErrorState
          title="Job not found"
          message="This job does not exist, or you do not have access to it."
          onRetry={() => void refetch()}
        />
      </Screen>
    );
  }

  const baseName = job.fileName.replace(/\.[^.]+$/, '');
  const processing = job.status === 'queued' || job.status === 'processing';

  /**
   * The original file is behind the session, so it cannot be opened with a
   * plain link. It is fetched with the API client and then handed to the
   * system share sheet.
   */
  const downloadOriginal = async () => {
    setBusy(true);
    try {
      const response = await api.get(`/extractions/${job.id}/file`, { responseType: 'arraybuffer' });
      const directory = new Directory(Paths.cache, 'exports');
      if (!directory.exists) directory.create({ intermediates: true });

      const file = new File(directory, job.fileName);
      if (file.exists) file.delete();
      await file.write(new Uint8Array(response.data as ArrayBuffer));

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(file.uri, { dialogTitle: job.fileName });
      } else {
        toast.info('Sharing is not available on this device');
      }
    } catch {
      toast.error('Could not download the original file');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen title={job.fileName} subtitle={job.id} back>
      <View style={styles.badgeRow}>
        <StatusBadge status={job.status} />
      </View>

      <Card>
        <CardHeader title="File" />
        <DetailRow label="Job ID" value={job.id} />
        <DetailRow label="Size" value={formatBytes(job.fileSize)} />
        {job.documentType ? <DetailRow label="Document type" value={job.documentType} /> : null}
        <DetailRow label="Uploaded" value={formatDateTime(job.createdAt)} />
        {job.finishedAt ? (
          <DetailRow label="Finished" value={formatDateTime(job.finishedAt)} />
        ) : null}

        {job.hasFile ? (
          <Button
            label="Original file"
            variant="outline"
            fullWidth
            onPress={() => void downloadOriginal()}
            loading={busy}
            disabled={busy}
            icon={<FileDown size={15} color={colors.foreground} />}
          />
        ) : null}
      </Card>

      {processing ? (
        <Card>
          <Text style={[styles.notice, { color: colors.mutedForeground }]}>
            {job.status === 'queued'
              ? 'Waiting in the queue…'
              : 'Reading the document…'}
          </Text>
        </Card>
      ) : null}

      {job.status === 'failed' ? (
        <Card style={{ borderColor: `${colors.destructive}66` }}>
          <View style={styles.failedRow}>
            <TriangleAlert size={16} color={colors.destructive} />
            <View style={styles.failedText}>
              <Text style={[styles.failedTitle, { color: colors.destructive }]}>
                Extraction failed
              </Text>
              <Text style={[styles.failedBody, { color: colors.mutedForeground }]}>
                {job.error ?? 'The document could not be read.'}
              </Text>
            </View>
          </View>
        </Card>
      ) : null}

      {job.status === 'completed' ? (
        <Card>
          <CardHeader
            title={`Extracted fields (${job.fields.length})`}
            subtitle="Confidence is the model's own estimate. Check important values against the original file."
          />

          <View style={styles.exportRow}>
            <Button
              label="CSV"
              variant="outline"
              size="sm"
              style={{ flex: 1 }}
              icon={<Download size={14} color={colors.foreground} />}
              onPress={() =>
                void shareTextFile(`${baseName}.csv`, fieldsToCsv(job.fields), 'text/csv')
              }
            />
            <Button
              label="JSON"
              variant="outline"
              size="sm"
              style={{ flex: 1 }}
              icon={<Download size={14} color={colors.foreground} />}
              onPress={() =>
                void shareTextFile(`${baseName}.json`, fieldsToJson(job.fields), 'application/json')
              }
            />
          </View>

          {job.fields.length === 0 ? (
            <Text style={[styles.notice, { color: colors.mutedForeground }]}>
              This document finished without any fields.
            </Text>
          ) : (
            job.fields.map((field, index) => {
              const low = field.confidence < LOW_CONFIDENCE;
              return (
                <View key={`${field.field}-${index}`} style={styles.field}>
                  <Text style={[styles.fieldName, { color: colors.foreground }]}>{field.field}</Text>
                  <Text style={[styles.fieldValue, { color: colors.mutedForeground }]}>
                    {field.value}
                  </Text>
                  <Text
                    style={[
                      styles.confidence,
                      { color: low ? colors.chart3 : colors.mutedForeground },
                    ]}
                  >
                    {Math.round(field.confidence * 100)}%{low ? ' · review' : ''}
                  </Text>
                </View>
              );
            })
          )}
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  notice: { fontSize: 13 },
  failedRow: { flexDirection: 'row', gap: spacing.md },
  failedText: { flex: 1, gap: 2 },
  failedTitle: { fontSize: 14, fontWeight: '600' },
  failedBody: { fontSize: 12, lineHeight: 18 },
  exportRow: { flexDirection: 'row', gap: spacing.sm },
  field: { gap: 3, paddingVertical: spacing.sm },
  fieldName: { fontSize: 13, fontWeight: '600' },
  fieldValue: { fontSize: 13, lineHeight: 19 },
  confidence: { fontSize: 11, fontWeight: '600' },
});
