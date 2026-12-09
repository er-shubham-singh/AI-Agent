import { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Check,
  CheckCircle2,
  ShieldAlert,
  X,
  XCircle,
} from 'lucide-react-native';
import { AnimatedBellIcon } from '@/components/ui/AnimatedIcons';
import { useRuns } from '@/hooks/useRun';
import { formatRelative } from '@/lib/format';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';

const READ_STORAGE_KEY = 'nexora:notifications-read';

type Notice = {
  id: string;
  kind: 'approval' | 'failure' | 'completed';
  title: string;
  subtitle: string;
  route: string;
  timestamp: string;
};

function isToday(iso: string) {
  const date = new Date(iso);
  const now = new Date();
  return (
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear()
  );
}

/**
 * Header bell with damped ring animation, live unread counter, and notification sheet.
 */
export function NotificationsBell() {
  const router = useRouter();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { data } = useRuns();
  const [open, setOpen] = useState(false);
  const [readIds, setReadIds] = useState<string[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(READ_STORAGE_KEY)
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setReadIds(parsed.map(String));
      })
      .catch(() => undefined);
  }, []);

  const persistRead = (next: string[]) => {
    const trimmed = next.slice(-200);
    setReadIds(trimmed);
    AsyncStorage.setItem(READ_STORAGE_KEY, JSON.stringify(trimmed)).catch(() => undefined);
  };

  const notices = useMemo<Notice[]>(() => {
    const runs = data ?? [];
    const approvals: Notice[] = runs
      .filter((r) => r.status === 'waiting_approval')
      .map((r) => ({
        id: `${r.id}:approval`,
        kind: 'approval',
        title: r.workflowName,
        subtitle: `${r.id} · waiting for your approval`,
        route: `/run/${r.id}`,
        timestamp: r.startedAt,
      }));
    const failures: Notice[] = runs
      .filter((r) => r.status === 'failed')
      .map((r) => ({
        id: `${r.id}:failed`,
        kind: 'failure',
        title: r.workflowName,
        subtitle: `${r.id} · run failed`,
        route: `/run/${r.id}`,
        timestamp: r.finishedAt ?? r.startedAt,
      }));
    const completedToday: Notice[] = runs
      .filter((r) => r.status === 'completed' && isToday(r.finishedAt ?? r.startedAt))
      .map((r) => ({
        id: `${r.id}:completed`,
        kind: 'completed',
        title: r.workflowName,
        subtitle: `${r.id} · run completed`,
        route: `/run/${r.id}`,
        timestamp: r.finishedAt ?? r.startedAt,
      }));

    return [...approvals, ...failures, ...completedToday].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
    );
  }, [data]);

  const unreadCount = notices.filter((n) => !readIds.includes(n.id)).length;

  const markRead = (id: string) => {
    if (readIds.includes(id)) return;
    persistRead([...readIds, id]);
  };

  const markAllRead = () => {
    persistRead([...new Set([...readIds, ...notices.map((n) => n.id)])]);
  };

  const groups = [
    { label: 'Today', items: notices.filter((n) => isToday(n.timestamp)) },
    { label: 'Earlier', items: notices.filter((n) => !isToday(n.timestamp)) },
  ].filter((g) => g.items.length > 0);

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={
          unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'
        }
        style={({ pressed }) => [
          styles.bellButton,
          {
            backgroundColor: unreadCount > 0 ? colors.brandSoft : colors.card,
            borderColor: unreadCount > 0 ? `${colors.brand1}45` : colors.border,
            opacity: pressed ? 0.8 : 1,
          },
        ]}
      >
        <AnimatedBellIcon
          size={19}
          color={unreadCount > 0 ? colors.brand1 : colors.foreground}
          active={unreadCount > 0}
        />
        {unreadCount > 0 ? (
          <View
            style={[
              styles.counter,
              { backgroundColor: colors.primary, borderColor: colors.background },
            ]}
          >
            <Text style={styles.counterText}>
              {unreadCount > 9 ? '9+' : unreadCount}
            </Text>
          </View>
        ) : null}
      </Pressable>

      <Modal
        visible={open}
        transparent
        animationType="slide"
        onRequestClose={() => setOpen(false)}
        statusBarTranslucent
      >
        <View style={styles.modalWrap}>
          <Pressable
            style={styles.backdrop}
            onPress={() => setOpen(false)}
            accessibilityLabel="Close notifications"
          />
          <View
            style={[
              styles.sheet,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                paddingBottom: Math.max(insets.bottom, spacing.lg),
              },
            ]}
          >
            <View style={[styles.sheetHeader, { borderBottomColor: colors.border }]}>
              <Text style={[styles.sheetTitle, { color: colors.foreground }]}>
                Notifications
              </Text>
              <View style={styles.sheetActions}>
                {unreadCount > 0 ? (
                  <Pressable
                    onPress={markAllRead}
                    style={[styles.markBtn, { backgroundColor: colors.muted }]}
                  >
                    <Check size={12} color={colors.foreground} />
                    <Text style={[styles.markText, { color: colors.foreground }]}>
                      Mark all read
                    </Text>
                  </Pressable>
                ) : null}
                <Pressable onPress={() => setOpen(false)} hitSlop={10}>
                  <X size={20} color={colors.mutedForeground} />
                </Pressable>
              </View>
            </View>

            <ScrollView
              style={styles.list}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
            >
              {notices.length === 0 ? (
                <View style={styles.empty}>
                  <CheckCircle2 size={28} color={colors.chart4} />
                  <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
                    You&apos;re all caught up
                  </Text>
                  <Text style={[styles.emptySub, { color: colors.mutedForeground }]}>
                    Approvals, completed runs, and failures will appear here.
                  </Text>
                </View>
              ) : (
                groups.map((group) => (
                  <View key={group.label} style={styles.group}>
                    <Text style={[styles.groupLabel, { color: colors.mutedForeground }]}>
                      {group.label.toUpperCase()}
                    </Text>
                    {group.items.map((notice) => {
                      const read = readIds.includes(notice.id);
                      const isApproval = notice.kind === 'approval';
                      const isDone = notice.kind === 'completed';
                      const iconColor = isApproval
                        ? colors.chart3
                        : isDone
                          ? colors.chart4
                          : colors.destructive;
                      const iconBg = `${iconColor}1f`;

                      return (
                        <Pressable
                          key={notice.id}
                          onPress={() => {
                            markRead(notice.id);
                            setOpen(false);
                            router.push(notice.route as never);
                          }}
                          style={[
                            styles.row,
                            {
                              backgroundColor: read ? 'transparent' : colors.muted,
                              borderColor: colors.border,
                            },
                          ]}
                        >
                          <View style={[styles.rowIcon, { backgroundColor: iconBg }]}>
                            {isApproval ? (
                              <ShieldAlert size={15} color={iconColor} />
                            ) : isDone ? (
                              <CheckCircle2 size={15} color={iconColor} />
                            ) : (
                              <XCircle size={15} color={iconColor} />
                            )}
                          </View>
                          <View style={styles.rowText}>
                            <Text
                              style={[
                                styles.rowTitle,
                                { color: colors.foreground, fontWeight: read ? '500' : '700' },
                              ]}
                              numberOfLines={1}
                            >
                              {notice.title}
                            </Text>
                            <Text
                              style={[styles.rowSub, { color: colors.mutedForeground }]}
                              numberOfLines={1}
                            >
                              {notice.subtitle}
                            </Text>
                            <Text style={[styles.rowTime, { color: colors.mutedForeground }]}>
                              {formatRelative(notice.timestamp)}
                            </Text>
                          </View>
                          {!read ? (
                            <View style={[styles.unreadDot, { backgroundColor: colors.brand1 }]} />
                          ) : null}
                        </Pressable>
                      );
                    })}
                  </View>
                ))
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  bellButton: {
    width: 38,
    height: 38,
    borderRadius: radius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counter: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 17,
    height: 17,
    borderRadius: radius.full,
    borderWidth: 2,
    paddingHorizontal: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterText: { color: '#ffffff', fontSize: 9.5, fontWeight: '700' },
  modalWrap: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.52)' },
  sheet: {
    maxHeight: '72%',
    borderTopLeftRadius: radius['3xl'],
    borderTopRightRadius: radius['3xl'],
    borderTopWidth: 1,
    overflow: 'hidden',
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  sheetTitle: { fontSize: 17, fontWeight: '700' },
  sheetActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  markBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: radius.full,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  markText: { fontSize: 11, fontWeight: '600' },
  list: { maxHeight: 420 },
  listContent: { padding: spacing.md, gap: spacing.sm },
  empty: { alignItems: 'center', paddingVertical: spacing['2xl'], gap: spacing.xs },
  emptyTitle: { fontSize: 15, fontWeight: '600', marginTop: spacing.xs },
  emptySub: { fontSize: 12, textAlign: 'center' },
  group: { gap: spacing.xs, marginBottom: spacing.sm },
  groupLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 1.2, paddingHorizontal: spacing.xs },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.xl,
    padding: spacing.sm,
  },
  rowIcon: {
    width: 32,
    height: 32,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: { flex: 1, gap: 1 },
  rowTitle: { fontSize: 13 },
  rowSub: { fontSize: 11 },
  rowTime: { fontSize: 10, opacity: 0.8 },
  unreadDot: { width: 7, height: 7, borderRadius: radius.full },
});
