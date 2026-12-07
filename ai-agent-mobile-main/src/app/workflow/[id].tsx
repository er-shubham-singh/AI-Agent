import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Inbox, Pencil, Play, Trash2 } from 'lucide-react-native';

import { DetailRow, Screen } from '@/components/ui/Screen';
import { Card, CardHeader } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/Badges';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Dialog } from '@/components/ui/Dialog';
import { Select } from '@/components/ui/Select';
import { EmptyState, ErrorState } from '@/components/ui/States';
import { Skeleton } from '@/components/ui/Skeleton';
import { useDeleteWorkflow, useRunWorkflow, useWorkflow } from '@/hooks/useWorkflows';
import { useTickets } from '@/hooks/useTickets';
import { formatDateTime } from '@/lib/format';
import { useAuth } from '@/providers/AuthProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';

export default function WorkflowDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { can } = useAuth();

  const { data: workflow, isLoading, isError, refetch } = useWorkflow(id ?? null);
  const run = useRunWorkflow();
  const remove = useDeleteWorkflow();

  const [runOpen, setRunOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [ticketId, setTicketId] = useState('');

  const tickets = useTickets({ status: 'open', limit: 100 }, { enabled: runOpen });

  if (isLoading) {
    return (
      <Screen title="Workflow" back>
        <Skeleton height={20} width="40%" />
        <Skeleton height={80} />
        <Skeleton height={160} />
      </Screen>
    );
  }

  if (isError || !workflow) {
    return (
      <Screen title="Workflow" back>
        <ErrorState message="Could not load this workflow." onRetry={() => void refetch()} />
      </Screen>
    );
  }

  const needsTicket = workflow.type === 'dispatch';
  const openTickets = tickets.data?.items ?? [];
  const selectedTicket = ticketId || openTickets[0]?.id || '';

  return (
    <Screen
      title={workflow.name}
      subtitle={`${workflow.id} · ${workflow.type}`}
      back
      actions={
        can('workflows:manage') ? (
          <Pressable
            onPress={() => router.push(`/workflow/${workflow.id}/edit`)}
            style={[styles.iconBtn, { backgroundColor: colors.muted }]}
            accessibilityRole="button"
            accessibilityLabel="Edit workflow"
          >
            <Pencil size={16} color={colors.foreground} />
          </Pressable>
        ) : null
      }
    >
      <View style={styles.badgeRow}>
        <StatusBadge status={workflow.status} />
      </View>

      {workflow.description ? (
        <Card>
          <CardHeader title="Description" />
          <Text style={[styles.description, { color: colors.foreground }]}>
            {workflow.description}
          </Text>
        </Card>
      ) : null}

      <Card>
        <CardHeader
          title="Agents"
          subtitle="The steps run in order. Each one has a role, a prompt, and a set of tools."
        />
        {workflow.agents.map((agent, index) => (
          <View key={`${agent.role}-${index}`} style={styles.agent}>
            <View style={[styles.stepNumber, { backgroundColor: colors.accent }]}>
              <Text style={[styles.stepNumberText, { color: colors.accentForeground }]}>
                {index + 1}
              </Text>
            </View>
            <View style={styles.agentBody}>
              <Text style={[styles.agentRole, { color: colors.foreground }]}>{agent.role}</Text>
              <Text style={[styles.agentPrompt, { color: colors.mutedForeground }]}>
                {agent.prompt}
              </Text>
              <View style={styles.tools}>
                {agent.tools.map((tool) => (
                  <View
                    key={tool}
                    style={[styles.tool, { backgroundColor: colors.muted }]}
                  >
                    <Text style={[styles.toolText, { color: colors.mutedForeground }]}>
                      {tool}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        ))}
      </Card>

      <Card>
        <CardHeader title="Details" />
        <DetailRow label="ID" value={workflow.id} />
        <DetailRow label="Type" value={workflow.type} />
        <DetailRow label="Status" value={workflow.status} />
        <DetailRow label="Updated" value={formatDateTime(workflow.updatedAt)} />
      </Card>

      {can('workflows:run') ? (
        <Button
          label={workflow.status === 'active' ? 'Run this workflow' : 'Only active workflows can run'}
          onPress={() => setRunOpen(true)}
          disabled={workflow.status !== 'active'}
          fullWidth
          size="lg"
          icon={<Play size={15} color={colors.primaryForeground} />}
        />
      ) : null}

      {can('workflows:manage') ? (
        <Button
          label="Delete workflow"
          variant="outline"
          onPress={() => setDeleteOpen(true)}
          fullWidth
          icon={<Trash2 size={15} color={colors.destructive} />}
        />
      ) : null}

      <Dialog
        open={runOpen}
        onClose={() => setRunOpen(false)}
        title={`Run ${workflow.name}`}
        description={
          needsTicket
            ? 'Choose the ticket the agents should work on.'
            : 'This workflow does not use a ticket.'
        }
      >
        {needsTicket ? (
          openTickets.length > 0 ? (
            <Select
              label="Ticket"
              value={selectedTicket}
              options={openTickets.map((ticket) => ({
                value: ticket.id,
                label: `${ticket.id} · ${ticket.subject}`,
                hint: ticket.priority,
              }))}
              onChange={setTicketId}
            />
          ) : (
            <EmptyState
              icon={<Inbox size={22} color={colors.mutedForeground} />}
              title="No open tickets"
              description="There are no open tickets to work on."
            />
          )
        ) : null}

        <View style={styles.dialogActions}>
          <Button
            label="Cancel"
            variant="outline"
            style={{ flex: 1 }}
            onPress={() => setRunOpen(false)}
          />
          <Button
            label={run.isPending ? 'Starting…' : 'Start run'}
            style={{ flex: 1 }}
            loading={run.isPending}
            disabled={run.isPending || (needsTicket && !selectedTicket)}
            onPress={() =>
              run.mutate(
                { workflowId: workflow.id, ticketId: needsTicket ? selectedTicket : undefined },
                { onSuccess: () => setRunOpen(false) },
              )
            }
          />
        </View>
      </Dialog>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete this workflow?"
        description={`${workflow.id} will be removed permanently. Runs that already used it are kept.`}
        confirmLabel="Delete"
        destructive
        loading={remove.isPending}
        onConfirm={() =>
          remove.mutate(workflow.id, {
            onSuccess: () => {
              setDeleteOpen(false);
              router.replace('/workflows');
            },
          })
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  description: { fontSize: 14, lineHeight: 21 },
  agent: { flexDirection: 'row', gap: spacing.md },
  agentBody: { flex: 1, gap: 4 },
  stepNumber: {
    width: 26,
    height: 26,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: { fontSize: 12, fontWeight: '700' },
  agentRole: { fontSize: 14, fontWeight: '600', textTransform: 'capitalize' },
  agentPrompt: { fontSize: 12, lineHeight: 18 },
  tools: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginTop: 2 },
  tool: { borderRadius: radius.sm, paddingHorizontal: 7, paddingVertical: 2 },
  toolText: { fontSize: 10, fontWeight: '500' },
  dialogActions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
});
