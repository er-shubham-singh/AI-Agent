import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Plus, Workflow as WorkflowIcon } from 'lucide-react-native';

import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { AnimatedWorkflowIcon } from '@/components/ui/AnimatedIcons';
import { EmptyState, ErrorState } from '@/components/ui/States';
import { SkeletonList } from '@/components/ui/Skeleton';
import { StatusBadge } from '@/components/ui/Badges';
import { useWorkflows } from '@/hooks/useWorkflows';
import { formatRelative } from '@/lib/format';
import { useAuth } from '@/providers/AuthProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';
import type { Workflow } from '@/types/workflow';

export default function WorkflowsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { can } = useAuth();
  const { data, isLoading, isError, isFetching, refetch } = useWorkflows();
  const [filter, setFilter] = useState('all');

  const rows = (data ?? []).filter((workflow) => filter === 'all' || workflow.status === filter);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title="Workflows"
        subtitle="Agent playbooks & gates"
        icon={<AnimatedWorkflowIcon size={19} color={colors.brand1} />}
        actions={
          can('workflows:manage') ? (
            <Pressable
              onPress={() => router.push('/workflow/new')}
              style={[styles.newBtn, { backgroundColor: colors.primary }]}
              accessibilityRole="button"
              accessibilityLabel="New workflow"
            >
              <Plus size={18} color={colors.primaryForeground} />
            </Pressable>
          ) : null
        }
      />

      <FlatList
        data={rows}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        onRefresh={() => void refetch()}
        refreshing={isFetching && !isLoading}
        renderItem={({ item }) => (
          <WorkflowRow workflow={item} onPress={() => router.push(`/workflow/${item.id}`)} />
        )}
        ListEmptyComponent={
          isLoading ? (
            <SkeletonList count={4} />
          ) : isError ? (
            <ErrorState message="Could not load workflows." onRetry={() => void refetch()} />
          ) : (
            <EmptyState
              icon={<WorkflowIcon size={22} color={colors.mutedForeground} />}
              title="No workflows yet"
              description="Build a playbook that chains agents, tools, and approval gates."
            />
          )
        }
        ListHeaderComponent={
          <View style={styles.filters}>
            {(['all', 'active', 'paused', 'draft'] as const).map((status) => (
              <Pressable
                key={status}
                onPress={() => setFilter(status)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: filter === status ? colors.primary : colors.card,
                    borderColor: filter === status ? colors.primary : colors.border,
                  },
                ]}
                accessibilityRole="button"
                accessibilityState={{ selected: filter === status }}
              >
                <Text
                  style={[
                    styles.chipText,
                    {
                      color:
                        filter === status ? colors.primaryForeground : colors.mutedForeground,
                    },
                  ]}
                >
                  {status}
                </Text>
              </Pressable>
            ))}
          </View>
        }
      />
    </View>
  );
}

function WorkflowRow({ workflow, onPress }: { workflow: Workflow; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[styles.row, { backgroundColor: colors.card, borderColor: colors.border }]}
      accessibilityRole="button"
      accessibilityLabel={`Workflow ${workflow.name}`}
    >
      <View style={styles.rowTop}>
        <Text style={[styles.rowId, { color: colors.primary }]}>{workflow.id}</Text>
        <StatusBadge status={workflow.status} />
      </View>
      <Text style={[styles.rowName, { color: colors.foreground }]} numberOfLines={1}>
        {workflow.name}
      </Text>
      {workflow.description ? (
        <Text style={[styles.rowDescription, { color: colors.mutedForeground }]} numberOfLines={2}>
          {workflow.description}
        </Text>
      ) : null}
      <Text style={[styles.rowMeta, { color: colors.mutedForeground }]}>
        {workflow.agents.length} agent{workflow.agents.length === 1 ? '' : 's'} ·{' '}
        {workflow.type} · updated {formatRelative(workflow.updatedAt)}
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
  filters: { flexDirection: 'row', gap: spacing.sm, paddingBottom: spacing.md },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  chipText: { fontSize: 12, fontWeight: '600', textTransform: 'capitalize' },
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
  rowDescription: { fontSize: 12, lineHeight: 17 },
  rowMeta: { fontSize: 11, marginTop: 2 },
});
