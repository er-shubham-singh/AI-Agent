import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import {
  CheckCircle2,
  Clock,
  ListChecks,
  ShieldAlert,
  Wrench,
  XCircle,
} from 'lucide-react-native';

import { DetailRow, Screen } from '@/components/ui/Screen';
import { Card, CardHeader } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/Badges';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ErrorState } from '@/components/ui/States';
import { Skeleton } from '@/components/ui/Skeleton';
import { RatingStars, RatingValue } from '@/components/shared/RatingStars';
import { useLocalStore } from '@/hooks/useLocalStore';
import { useRun, useRunDecision } from '@/hooks/useRun';
import { formatDateTime } from '@/lib/format';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/components/ui/Toast';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';
import type { Run, RunStep } from '@/types/run';

const RUN_RATINGS_KEY = 'agent-platform:run-ratings';

function formatDuration(run: Run) {
  if (!run.finishedAt) return 'Live';
  const seconds = Math.round(
    (new Date(run.finishedAt).getTime() - new Date(run.startedAt).getTime()) / 1000,
  );
  if (seconds < 60) return `${seconds}s`;
  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
}

export default function RunDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { can } = useAuth();
  const toast = useToast();

  const { data: run, isLoading, isError, refetch } = useRun(id ?? null);
  const decide = useRunDecision(id ?? '');
  const [rejectOpen, setRejectOpen] = useState(false);
  const [ratings, setRatings] = useLocalStore<Record<string, number>>(RUN_RATINGS_KEY, {});

  if (isLoading) {
    return (
      <Screen title="Run" back>
        <Skeleton height={90} />
        <Skeleton height={140} />
      </Screen>
    );
  }

  if (isError || !run) {
    return (
      <Screen title="Run" back>
        <ErrorState title="Run not found" message="This run may no longer exist." onRetry={() => void refetch()} />
      </Screen>
    );
  }

  const done = run.steps.filter((s) => s.status === 'completed').length;
  const percent = run.steps.length ? Math.round((done / run.steps.length) * 100) : 0;
  const live = run.status === 'running' || run.status === 'waiting_approval';
  const toolsUsed = new Set(run.steps.map((step) => step.tool).filter(Boolean)).size;

  return (
    <Screen title={run.workflowName} subtitle={run.id} back>
      <View style={styles.badgeRow}>
        <StatusBadge status={run.status} />
        {live ? (
          <View style={styles.liveRow}>
            <View style={[styles.liveDot, { backgroundColor: colors.chart4 }]} />
            <Text style={[styles.liveText, { color: colors.mutedForeground }]}>Updating live</Text>
          </View>
        ) : null}
      </View>

      <Card>
        <View style={[styles.progressTrack, { backgroundColor: colors.muted }]}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${percent}%`,
                backgroundColor: run.status === 'failed' ? colors.destructive : colors.primary,
              },
            ]}
          />
        </View>

        <View style={styles.statRow}>
          <StatBox icon={ListChecks} label="steps completed" value={`${done}/${run.steps.length}`} />
          <StatBox icon={Wrench} label="tools used" value={String(toolsUsed)} />
          <StatBox icon={Clock} label="duration" value={formatDuration(run)} />
        </View>
      </Card>

      <Card>
        <CardHeader title="Details" />
        <DetailRow label="Run ID" value={run.id} />
        {run.ticketId ? <DetailRow label="Ticket" value={run.ticketId} /> : null}
        <DetailRow label="Started" value={formatDateTime(run.startedAt)} />
        {run.finishedAt ? (
          <DetailRow label="Finished" value={formatDateTime(run.finishedAt)} />
        ) : null}
      </Card>

      <View style={styles.steps}>
        {run.steps.map((step, index) => (
          <StepCard
            key={step.id}
            step={step}
            index={index}
            isLast={index === run.steps.length - 1}
            deciding={decide.isPending}
            canDecide={can('runs:decide')}
            onApprove={() => decide.mutate('approved')}
            onReject={() => setRejectOpen(true)}
          />
        ))}
      </View>

      {run.status === 'completed' || run.status === 'failed' ? (
        <Card>
          <CardHeader
            title="Rate this run"
            subtitle="How useful was this outcome? Your rating stays on this device."
          />
          <View style={styles.ratingRow}>
            <RatingStars
              value={ratings[run.id] ?? 0}
              onChange={(value) => {
                setRatings({ ...ratings, [run.id]: value });
                toast.success(`Rated ${value} out of 5`);
              }}
            />
            <RatingValue value={ratings[run.id] ?? 0} />
          </View>
        </Card>
      ) : null}

      <ConfirmDialog
        open={rejectOpen}
        onOpenChange={setRejectOpen}
        title="Reject this step?"
        description="The run will stop here and be marked as failed."
        confirmLabel="Reject and stop"
        destructive
        loading={decide.isPending}
        onConfirm={() => decide.mutate('rejected', { onSuccess: () => setRejectOpen(false) })}
      />
    </Screen>
  );
}

function StatBox({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Clock;
  label: string;
  value: string;
}) {
  const { colors } = useTheme();
  return (
    <View style={[styles.statBox, { backgroundColor: colors.muted }]}>
      <View style={styles.statValueRow}>
        <Icon size={12} color={colors.brand1} />
        <Text style={[styles.statValue, { color: colors.foreground }]}>{value}</Text>
      </View>
      <Text style={[styles.statLabel, { color: colors.mutedForeground }]} numberOfLines={2}>
        {label}
      </Text>
    </View>
  );
}

function StepCard({
  step,
  index,
  isLast,
  deciding,
  canDecide,
  onApprove,
  onReject,
}: {
  step: RunStep;
  index: number;
  isLast: boolean;
  deciding: boolean;
  canDecide: boolean;
  onApprove: () => void;
  onReject: () => void;
}) {
  const { colors } = useTheme();

  const tone =
    step.status === 'completed'
      ? { bg: `${colors.chart4}1f`, fg: colors.chart4 }
      : step.status === 'failed'
        ? { bg: `${colors.destructive}1f`, fg: colors.destructive }
        : step.status === 'waiting_approval'
          ? { bg: `${colors.chart3}26`, fg: colors.chart3 }
          : step.status === 'running'
            ? { bg: `${colors.chart1}1f`, fg: colors.primary }
            : { bg: colors.muted, fg: colors.mutedForeground };

  return (
    <View style={styles.stepRow}>
      <View style={styles.stepRail}>
        <View style={[styles.stepIcon, { backgroundColor: tone.bg }]}>
          {step.status === 'completed' ? (
            <CheckCircle2 size={16} color={tone.fg} />
          ) : step.status === 'failed' ? (
            <XCircle size={16} color={tone.fg} />
          ) : step.status === 'waiting_approval' ? (
            <ShieldAlert size={16} color={tone.fg} />
          ) : step.status === 'running' ? (
            <Clock size={16} color={tone.fg} />
          ) : (
            <Text style={[styles.stepIndex, { color: tone.fg }]}>{index + 1}</Text>
          )}
        </View>
        {!isLast ? <View style={[styles.stepLine, { backgroundColor: colors.border }]} /> : null}
      </View>

      <Card style={styles.stepCard}>
        <View style={styles.stepHeader}>
          <Text style={[styles.stepAgent, { color: colors.foreground }]}>
            {step.agent} agent
          </Text>
          <View style={styles.stepMeta}>
            {step.durationMs !== undefined ? (
              <Text style={[styles.stepDuration, { color: colors.mutedForeground }]}>
                {(step.durationMs / 1000).toFixed(1)}s
              </Text>
            ) : null}
            <StatusBadge status={step.status} />
          </View>
        </View>

        <Text style={[styles.stepAction, { color: colors.mutedForeground }]}>{step.action}</Text>

        <View style={styles.chipRow}>
          {step.tool ? (
            <View style={[styles.chip, { backgroundColor: colors.muted }]}>
              <Wrench size={10} color={colors.brand1} />
              <Text style={[styles.chipText, { color: colors.mutedForeground }]}>{step.tool}</Text>
            </View>
          ) : null}
          {step.requiresApproval ? (
            <View style={[styles.chip, { backgroundColor: `${colors.chart3}26` }]}>
              <ShieldAlert size={10} color={colors.chart3} />
              <Text style={[styles.chipText, { color: colors.chart3 }]}>Approval gate</Text>
            </View>
          ) : null}
          {step.approval ? (
            <View
              style={[
                styles.chip,
                {
                  backgroundColor:
                    step.approval === 'approved' ? `${colors.chart4}1f` : `${colors.destructive}1f`,
                },
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  {
                    color:
                      step.approval === 'approved' ? colors.chart4 : colors.destructive,
                  },
                ]}
              >
                {step.approval}
              </Text>
            </View>
          ) : null}
        </View>

        {step.output ? (
          <View style={[styles.output, { backgroundColor: colors.muted }]}>
            <Text style={[styles.outputText, { color: colors.foreground }]}>{step.output}</Text>
          </View>
        ) : null}

        {step.status === 'waiting_approval' && canDecide ? (
          <View style={[styles.approval, { borderColor: `${colors.chart3}66` }]}>
            <View style={styles.approvalTextRow}>
              <ShieldAlert size={14} color={colors.chart3} />
              <Text style={[styles.approvalText, { color: colors.foreground }]}>
                This step wants to use {step.tool}, which can change customer data. Approve to
                continue, or reject to stop the run.
              </Text>
            </View>
            <View style={styles.approvalButtons}>
              <Button
                label="Approve"
                size="sm"
                onPress={onApprove}
                disabled={deciding}
                style={{ flex: 1 }}
                icon={<CheckCircle2 size={14} color={colors.primaryForeground} />}
              />
              <Button
                label="Reject"
                size="sm"
                variant="outline"
                onPress={onReject}
                disabled={deciding}
                style={{ flex: 1 }}
                icon={<XCircle size={14} color={colors.foreground} />}
              />
            </View>
          </View>
        ) : null}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  liveRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  liveDot: { width: 6, height: 6, borderRadius: radius.full },
  liveText: { fontSize: 11 },
  progressTrack: { height: 8, borderRadius: radius.full, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: radius.full },
  statRow: { flexDirection: 'row', gap: spacing.sm },
  statBox: { flex: 1, borderRadius: radius.md, padding: spacing.sm, gap: 3 },
  statValueRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  statValue: { fontSize: 15, fontWeight: '700' },
  statLabel: { fontSize: 10 },
  steps: { gap: 0 },
  stepRow: { flexDirection: 'row', gap: spacing.md },
  stepRail: { alignItems: 'center', width: 34 },
  stepIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepIndex: { fontSize: 13, fontWeight: '700' },
  stepLine: { flex: 1, width: 2, marginVertical: 4 },
  stepCard: { flex: 1, marginBottom: spacing.md },
  stepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  stepAgent: { fontSize: 14, fontWeight: '600', textTransform: 'capitalize' },
  stepMeta: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  stepDuration: { fontSize: 11 },
  stepAction: { fontSize: 13, lineHeight: 19 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: radius.sm,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  chipText: { fontSize: 10, fontWeight: '600', textTransform: 'capitalize' },
  output: { borderRadius: radius.md, padding: spacing.md },
  outputText: { fontSize: 13, lineHeight: 19 },
  approval: {
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.md,
  },
  approvalTextRow: { flexDirection: 'row', gap: spacing.sm },
  approvalText: { flex: 1, fontSize: 12, lineHeight: 18 },
  approvalButtons: { flexDirection: 'row', gap: spacing.sm },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
});
