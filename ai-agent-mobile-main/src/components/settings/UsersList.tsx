import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Select } from '@/components/ui/Select';
import { EmptyState, ErrorState } from '@/components/ui/States';
import { SkeletonList } from '@/components/ui/Skeleton';
import { UserAvatar } from '@/components/settings/UserAvatar';
import { useUpdateUserRole, useUsers } from '@/hooks/useUsers';
import { useAuth } from '@/providers/AuthProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';
import { roles, type Role, type User } from '@/types/user';

export function UsersList() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const { data, isLoading, isError, refetch } = useUsers();
  const updateRole = useUpdateUserRole();

  const [editing, setEditing] = useState<User | null>(null);
  const [nextRole, setNextRole] = useState<Role>('viewer');

  return (
    <Card>
      <CardHeader
        title="People"
        subtitle="Everyone with an account, and the role each person has."
      />

      {isLoading ? (
        <SkeletonList count={4} />
      ) : isError ? (
        <ErrorState message="Could not load the list of people." onRetry={() => void refetch()} />
      ) : (data?.length ?? 0) === 0 ? (
        <EmptyState title="No accounts yet" description="Nobody has signed up so far." />
      ) : (
        (data ?? []).map((person) => (
          <Pressable
            key={person.id}
            onPress={() => {
              if (person.id === user?.id) return;
              setEditing(person);
              setNextRole(person.role);
            }}
            style={[styles.row, { borderColor: colors.border, backgroundColor: colors.background }]}
            accessibilityRole="button"
            accessibilityLabel={`${person.name}, ${person.role}`}
          >
            <UserAvatar name={person.name} avatarUrl={person.avatarUrl} size={34} />
            <View style={styles.rowText}>
              <Text style={[styles.rowName, { color: colors.foreground }]} numberOfLines={1}>
                {person.name}
                {person.id === user?.id ? ' (you)' : ''}
              </Text>
              <Text style={[styles.rowEmail, { color: colors.mutedForeground }]} numberOfLines={1}>
                {person.email}
              </Text>
            </View>
            <View style={[styles.rolePill, { backgroundColor: colors.muted }]}>
              <Text style={[styles.roleText, { color: colors.mutedForeground }]}>{person.role}</Text>
            </View>
          </Pressable>
        ))
      )}

      <Dialog
        open={!!editing}
        onClose={() => setEditing(null)}
        title="Change role"
        description={`${editing?.name ?? ''} will become a ${nextRole}.`}
        size="sm"
        footer={
          <>
            <Button
              label="Cancel"
              variant="outline"
              style={{ flex: 1 }}
              onPress={() => setEditing(null)}
            />
            <Button
              label="Save"
              style={{ flex: 1 }}
              loading={updateRole.isPending}
              disabled={updateRole.isPending || nextRole === editing?.role}
              onPress={() => {
                if (!editing) return;
                updateRole.mutate(
                  { id: editing.id, role: nextRole },
                  { onSuccess: () => setEditing(null) },
                );
              }}
            />
          </>
        }
      >
        <Select
          label="Role"
          value={nextRole}
          options={roles.map((r) => ({ value: r, label: r }))}
          onChange={(value) => setNextRole(value as Role)}
        />
      </Dialog>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  avatarText: { fontSize: 11, fontWeight: '700' },
  rowText: { flex: 1, gap: 2 },
  rowName: { fontSize: 14, fontWeight: '600' },
  rowEmail: { fontSize: 12 },
  rolePill: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: radius.full },
  roleText: { fontSize: 11, fontWeight: '600', textTransform: 'capitalize' },
});
