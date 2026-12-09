import { useMemo, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  Activity,
  ChevronRight,
  FileSearch,
  Inbox,
  MessageSquare,
  ShieldAlert,
  Ticket,
  Workflow as WorkflowIcon,
} from 'lucide-react-native';

import { LogoMark } from '@/components/brand/Logo';
import { BarList } from '@/components/dashboard/BarList';
import { KpiCard } from '@/components/dashboard/KpiCard';
import { RunsPerDayChart } from '@/components/dashboard/RunsPerDayChart';
import { NotificationsBell } from '@/components/layout/NotificationsBell';
import { UserAvatar } from '@/components/settings/UserAvatar';
import {
  AnimatedActivityIcon,
  AnimatedChatIcon,
  AnimatedGaugeIcon,
  AnimatedInboxIcon,
  AnimatedScanIcon,
  AnimatedTicketPlusIcon,
  AnimatedWorkflowIcon,
} from '@/components/ui/AnimatedIcons';
import { AnimatedAgentOrb, AnimatedLivePulseDot } from '@/components/ui/AnimatedScene';
import { StatusBadge } from '@/components/ui/Badges';
import { Card, CardHeader } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState, ErrorState } from '@/components/ui/States';
import { useExtractions } from '@/hooks/useExtractions';
import { useRuns } from '@/hooks/useRun';
import { useTicketStats } from '@/hooks/useTicketStats';
import { useWorkflows } from '@/hooks/useWorkflows';
import { extractionStats, runStats } from '@/lib/dashboard';
import { formatDateTime, humanize } from '@/lib/format';
import { tapSelection } from '@/lib/haptics';
import { useAuth } from '@/providers/AuthProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';

type SegmentKey = 'queue' | 'activity' | 'flows';

