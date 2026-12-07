import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Check, Clock, ShieldQuestion, X } from 'lucide-react-native';

import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { Dialog } from '@/components/ui/Dialog';
import { Select } from '@/components/ui/Select';
import { StatusBadge } from '@/components/ui/Badges';
import { EmptyState } from '@/components/ui/States';
import { useRoleRequests } from '@/hooks/useRoleRequests';
import { formatRelative } from '@/lib/format';
import { useAuth } from '@/providers/AuthProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';
import { roles, type Role } from '@/types/user';

export function RoleRequestsCard() {
  const { colors } = useTheme();
  const { user, can } = useAuth();
  const { requests, pendingCount, ownPending, submit, resolve, isSubmitting, isResolving } =
    useRoleRequests();

  const [open, setOpen] = useState(false);
  const [role, setRole] = useState<Role>('agent');
  const [note, setNote] = useState('');

  const isAdmin = can('users:manage');

  const availableRoles = roles.filter((r) => r !== user?.role);

  return (
    <Card>
      <CardHeader
        title={isAdmin ? 'Role requests' : 'Your role'}
        subtitle={
          isAdmin
            ? 'Approve or reject the role changes people asked for.'
            : 'Ask an administrator for more permissions.'
        }
        action={
          pendingCount > 0 ? (
            <View style={[styles.pendingPill, { backgroundColor: `${colors.chart3}26` }]}>
              <Clock size={12} color={colors.chart3} />
              <Text style={[styles.pendingText, { color: colors.chart3 }]}>{pendingCount}</Text>
            </View>
          ) : null
        }
      />

      {!isAdmin ? (
        ownPending ? (
          <View style={[styles.row, { borderColor: colors.border, backgroundColor: colors.background }]}>
            <View style={styles.rowText}>
              <Text style={[styles.rowTitle, { color: colors.foreground }]}>
                Waiting for approval
              </Text>
              <Text style={[styles.rowSub, { color: colors.mutedForeground }]}>
                You asked for the {ownPending.requestedRole} role {formatRelative(ownPending.createdAt)}.
              </Text>
            </View>
            <StatusBadge status={ownPending.status} />
          </View>
        ) : (
          <EmptyState
            icon={<ShieldQuestion size={22} color={colors.mutedForeground} />}
            title="No pending request"
            description={`You are signed in as a ${user?.role}. Ask an admin if you need more.`}
          />
        )
      ) : requests.length === 0 ? (
        <EmptyState
          icon={<ShieldQuestion size={22} color={colors.mutedForeground} />}
          title="No requests"
          description="Nobody has asked for a different role yet."
        />
      ) : (
        requests.map((request) => (
          <View
            key={request.id}
            style={[styles.row, { borderColor: colors.border, backgroundColor: colors.background }]}
          >
            <View style={styles.rowText}>
              <Text style={[styles.rowTitle, { color: colors.foreground }]}>{request.name}</Text>
              <Text style={[styles.rowSub, { color: colors.mutedForeground }]}>
                {request.email} · {request.currentRole} → {request.requestedRole}
              </Text>
              {request.note ? (
                <Text style={[styles.rowNote, { color: colors.mutedForeground }]}>
                  “{request.note}”
                </Text>
              ) : null}
              <Text style={[styles.rowTime, { color: colors.mutedForeground }]}>
                {formatRelative(request.createdAt)}
              </Text>
            </View>

            {request.status === 'pending' ? (
              <View style={styles.rowActions}>
                <Pressable
                  onPress={() => resolve(request.id, 'approved')}
                  disabled={isResolving}
                  style={[styles.approve, { backgroundColor: colors.chart4 }]}
                  accessibilityRole="button"
                  accessibilityLabel={`Approve ${request.name}`}
                >
                  <Check size={14} color="#ffffff" />
                </Pressable>
                <Pressable
                  onPress={() => resolve(request.id, 'rejected')}
                  disabled={isResolving}
                  style={[styles.reject, { borderColor: colors.border }]}
                  accessibilityRole="button"
                  accessibilityLabel={`Reject ${request.name}`}
                >
                  <X size={14} color={colors.destructive} />
                </Pressable>
              </View>
            ) : (
              <StatusBadge status={request.status} />
            )}
          </View>
        ))
      )}

      {!isAdmin && availableRoles.length > 0 ? (
        <Button
          label={ownPending ? 'Request already pending' : 'Request a different role'}
          variant="outline"
          fullWidth
          disabled={!!ownPending}
          onPress={() => setOpen(true)}
        />
      ) : null}

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Request a role"
        description="An administrator reviews every request."
        footer={
          <>
            <Button
              label="Cancel"
              variant="outline"
              style={{ flex: 1 }}
              onPress={() => setOpen(false)}
            />
            <Button
              label="Send request"
              style={{ flex: 1 }}
              loading={isSubmitting}
              disabled={isSubmitting}
              onPress={() => {
                submit({ requestedRole: role, note });
                setOpen(false);
                setNote('');
              }}
            />
          </>
        }
      >
        <Select
          label="Role"
          value={role}
          options={availableRoles.map((r) => ({ value: r, label: r }))}
          onChange={(value) => setRole(value as Role)}
        />
        <View style={styles.noteField}>
          <Text style={[styles.noteLabel, { color: colors.foreground }]}>Note (optional)</Text>
          <TextInputCompat value={note} onChangeText={setNote} placeholder="Why do you need it?" />
        </View>
      </Dialog>
    </Card>
  );
}

/** A plain text field, kept local to this card. */
function TextInputCompat({
  value,
  onChangeText,
  placeholder,
}: {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
}) {
  const { colors } = useTheme();
  return (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={colors.mutedForeground}
      multiline
      style={[
        styles.noteInput,
        { color: colors.foreground, borderColor: colors.input, backgroundColor: colors.background },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  pendingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  pendingText: { fontSize: 11, fontWeight: '700' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  rowText: { flex: 1, gap: 2 },
  rowTitle: { fontSize: 14, fontWeight: '600' },
  rowSub: { fontSize: 12 },
  rowNote: { fontSize: 12, fontStyle: 'italic' },
  rowTime: { fontSize: 11 },
  rowActions: { flexDirection: 'row', gap: spacing.sm },
  approve: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reject: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noteField: { gap: 6 },
  noteLabel: { fontSize: 13, fontWeight: '600' },
  noteInput: {
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    minHeight: 70,
    fontSize: 15,
    textAlignVertical: 'top',
  },
});
