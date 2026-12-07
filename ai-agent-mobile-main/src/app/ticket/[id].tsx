import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { CalendarDays, History, UserCog, UserRound } from 'lucide-react-native';

import { DetailRow, Screen } from '@/components/ui/Screen';
import { Card, CardHeader } from '@/components/ui/Card';
import { PriorityBadge, StatusBadge } from '@/components/ui/Badges';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Dialog } from '@/components/ui/Dialog';
import { Select } from '@/components/ui/Select';
import { ErrorState } from '@/components/ui/States';
import { Skeleton } from '@/components/ui/Skeleton';
import { useReassignTicket, useTicket } from '@/hooks/useTickets';
import { formatDate, formatDateTime } from '@/lib/format';
import { useAuth } from '@/providers/AuthProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';
import { agents, ticketStatuses, type TicketStatus } from '@/types/ticket';

export default function TicketDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { can } = useAuth();

  const { data: ticket, isLoading, isError, refetch } = useTicket(id ?? null);
  const reassign = useReassignTicket();

  const [agentOpen, setAgentOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [nextAgent, setNextAgent] = useState<string>('');

  if (isLoading) {
    return (
      <Screen title="Ticket" back>
        <Skeleton height={20} width="40%" />
        <Skeleton height={80} />
        <Skeleton height={140} />
      </Screen>
    );
  }

  if (isError || !ticket) {
    return (
      <Screen title="Ticket" back>
        <ErrorState
          message="Could not load this ticket."
          onRetry={() => void refetch()}
        />
      </Screen>
    );
  }

  const initials = ticket.assignedAgent.slice(0, 2).toUpperCase();

  return (
    <Screen title={ticket.subject} subtitle={ticket.id} back>
      <View style={styles.badgeRow}>
        <StatusBadge status={ticket.status} />
        <PriorityBadge priority={ticket.priority} />
      </View>

      <View style={styles.metaRow}>
        <MetaCard icon={UserRound} label="Customer">
          <Text style={[styles.metaValue, { color: colors.foreground }]}>{ticket.customer}</Text>
        </MetaCard>
        <MetaCard icon={CalendarDays} label="Created">
          <Text style={[styles.metaValue, { color: colors.foreground }]}>
            {formatDate(ticket.createdAt)}
          </Text>
          <Text style={[styles.metaSub, { color: colors.mutedForeground }]}>
            {formatDateTime(ticket.createdAt).split(', ')[1]}
          </Text>
        </MetaCard>
      </View>

      <Card>
        <CardHeader title="Description" />
        <Text style={[styles.description, { color: colors.foreground }]}>
          {ticket.description}
        </Text>
      </Card>

      <Card>
        <CardHeader title="Assigned agent" />
        <View style={styles.agentRow}>
          <View style={[styles.avatar, { backgroundColor: colors.brandSoft }]}>
            <Text style={[styles.avatarText, { color: colors.brand1 }]}>{initials}</Text>
          </View>
          <View style={styles.agentText}>
            <Text style={[styles.agentName, { color: colors.foreground }]}>
              {ticket.assignedAgent}
            </Text>
            <Text style={[styles.agentSub, { color: colors.mutedForeground }]}>Current owner</Text>
          </View>
        </View>
      </Card>

      <Card>
        <CardHeader title="Details" />
        <DetailRow label="Ticket ID" value={ticket.id} />
        <DetailRow label="Customer" value={ticket.customer} />
        <DetailRow label="Assigned to" value={ticket.assignedAgent} />
        <DetailRow label="Status" value={ticket.status.replace(/_/g, ' ')} />
        <DetailRow label="Priority" value={ticket.priority} />
        <DetailRow label="Created" value={formatDateTime(ticket.createdAt)} />
      </Card>

      {can('tickets:reassign') ? (
        <Card>
          <CardHeader
            title="Manage ticket"
            subtitle="Only roles with the reassign permission can do this. The change is logged."
          />
          <Button
            label="Reassign to another agent"
            variant="outline"
            fullWidth
            onPress={() => {
              setNextAgent(ticket.assignedAgent);
              setAgentOpen(true);
            }}
            icon={<UserCog size={15} color={colors.foreground} />}
          />
          <Button
            label="Change status"
            variant="outline"
            fullWidth
            onPress={() => setStatusOpen(true)}
            icon={<History size={15} color={colors.foreground} />}
          />
        </Card>
      ) : null}

      <Dialog
        open={agentOpen}
        onClose={() => setAgentOpen(false)}
        title="Reassign ticket"
        description={`${ticket.id} will move to another agent.`}
        size="sm"
        footer={
          <>
            <Button
              label="Cancel"
              variant="outline"
              style={{ flex: 1 }}
              onPress={() => setAgentOpen(false)}
            />
            <Button
              label="Reassign"
              style={{ flex: 1 }}
              disabled={nextAgent === ticket.assignedAgent}
              onPress={() => {
                setAgentOpen(false);
                setConfirmOpen(true);
              }}
            />
          </>
        }
      >
        <Select
          label="Agent"
          value={nextAgent}
          options={agents.map((agent) => ({ value: agent, label: agent }))}
          onChange={setNextAgent}
        />
      </Dialog>

      <Dialog
        open={statusOpen}
        onClose={() => setStatusOpen(false)}
        title="Change status"
        description="Move this ticket to another step of the queue."
        size="sm"
      >
        <Select
          label="Status"
          value={ticket.status}
          options={ticketStatuses.map((status) => ({ value: status, label: status }))}
          onChange={(value) => {
            const status = value as TicketStatus;
            setStatusOpen(false);
            if (status !== ticket.status) {
              reassign.mutate({ id: ticket.id, status });
            }
          }}
        />
      </Dialog>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Reassign this ticket?"
        description={`${ticket.id} will move from ${ticket.assignedAgent} to ${nextAgent}.`}
        confirmLabel="Reassign"
        loading={reassign.isPending}
        onConfirm={() =>
          reassign.mutate(
            { id: ticket.id, assignedAgent: nextAgent },
            { onSuccess: () => setConfirmOpen(false) },
          )
        }
      />
    </Screen>
  );
}

/** A small labelled block, used for the customer and created date. */
function MetaCard({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof UserRound;
  label: string;
  children: React.ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <View style={[styles.metaCard, { backgroundColor: colors.muted }]}>
      <View style={styles.metaLabelRow}>
        <Icon size={12} color={colors.mutedForeground} />
        <Text style={[styles.metaLabel, { color: colors.mutedForeground }]}>{label.toUpperCase()}</Text>
      </View>
      <View style={styles.metaBody}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  metaRow: { flexDirection: 'row', gap: spacing.sm },
  metaCard: { flex: 1, borderRadius: radius.md, padding: spacing.md, gap: 6 },
  metaLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  metaLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  metaBody: { gap: 2 },
  metaValue: { fontSize: 14, fontWeight: '600' },
  metaSub: { fontSize: 11 },
  description: { fontSize: 14, lineHeight: 21 },
  agentRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 12, fontWeight: '700' },
  agentText: { gap: 2 },
  agentName: { fontSize: 15, fontWeight: '600' },
  agentSub: { fontSize: 11 },
});