export default function DashboardScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const { user, can } = useAuth();
  const [segment, setSegment] = useState<SegmentKey>('queue');

  const tickets = useTicketStats();
  const runs = useRuns();
  const extractions = useExtractions();
  const workflows = useWorkflows();

  const t = tickets.data ?? null;
  const r = useMemo(() => (runs.data ? runStats(runs.data) : null), [runs.data]);
  const e = useMemo(() => (extractions.data ? extractionStats(extractions.data) : null), [extractions.data]);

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

  const quickActions = [
    ...(can('tickets:create')
      ? [
          {
            label: 'New ticket',
            icon: AnimatedTicketPlusIcon,
            bg: isDark ? '#321b1f' : '#ffe5e8',
            fg: colors.brand1,
            onPress: () => router.push('/ticket/new'),
          },
        ]
      : [
          {
            label: 'Tickets',
            icon: AnimatedInboxIcon,
            bg: isDark ? '#321b1f' : '#ffe5e8',
            fg: colors.brand1,
            onPress: () => router.push('/tickets'),
          },
        ]),
    {
      label: 'Run flow',
      icon: AnimatedWorkflowIcon,
      bg: isDark ? '#16283a' : '#e0f2fe',
      fg: isDark ? '#7dd3fc' : '#0284c7',
      onPress: () => router.push('/workflows'),
    },
    {
      label: 'Scan doc',
      icon: AnimatedScanIcon,
      bg: isDark ? '#3a2c10' : '#fef3c7',
      fg: isDark ? '#fcd34d' : '#b45309',
      onPress: () => router.push('/extractions'),
    },
    {
      label: 'AI chat',
      icon: AnimatedChatIcon,
      bg: isDark ? '#14321f' : '#dcfce7',
      fg: isDark ? '#86efac' : '#15803d',
      onPress: () => router.push('/chat'),
    },
  ];

  const refreshAll = () => {
    void tickets.refetch();
    void runs.refetch();
    void extractions.refetch();
    void workflows.refetch();
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Flagship Curved Native App Header */}
      <View
        style={[
          styles.appHeader,
          {
            paddingTop: insets.top + spacing.sm,
            backgroundColor: colors.card,
            borderBottomColor: colors.border,
            shadowColor: colors.brand1,
          },
        ]}
      >
        <View style={styles.topRow}>
          <View style={styles.brandGroup}>
            <LogoMark size={32} />
            <Text style={[styles.brandText, { color: colors.foreground }]}>
              Nexora<Text style={{ color: colors.brand1 }}>.ai</Text>
            </Text>
            <View
              style={[
                styles.liveBadge,
                { backgroundColor: `${colors.chart4}18`, borderColor: `${colors.chart4}40` },
              ]}
            >
              <AnimatedLivePulseDot color={colors.chart4} size={5} />
              <Text style={[styles.liveBadgeText, { color: colors.chart4 }]}>Live</Text>
            </View>
          </View>

          <View style={styles.topRight}>
            <NotificationsBell />
            <Pressable
              onPress={() => {
                tapSelection();
                router.push('/profile');
              }}
              style={[
                styles.avatarBtn,
                { borderColor: `${colors.brand1}38` },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Open your profile"
            >
              <UserAvatar name={user?.name ?? 'User'} avatarUrl={user?.avatarUrl} size={36} />
            </Pressable>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.flex}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 84 },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={tickets.isRefetching}
            onRefresh={refreshAll}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        {/* Live Operations Pulse Hero Widget */}
        <Animated.View entering={FadeInDown.duration(360)}>
          <View
            style={[
              styles.pulseHero,
              {
                backgroundColor: colors.card,
                borderColor: `${colors.brand1}38`,
                shadowColor: colors.brand1,
              },
            ]}
          >
            <View style={styles.pulseHeroLeft}>
              <View style={[styles.eyebrowPill, { backgroundColor: colors.brandSoft }]}>
                <Text style={[styles.eyebrowText, { color: colors.brand1 }]}>
                  OPERATIONS LIVE
                </Text>
              </View>
              <Text style={[styles.pulseTitle, { color: colors.foreground }]}>
                {r && r.awaitingApproval.length > 0
                  ? `${r.awaitingApproval.length} step${r.awaitingApproval.length === 1 ? '' : 's'} waiting review`
                  : r && r.active > 0
                    ? `${r.active} agent run${r.active === 1 ? '' : 's'} active`
                    : 'Agents standing by'}
              </Text>
              <Text style={[styles.pulseSub, { color: colors.mutedForeground }]} numberOfLines={2}>
                {user?.jobTitle
                  ? `${user.jobTitle}${user.department ? ` · ${user.department}` : ''}`
                  : 'Ask the AI assistant about tickets, runs, or docs.'}
              </Text>
              <Pressable
                onPress={() => {
                  tapSelection();
                  router.push('/chat');
                }}
                style={({ pressed }) => [
                  styles.heroCta,
                  {
                    backgroundColor: colors.primary,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                <MessageSquare size={13} color={colors.primaryForeground} />
                <Text style={[styles.heroCtaText, { color: colors.primaryForeground }]}>
                  Ask AI assistant
                </Text>
              </Pressable>
            </View>

            <AnimatedAgentOrb size={86} />
          </View>
        </Animated.View>

        {/* Native Quick Action Launcher Grid */}
        <Animated.View entering={FadeInDown.delay(60).duration(360)} style={styles.launcherGrid}>
          {quickActions.map((item) => {
            const Icon = item.icon;
            return (
              <Pressable
                key={item.label}
                onPress={() => {
                  tapSelection();
                  item.onPress();
                }}
                style={({ pressed }) => [
                  styles.launcherItem,
                  pressed && { transform: [{ scale: 0.93 }] },
                ]}
              >
                <View
                  style={[
                    styles.squircle,
                    { backgroundColor: item.bg, borderColor: `${item.fg}28` },
                  ]}
                >
                  <Icon size={24} color={item.fg} />
                </View>
                <Text style={[styles.launcherLabel, { color: colors.foreground }]} numberOfLines={1}>
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </Animated.View>

        {/* Approval Alert Banner */}
        {r && r.awaitingApproval.length > 0 ? (
          <Animated.View entering={FadeInDown.delay(90).duration(360)}>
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
                  onPress={() => {
                    tapSelection();
                    router.push(`/run/${run.id}`);
                  }}
                  style={[
                    styles.approvalRow,
                    { borderColor: colors.border, backgroundColor: colors.background },
                  ]}
                >
                  <AnimatedLivePulseDot color={colors.chart3} size={7} />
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
          </Animated.View>
        ) : null}

        {/* 2x2 Bento KPI Grid */}
        <Animated.View entering={FadeInDown.delay(110).duration(360)} style={styles.kpiRow}>
          <KpiCard
            label="Open tickets"
            loading={tickets.isLoading}
            value={t?.open ?? null}
            hint={t ? `${t.urgentOpen} urgent · ${t.total} total` : undefined}
            icon={AnimatedInboxIcon}
            tone="brand"
            href="/tickets"
          />
          <KpiCard
            label="Active runs"
            loading={runs.isLoading}
            value={r?.active ?? null}
            hint={r ? `${r.awaitingApproval.length} awaiting approval` : undefined}
            icon={AnimatedActivityIcon}
            tone="sky"
            href="/runs"
          />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(150).duration(360)} style={styles.kpiRow}>
          <KpiCard
            label="Run success rate"
            loading={runs.isLoading}
            value={r?.successRate != null ? `${r.successRate}%` : null}
            hint={
              r?.avgSeconds != null ? `Avg. ${r.avgSeconds}s · ${r.total} runs` : 'No finished runs yet'
            }
            icon={AnimatedGaugeIcon}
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
        </Animated.View>

        {/* Native Segmented Overview (Queue | Activity | Flows) */}
        <Animated.View entering={FadeInDown.delay(190).duration(360)} style={styles.segmentSection}>
          <View style={[styles.segmented, { backgroundColor: colors.muted, borderColor: colors.border }]}>
            {(
              [
                { id: 'queue', label: 'Queue' },
                { id: 'activity', label: 'Activity' },
                { id: 'flows', label: 'Workflows' },
              ] as const
            ).map((tab) => {
              const active = segment === tab.id;
              return (
                <Pressable
                  key={tab.id}
                  onPress={() => {
                    tapSelection();
                    setSegment(tab.id);
                  }}
                  style={[
                    styles.segTab,
                    active && {
                      backgroundColor: colors.card,
                      shadowColor: colors.brand1,
                      shadowOpacity: 0.1,
                      shadowRadius: 6,
                      shadowOffset: { width: 0, height: 2 },
                      elevation: 2,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.segText,
                      {
                        color: active ? colors.brand1 : colors.mutedForeground,
                        fontWeight: active ? '700' : '600',
                      },
                    ]}
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {segment === 'queue' ? (
            <Animated.View key="seg-queue" entering={FadeIn.duration(220)} style={styles.segBody}>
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
                  <Skeleton height={110} />
                ) : tickets.isError ? (
                  <ErrorState message="Could not load tickets." onRetry={() => void tickets.refetch()} />
                ) : t && t.total > 0 ? (
                  <BarList data={statusBars} total={t.total} />
                ) : (
                  <EmptyState
                    icon={<Ticket size={22} color={colors.mutedForeground} />}
                    title="No tickets yet"
                    description="Once agents start triaging, every request will be sorted here."
                  />
                )}
              </Card>

              <Card>
                <CardHeader title="Priority mix" subtitle="Where the queue needs attention right now." />
                {tickets.isLoading ? (
                  <Skeleton height={90} />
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
            </Animated.View>
          ) : segment === 'activity' ? (
            <Animated.View key="seg-activity" entering={FadeIn.duration(220)} style={styles.segBody}>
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
                  <Skeleton height={140} />
                ) : r && r.perDay.length > 0 ? (
                  <RunsPerDayChart data={r.perDay} />
                ) : (
                  <EmptyState
                    icon={<Inbox size={22} color={colors.mutedForeground} />}
                    title="No runs yet"
                    description="Start a workflow and its execution history will appear here."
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
                  <Skeleton height={110} />
                ) : r && r.recent.length > 0 ? (
                  r.recent.map((run) => {
                    const done = run.steps.filter((step) => step.status === 'completed').length;
                    return (
                      <Pressable
                        key={run.id}
                        onPress={() => {
                          tapSelection();
                          router.push(`/run/${run.id}`);
                        }}
                        style={styles.recentRow}
                      >
                        <View style={[styles.recentIcon, { backgroundColor: colors.muted }]}>
                          <Activity size={14} color={colors.brand1} />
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
            </Animated.View>
          ) : (
            <Animated.View key="seg-flows" entering={FadeIn.duration(220)} style={styles.segBody}>
              <Card>
                <CardHeader
                  title="Workflows"
                  action={
                    <Pressable onPress={() => router.push('/workflows')} hitSlop={8}>
                      <Text style={[styles.link, { color: colors.primary }]}>Open</Text>
                    </Pressable>
                  }
                />
                {workflows.isLoading ? (
                  <Skeleton height={80} />
                ) : workflows.isError ? (
                  <ErrorState message="Could not load workflows." onRetry={() => void workflows.refetch()} />
                ) : (workflows.data?.length ?? 0) === 0 ? (
                  <EmptyState
                    icon={<WorkflowIcon size={22} color={colors.mutedForeground} />}
                    title="No workflows yet"
                    description="Build a playbook that chains agents, tools, and approval gates."
                  />
                ) : (
                  <View style={styles.workflowBody}>
                    <View>
                      <Text style={[styles.workflowBig, { color: colors.foreground }]}>
                        {activeWorkflows}
                      </Text>
                      <Text style={[styles.workflowSub, { color: colors.mutedForeground }]}>
                        active of {workflows.data?.length ?? 0} workflows
                      </Text>
                    </View>
                    <View style={styles.workflowStats}>
                      <View style={[styles.statBox, { backgroundColor: colors.muted }]}>
                        <Text style={[styles.statValue, { color: colors.foreground }]}>
                          {pausedWorkflows}
                        </Text>
                        <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>paused</Text>
                      </View>
                      <View style={[styles.statBox, { backgroundColor: colors.muted }]}>
                        <Text style={[styles.statValue, { color: colors.foreground }]}>
                          {draftWorkflows}
                        </Text>
                        <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>drafts</Text>
                      </View>
                    </View>
                  </View>
                )}
              </Card>

              <Pressable
                onPress={() => {
                  tapSelection();
                  router.push('/profile');
                }}
                style={[
                  styles.profileShortcut,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <UserAvatar name={user?.name ?? 'User'} avatarUrl={user?.avatarUrl} size={38} />
                <View style={styles.profileShortcutText}>
                  <Text style={[styles.recentTitle, { color: colors.foreground }]}>
                    {user?.name ?? 'Your profile'}
                  </Text>
                  <Text style={[styles.recentSub, { color: colors.mutedForeground }]}>
                    Edit profile photo, contact info &amp; skills
                  </Text>
                </View>
                <ChevronRight size={17} color={colors.mutedForeground} />
              </Pressable>
            </Animated.View>
          )}
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  appHeader: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md + 2,
    borderBottomWidth: 1,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
    gap: spacing.sm + 2,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 4,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  brandGroup: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs + 3 },
  brandText: { fontSize: 16, fontWeight: '800', letterSpacing: -0.3 },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    borderRadius: radius.full,
    borderWidth: 1,
    paddingRight: 8,
    paddingLeft: 4,
    paddingVertical: 2,
  },
  liveBadgeText: { fontSize: 10, fontWeight: '700' },
  topRight: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  avatarBtn: {
    borderRadius: radius.full,
    borderWidth: 1.5,
    padding: 1,
  },
  scrollContent: { padding: spacing.lg, gap: spacing.lg },
  pulseHero: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    borderRadius: radius['3xl'],
    borderWidth: 1,
    padding: spacing.lg,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 18,
    elevation: 3,
  },
  pulseHeroLeft: { flex: 1, gap: 6 },
  eyebrowPill: {
    alignSelf: 'flex-start',
    borderRadius: radius.full,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  eyebrowText: { fontSize: 9.5, fontWeight: '800', letterSpacing: 1.2 },
  pulseTitle: { fontSize: 17, fontWeight: '700', letterSpacing: -0.3 },
  pulseSub: { fontSize: 12, lineHeight: 17 },
  heroCta: {
    marginTop: 4,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: radius.full,
    paddingHorizontal: 13,
    paddingVertical: 7,
  },
  heroCtaText: { fontSize: 12, fontWeight: '700' },
  launcherGrid: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
  launcherItem: { flex: 1, alignItems: 'center', gap: 6 },
  squircle: {
    width: 56,
    height: 56,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  launcherLabel: { fontSize: 11.5, fontWeight: '600', textAlign: 'center' },
  kpiRow: { flexDirection: 'row', gap: spacing.md },
  link: { fontSize: 12, fontWeight: '600' },
  approvalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.xl,
    padding: spacing.md,
  },
  approvalText: { flex: 1, gap: 2 },
  approvalTitle: { fontSize: 14, fontWeight: '600' },
  approvalSub: { fontSize: 12 },
  reviewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: radius.full,
  },
  reviewText: { color: '#ffffff', fontSize: 12, fontWeight: '700' },
  segmentSection: { gap: spacing.md },
  segmented: {
    flexDirection: 'row',
    borderRadius: radius.full,
    borderWidth: 1,
    padding: 4,
  },
  segTab: {
    flex: 1,
    height: 36,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segText: { fontSize: 12.5 },
  segBody: { gap: spacing.md },
  recentRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm },
  recentIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recentText: { flex: 1, gap: 2 },
  recentTitle: { fontSize: 14, fontWeight: '600' },
  recentSub: { fontSize: 11.5 },
  workflowBody: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.lg },
  workflowBig: { fontSize: 28, fontWeight: '700', letterSpacing: -0.6 },
  workflowSub: { fontSize: 12 },
  workflowStats: { flexDirection: 'row', gap: spacing.sm },
  statBox: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: radius.xl, alignItems: 'center' },
  statValue: { fontSize: 16, fontWeight: '700' },
  statLabel: { fontSize: 10.5 },
  profileShortcut: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radius['2xl'],
    borderWidth: 1,
    padding: spacing.md,
  },
  profileShortcutText: { flex: 1, gap: 2 },
});
