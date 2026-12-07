import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Activity,
  ArrowRight,
  FileSearch,
  Inbox,
  Play,
  ShieldAlert,
  Ticket,
  TrendingUp,
  UploadCloud,
  Workflow as WorkflowIcon,
} from 'lucide-react-native';

import { BarList } from '@/components/dashboard/BarList';
import { KpiCard } from '@/components/dashboard/KpiCard';
import { RunsPerDayChart } from '@/components/dashboard/RunsPerDayChart';
import { Card, CardHeader } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/Badges';
import { EmptyState, ErrorState } from '@/components/ui/States';
import { Skeleton } from '@/components/ui/Skeleton';
import { Screen } from '@/components/ui/Screen';
import { useExtractions } from '@/hooks/useExtractions';
import { useRuns } from '@/hooks/useRun';
import { useTicketStats } from '@/hooks/useTicketStats';
import { useWorkflows } from '@/hooks/useWorkflows';
import { extractionStats, runStats } from '@/lib/dashboard';
import { formatDateTime, formatLongDate, humanize } from '@/lib/format';
import { useAuth } from '@/providers/AuthProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';

function greetingFor(hour: number) {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function DashboardScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { user, can } = useAuth();

  const tickets = useTicketStats();
  const runs = useRuns();
  const extractions = useExtractions();
  const workflows = useWorkflows();

  const t = tickets.data ?? null;
  const r = useMemo(() => (runs.data ? runStats(runs.data) : null), [runs.data]);
  const e = useMemo(() => (extractions.data ? extractionStats(extractions.data) : null), [extractions.data]);

  const now = new Date();
  const firstName = user?.name.split(' ')[0] ?? '';

  const statusBars = useMemo(
    () =>
      (t?.byStatus ?? []).map((entry, index) => ({
        label: humanize(entry.status),
        value: entry.count,
        color: [colors.chart1, colors.chart3, colors.destructive, colors.chart4, colors.mutedForeground][
          index % 5
        ],
      })),
    [t, colors],
  );

  const priorityBars = useMemo(
    () =>
      (t?.byPriority ?? []).map((entry) => ({
        label: humanize(entry.priority),
        value: entry.count,
        color:
          entry.priority === 'urgent'
            ? colors.destructive
            : entry.priority === 'high'
              ? colors.chart3
              : entry.priority === 'medium'
                ? colors.chart2
                : colors.mutedForeground,
      })),
    [t, colors],
  );

  const activeWorkflows = workflows.data?.filter((w) => w.status === 'active').length ?? 0;
  const pausedWorkflows = workflows.data?.filter((w) => w.status === 'paused').length ?? 0;
  const draftWorkflows = workflows.data?.filter((w) => w.status === 'draft').length ?? 0;

  return (
    <Screen
      title={`${greetingFor(now.getHours())}, ${firstName}`}
      subtitle={formatLongDate(now)}
      onRefresh={() => {
        void tickets.refetch();
        void runs.refetch();
        void extractions.refetch();
        void workflows.refetch();
      }}
      refreshing={tickets.isRefetching}
      headerAccessory={
        <View style={[styles.statusStrip, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.dot, { backgroundColor: colors.chart4 }]} />
          <Text style={[styles.statusText, { color: colors.mutedForeground }]}>Agents ready</Text>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <Text style={[styles.statusText, { color: colors.mutedForeground }]}>
            {humanize(user?.role ?? 'viewer')} access
          </Text>
        </View>
      }
    >
      <View style={styles.kpiRow}>
        <KpiCard
          label="Open tickets"
          loading={tickets.isLoading}
          value={t?.open ?? null}
          hint={t ? `${t.urgentOpen} urgent · ${t.total} total` : undefined}
          icon={Ticket}
          tone="brand"
          href="/tickets"
        />
        <KpiCard
          label="Active runs"
          loading={runs.isLoading}
          value={r?.active ?? null}
          hint={r ? `${r.awaitingApproval.length} awaiting approval` : undefined}
          icon={Activity}
          tone="sky"
          href="/runs"
        />
      </View>

      <View style={styles.kpiRow}>
        <KpiCard
          label="Run success rate"
          loading={runs.isLoading}
          value={r?.successRate != null ? `${r.successRate}%` : null}
          hint={
            r?.avgSeconds != null ? `Avg. ${r.avgSeconds}s · ${r.total} runs` : 'No finished runs yet'
          }
          icon={TrendingUp}
          tone="emerald"
          href="/runs"
        />
        <KpiCard
          label="Documents extracted"
          loading={extractions.isLoading}
          value={e?.completed ?? null}
          hint={e ? `${e.fieldsExtracted} fields · ${e.inProgress} processing` : undefined}
          icon={FileSearch}
          tone="amber"
          href="/extractions"
        />
      </View>

      {r && r.awaitingApproval.length > 0 ? (
        <Card style={{ borderColor: `${colors.chart3}66` }}>
          <CardHeader
            title="Needs your approval"
            subtitle="A run is paused on a step that changes customer data."
            action={
              <Pressable onPress={() => router.push('/runs')} hitSlop={8}>
                <Text style={[styles.link, { color: colors.primary }]}>All runs</Text>
              </Pressable>
            }
          />
          {r.awaitingApproval.map((run) => (
            <Pressable
              key={run.id}
              onPress={() => router.push(`/run/${run.id}`)}
              style={[styles.approvalRow, { borderColor: colors.border, backgroundColor: colors.background }]}
            >
              <View style={styles.approvalText}>
                <Text style={[styles.approvalTitle, { color: colors.foreground }]} numberOfLines={1}>
                  {run.workflowName}
                </Text>
                <Text style={[styles.approvalSub, { color: colors.mutedForeground }]} numberOfLines={1}>
                  {run.id} · waiting on a risky step
                </Text>
              </View>
              <View style={[styles.reviewBtn, { backgroundColor: colors.chart3 }]}>
                <ShieldAlert size={13} color="#ffffff" />
                <Text style={styles.reviewText}>Review</Text>
              </View>
            </Pressable>
          ))}
        </Card>
      ) : null}

      <Card>
        <CardHeader
          title="Tickets by status"
          subtitle="Every request currently in the support queue."
          action={
            <Pressable onPress={() => router.push('/tickets')} hitSlop={8}>
              <Text style={[styles.link, { color: colors.primary }]}>View all</Text>
            </Pressable>
          }
        />
        {tickets.isLoading ? (
          <Skeleton height={120} />
        ) : tickets.isError ? (
          <ErrorState message="Could not load tickets." onRetry={() => void tickets.refetch()} />
        ) : t && t.total > 0 ? (
          <BarList data={statusBars} total={t.total} />
        ) : (
          <EmptyState
            icon={<Ticket size={22} color={colors.mutedForeground} />}
            title="No tickets yet"
            description="Once agents start triaging, every request will be sorted here by status."
          />
        )}
      </Card>

      <Card>
        <CardHeader
          title="Runs per day"
          subtitle="Completed, in-progress, and failed workflow runs."
          action={
            <Pressable onPress={() => router.push('/runs')} hitSlop={8}>
              <Text style={[styles.link, { color: colors.primary }]}>History</Text>
            </Pressable>
          }
        />
        {runs.isLoading ? (
          <Skeleton height={150} />
        ) : r && r.perDay.length > 0 ? (
          <RunsPerDayChart data={r.perDay} />
        ) : (
          <EmptyState
            icon={<Inbox size={22} color={colors.mutedForeground} />}
            title="No runs yet"
            description="Start a workflow and its execution history will appear here."
            action={
              can('workflows:run') ? (
                <Pressable onPress={() => router.push('/workflows')}>
                  <Text style={[styles.link, { color: colors.primary }]}>Go to workflows</Text>
                </Pressable>
              ) : undefined
            }
          />
        )}
      </Card>

      <Card>
        <CardHeader title="Priority mix" subtitle="Where the queue needs attention right now." />
        {tickets.isLoading ? (
          <Skeleton height={100} />
        ) : tickets.isError ? (
          <ErrorState message="Could not load tickets." onRetry={() => void tickets.refetch()} />
        ) : t && t.total > 0 ? (
          <BarList data={priorityBars} total={t.total} />
        ) : (
          <EmptyState
            icon={<Ticket size={22} color={colors.mutedForeground} />}
            title="No priority data yet"
          />
        )}
      </Card>

      <Card>
        <CardHeader
          title="Recent runs"
          action={
            <Pressable onPress={() => router.push('/runs')} hitSlop={8}>
              <Text style={[styles.link, { color: colors.primary }]}>View all</Text>
            </Pressable>
          }
        />
        {runs.isLoading ? (
          <Skeleton height={120} />
        ) : r && r.recent.length > 0 ? (
          r.recent.map((run) => {
            const done = run.steps.filter((step) => step.status === 'completed').length;
            return (
              <Pressable
                key={run.id}
                onPress={() => router.push(`/run/${run.id}`)}
                style={styles.recentRow}
              >
                <View style={[styles.recentIcon, { backgroundColor: colors.muted }]}>
                  <Activity size={14} color={colors.mutedForeground} />
                </View>
                <View style={styles.recentText}>
                  <Text style={[styles.recentTitle, { color: colors.foreground }]} numberOfLines={1}>
                    {run.workflowName}
                  </Text>
                  <Text style={[styles.recentSub, { color: colors.mutedForeground }]} numberOfLines={1}>
                    {run.id} · {done}/{run.steps.length} steps · {formatDateTime(run.startedAt)}
                  </Text>
                </View>
                <StatusBadge status={run.status} />
              </Pressable>
            );
          })
        ) : (
          <EmptyState
            icon={<Inbox size={22} color={colors.mutedForeground} />}
            title="No runs yet"
            description="Start a workflow and its execution history will appear here."
          />
        )}
      </Card>

      <Card>
        <CardHeader title="Workflows" />
        {workflows.isLoading ? (
          <Skeleton height={80} />
        ) : workflows.isError ? (
          <ErrorState message="Could not load workflows." onRetry={() => void workflows.refetch()} />
        ) : (workflows.data?.length ?? 0) === 0 ? (
          <EmptyState
            icon={<WorkflowIcon size={22} color={colors.mutedForeground} />}
            title="No workflows yet"
            description="Build a playbook that chains agents, tools, and approval gates."
            action={
              <Pressable onPress={() => router.push('/workflows')}>
                <Text style={[styles.link, { color: colors.primary }]}>Go to workflows</Text>
              </Pressable>
            }
          />
        ) : (
          <View style={styles.workflowBody}>
            <View>
              <Text style={[styles.workflowBig, { color: colors.foreground }]}>{activeWorkflows}</Text>
              <Text style={[styles.workflowSub, { color: colors.mutedForeground }]}>
                active of {workflows.data?.length ?? 0} workflows
              </Text>
            </View>
            <View style={styles.workflowStats}>
              <View style={[styles.statBox, { backgroundColor: colors.muted }]}>
                <Text style={[styles.statValue, { color: colors.foreground }]}>{pausedWorkflows}</Text>
                <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>paused</Text>
              </View>
              <View style={[styles.statBox, { backgroundColor: colors.muted }]}>
                <Text style={[styles.statValue, { color: colors.foreground }]}>{draftWorkflows}</Text>
                <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>drafts</Text>
              </View>
            </View>
          </View>
        )}
      </Card>

      <View style={styles.actions}>
        {can('workflows:run') ? (
          <Pressable
            onPress={() => router.push('/workflows')}
            style={[styles.actionBtn, { backgroundColor: colors.primary }]}
          >
            <Play size={15} color={colors.primaryForeground} />
            <Text style={[styles.actionText, { color: colors.primaryForeground }]}>Run a workflow</Text>
          </Pressable>
        ) : null}
        {can('extractions:upload') ? (
          <Pressable
            onPress={() => router.push('/extractions')}
            style={[styles.actionBtn, { borderColor: colors.border, backgroundColor: colors.card }]}
          >
            <UploadCloud size={15} color={colors.foreground} />
            <Text style={[styles.actionText, { color: colors.foreground }]}>Upload document</Text>
          </Pressable>
        ) : null}
        <Pressable
          onPress={() => router.push('/tickets')}
          style={[styles.actionBtn, { borderColor: colors.border, backgroundColor: colors.card }]}
        >
          <Ticket size={15} color={colors.foreground} />
          <Text style={[styles.actionText, { color: colors.foreground }]}>View tickets</Text>
          <ArrowRight size={14} color={colors.mutedForeground} />
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  statusStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    alignSelf: 'flex-start',
  },
  dot: { width: 6, height: 6, borderRadius: radius.full },
  statusText: { fontSize: 11, fontWeight: '500' },
  divider: { width: StyleSheet.hairlineWidth, height: 12 },
  kpiRow: { flexDirection: 'row', gap: spacing.md },
  link: { fontSize: 12, fontWeight: '600' },
  approvalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  approvalText: { flex: 1, gap: 2 },
  approvalTitle: { fontSize: 14, fontWeight: '600' },
  approvalSub: { fontSize: 12 },
  reviewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.sm,
  },
  reviewText: { color: '#ffffff', fontSize: 12, fontWeight: '600' },
  recentRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm },
  recentIcon: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recentText: { flex: 1, gap: 2 },
  recentTitle: { fontSize: 14, fontWeight: '500' },
  recentSub: { fontSize: 11 },
  workflowBody: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.lg },
  workflowBig: { fontSize: 28, fontWeight: '700', letterSpacing: -0.6 },
  workflowSub: { fontSize: 12 },
  workflowStats: { flexDirection: 'row', gap: spacing.sm },
  statBox: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.sm, alignItems: 'center' },
  statValue: { fontSize: 16, fontWeight: '700' },
  statLabel: { fontSize: 10 },
  actions: { gap: spacing.sm },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: 12,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  actionText: { fontSize: 14, fontWeight: '600' },
});
