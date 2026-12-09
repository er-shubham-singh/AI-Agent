import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Plus, Ticket as TicketIcon, X } from 'lucide-react-native';

import { FilterChips } from '@/components/shared/FilterChips';
import { FilterDrawerModal, type FilterModalSection } from '@/components/shared/FilterDrawerModal';
import { LoadMore } from '@/components/shared/LoadMore';
import { SearchField } from '@/components/shared/SearchField';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { AnimatedInboxIcon } from '@/components/ui/AnimatedIcons';
import { PriorityBadge, StatusBadge } from '@/components/ui/Badges';
import { EmptyState, ErrorState } from '@/components/ui/States';
import { SkeletonList } from '@/components/ui/Skeleton';
import { useTickets } from '@/hooks/useTickets';
import { usePagedRows } from '@/hooks/usePagedRows';
import { formatRelative } from '@/lib/format';
import { useAuth } from '@/providers/AuthProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';
import { agents, ticketPriorities, ticketStatuses, type Ticket, type TicketPriority, type TicketStatus } from '@/types/ticket';

const PAGE_SIZE = 20;

export default function TicketsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { can } = useAuth();

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<TicketStatus | 'all'>('all');
  const [priority, setPriority] = useState<TicketPriority | 'all'>('all');
  const [agent, setAgent] = useState<string>('all');
  const [page, setPage] = useState(1);

  const query = useMemo(
    () => ({
      status: status === 'all' ? undefined : status,
      priority: priority === 'all' ? undefined : priority,
      assignedAgent: agent === 'all' ? undefined : agent,
      search: search.trim() || undefined,
      page,
      limit: PAGE_SIZE,
    }),
    [status, priority, agent, search, page],
  );

  const { data, isLoading, isError, isFetching, isPlaceholderData, refetch } = useTickets(query);
  const filterKey = `${status}|${priority}|${agent}|${search.trim()}`;
  const rows = usePagedRows<Ticket>(data, isPlaceholderData, filterKey);

  const resetTo = <T,>(setter: (value: T) => void, value: T) => {
    setter(value);
    setPage(1);
  };

  const activeCount =
    (status !== 'all' ? 1 : 0) +
    (priority !== 'all' ? 1 : 0) +
    (agent !== 'all' ? 1 : 0) +
    (search.trim() ? 1 : 0);

  const filterSections: FilterModalSection[] = [
    {
      id: 'status',
      title: 'Status',
      value: status,
      options: [
        { value: 'all', label: 'All statuses' },
        ...ticketStatuses.map((s) => ({ value: s, label: s })),
      ],
    },
    {
      id: 'priority',
      title: 'Priority',
      value: priority,
      options: [
        { value: 'all', label: 'All priorities' },
        ...ticketPriorities.map((p) => ({ value: p, label: p })),
      ],
    },
    {
      id: 'agent',
      title: 'Assigned agent',
      value: agent,
      options: [
        { value: 'all', label: 'All agents' },
        ...agents.map((a) => ({ value: a, label: a })),
      ],
    },
  ];

  const resetAll = () => {
    setStatus('all');
    setPriority('all');
    setAgent('all');
    setSearch('');
    setPage(1);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title="Tickets"
        subtitle="Customer support queue"
        icon={<AnimatedInboxIcon size={19} color={colors.brand1} />}
        actions={
          can('tickets:create') ? (
            <Pressable
              onPress={() => router.push('/ticket/new')}
              style={[styles.newBtn, { backgroundColor: colors.primary }]}
              accessibilityRole="button"
              accessibilityLabel="New ticket"
            >
              <Plus size={18} color={colors.primaryForeground} />
            </Pressable>
          ) : null
        }
      />

      <View style={styles.searchRow}>
        <View style={styles.searchFlex}>
          <SearchField
            value={search}
            onChangeText={(next) => resetTo(setSearch, next)}
            placeholder="Search tickets…"
          />
        </View>
        <FilterDrawerModal
          sections={filterSections}
          search={search}
          searchPlaceholder="Search tickets…"
          activeCount={activeCount}
          onApply={(values, nextSearch) => {
            setStatus((values.status as TicketStatus | 'all') ?? 'all');
            setPriority((values.priority as TicketPriority | 'all') ?? 'all');
            setAgent(values.agent ?? 'all');
            setSearch(nextSearch);
            setPage(1);
          }}
          onReset={resetAll}
        />
      </View>

      <View style={styles.filters}>
        <FilterChips
          options={ticketStatuses.map((s) => ({ value: s, label: s }))}
          value={status}
          onChange={(v) => resetTo(setStatus, v as TicketStatus | 'all')}
          allLabel="All"
        />
      </View>

      {priority !== 'all' || agent !== 'all' ? (
        <View style={styles.activeChips}>
          {priority !== 'all' ? (
            <Pressable
              onPress={() => resetTo(setPriority, 'all')}
              style={[
                styles.activeChip,
                { backgroundColor: colors.brandSoft, borderColor: `${colors.brand1}40` },
              ]}
            >
              <Text style={[styles.activeChipText, { color: colors.brand1 }]}>
                Priority: {priority}
              </Text>
              <X size={12} color={colors.brand1} />
            </Pressable>
          ) : null}
          {agent !== 'all' ? (
            <Pressable
              onPress={() => resetTo(setAgent, 'all')}
              style={[
                styles.activeChip,
                { backgroundColor: colors.brandSoft, borderColor: `${colors.brand1}40` },
              ]}
            >
              <Text style={[styles.activeChipText, { color: colors.brand1 }]}>
                Agent: {agent}
              </Text>
              <X size={12} color={colors.brand1} />
            </Pressable>
          ) : null}
        </View>
      ) : null}

      <FlatList
        data={rows}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        onRefresh={() => void refetch()}
        refreshing={isFetching && !isLoading}
        renderItem={({ item }) => (
          <TicketRow ticket={item} onPress={() => router.push(`/ticket/${item.id}`)} />
        )}
        ListEmptyComponent={
          isLoading ? (
            <SkeletonList count={5} />
          ) : isError ? (
            <ErrorState message="Could not load tickets." onRetry={() => void refetch()} />
          ) : (
            <EmptyState
              icon={<TicketIcon size={22} color={colors.mutedForeground} />}
              title="No tickets found"
              description="Nothing matches right now. Clear your search or filters, or check back as new requests arrive."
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
    </View>
  );
}

function TicketRow({ ticket, onPress }: { ticket: Ticket; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[styles.row, { backgroundColor: colors.card, borderColor: colors.border }]}
      accessibilityRole="button"
      accessibilityLabel={`Ticket ${ticket.id}: ${ticket.subject}`}
    >
      <View style={styles.rowTop}>
        <Text style={[styles.rowId, { color: colors.primary }]}>{ticket.id}</Text>
        <StatusBadge status={ticket.status} />
      </View>
      <Text style={[styles.rowSubject, { color: colors.foreground }]} numberOfLines={2}>
        {ticket.subject}
      </Text>
      <Text style={[styles.rowCustomer, { color: colors.mutedForeground }]} numberOfLines={1}>
        {ticket.customer} · {ticket.assignedAgent}
      </Text>
      <View style={styles.rowBottom}>
        <PriorityBadge priority={ticket.priority} />
        <Text style={[styles.rowDate, { color: colors.mutedForeground }]}>
          {formatRelative(ticket.createdAt)}
        </Text>
      </View>
    </Pressable>
  );
}

/**
 * A tiny wrapper so the search field keeps its own layout. React Native's
 * TextInput has no placeholder styling hook of its own.
 */
const styles = StyleSheet.create({
  container: { flex: 1 },
  newBtn: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  searchFlex: { flex: 1 },
  filters: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
  activeChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  activeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: radius.full,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  activeChipText: { fontSize: 11, fontWeight: '600', textTransform: 'capitalize' },
  list: { padding: spacing.lg, gap: spacing.sm, paddingBottom: spacing['3xl'] },
  row: {
    borderRadius: radius['2xl'],
    borderWidth: 1,
    padding: spacing.lg,
    gap: 6,
  },
  rowTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowId: { fontSize: 12, fontWeight: '700' },
  rowSubject: { fontSize: 15, fontWeight: '600', lineHeight: 20 },
  rowCustomer: { fontSize: 12 },
  rowBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  rowDate: { fontSize: 11 },
  footer: { paddingVertical: spacing.lg },
});
