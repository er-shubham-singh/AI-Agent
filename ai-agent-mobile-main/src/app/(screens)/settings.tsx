import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { KeyRound, ShieldCheck, Users } from 'lucide-react-native';

import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { ProfileCard } from '@/components/settings/ProfileCard';
import { RoleRequestsCard } from '@/components/settings/RoleRequestsCard';
import { UsersList } from '@/components/settings/UsersList';
import { ChangePasswordDialog } from '@/components/settings/ChangePasswordDialog';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/providers/AuthProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';

export default function SettingsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { user, can } = useAuth();
  const [passwordOpen, setPasswordOpen] = useState(false);

  return (
    <Screen title="Settings" subtitle="Manage who can do what on this platform." back>
      <Card>
        <View style={styles.guide}>
          <GuideRow
            icon={Users}
            title="Invite your team"
            description="Every person gets a named account and exactly one role."
          />
          <GuideRow
            icon={KeyRound}
            title="Roles set permissions"
            description="Admins manage, agents operate, and viewers get read-only access."
          />
          <GuideRow
            icon={ShieldCheck}
            title="Changes apply immediately"
            description="The app re-checks permissions on every request."
          />
        </View>
      </Card>

      <ProfileCard />

      {can('users:manage') ? (
        <>
          <RoleRequestsCard />
          <UsersList />
        </>
      ) : (
        <RoleRequestsCard />
      )}

      <Button
        label={user?.hasPassword === false ? 'Set a password' : 'Change password'}
        variant="outline"
        fullWidth
        onPress={() => setPasswordOpen(true)}
        icon={<KeyRound size={15} color={colors.foreground} />}
      />

      <Button
        label="Back to dashboard"
        variant="ghost"
        fullWidth
        onPress={() => router.dismissTo('/dashboard')}
      />

      <ChangePasswordDialog
        open={passwordOpen}
        onClose={() => setPasswordOpen(false)}
        hasPassword={user?.hasPassword !== false}
      />
    </Screen>
  );
}

function GuideRow({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof Users;
  title: string;
  description: string;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.guideRow}>
      <View style={[styles.guideIcon, { backgroundColor: colors.brandSoft }]}>
        <Icon size={15} color={colors.brand1} />
      </View>
      <View style={styles.guideText}>
        <Text style={[styles.guideTitle, { color: colors.foreground }]}>{title}</Text>
        <Text style={[styles.guideDescription, { color: colors.mutedForeground }]}>
          {description}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  guide: { gap: spacing.md },
  guideRow: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  guideIcon: {
    width: 32,
    height: 32,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guideText: { flex: 1, gap: 2 },
  guideTitle: { fontSize: 14, fontWeight: '600' },
  guideDescription: { fontSize: 12, lineHeight: 17 },
});
