import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  ChevronRight,
  FileSearch,
  LifeBuoy,
  LogOut,
  MessageSquare,
  Scale,
  Settings,
  UserRound,
} from 'lucide-react-native';

import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { AnimatedSparklesIcon } from '@/components/ui/AnimatedIcons';
import { Card } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useToast } from '@/components/ui/Toast';
import { useAuth } from '@/providers/AuthProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';

export default function MoreScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { user, can, signOut } = useAuth();
  const toast = useToast();
  const [signOutOpen, setSignOutOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title="More"
        subtitle={user?.email}
        icon={<AnimatedSparklesIcon size={19} color={colors.brand1} />}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 88 }]}
        showsVerticalScrollIndicator={false}
      >
        <Card padded={false}>
          <MenuRow
            icon={UserRound}
            label="Your profile"
            description="Photo, contact info, role details, and bio"
            onPress={() => router.push('/profile')}
          />
          <MenuRow
            icon={MessageSquare}
            label="AI assistant"
            description="Ask about your tickets, runs, and workflows"
            onPress={() => router.push('/chat')}
          />
          <MenuRow
            icon={FileSearch}
            label="Data extraction"
            description="Upload documents and review extracted fields"
            onPress={() => router.push('/extractions')}
          />
          <MenuRow
            icon={Settings}
            label="Settings"
            description="Profile, roles, and the people on this platform"
            onPress={() => router.push('/settings')}
          />
        </Card>

        <Card padded={false}>
          <MenuRow
            icon={LifeBuoy}
            label="Contact support"
            description="Send a message to the team"
            onPress={() => router.push('/contact')}
          />
          <MenuRow
            icon={Scale}
            label="Legal"
            description="Terms of service and privacy policy"
            onPress={() => router.push('/legal?kind=terms')}
          />
        </Card>

        <Card padded={false}>
          <MenuRow
            icon={LogOut}
            label="Sign out"
            description="End this session on this device"
            destructive
            onPress={() => setSignOutOpen(true)}
          />
        </Card>

        {can('users:manage') ? (
          <Text style={[styles.hint, { color: colors.mutedForeground }]}>
            You are signed in as an admin. Settings holds the people and role requests.
          </Text>
        ) : null}
      </ScrollView>

      <ConfirmDialog
        open={signOutOpen}
        onOpenChange={setSignOutOpen}
        title="Sign out?"
        description="You can sign back in anytime with your email or Google account."
        confirmLabel="Sign out"
        destructive
        loading={signingOut}
        onConfirm={() => {
          setSigningOut(true);
          void signOut()
            .then(() => {
              toast.info('Signed out');
              router.replace('/login');
            })
            .finally(() => setSigningOut(false));
        }}
      />
    </View>
  );
}

function MenuRow({
  icon: Icon,
  label,
  description,
  onPress,
  destructive = false,
}: {
  icon: typeof Settings;
  label: string;
  description?: string;
  onPress: () => void;
  destructive?: boolean;
}) {
  const { colors } = useTheme();
  const ink = destructive ? colors.destructive : colors.foreground;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        {
          borderBottomColor: colors.border,
          backgroundColor: pressed ? colors.muted : 'transparent',
        },
      ]}
      accessibilityRole="button"
    >
      <View style={[styles.icon, { backgroundColor: destructive ? `${colors.destructive}1f` : colors.brandSoft }]}>
        <Icon size={16} color={destructive ? colors.destructive : colors.brand1} />
      </View>
      <View style={styles.rowText}>
        <Text style={[styles.rowLabel, { color: ink }]}>{label}</Text>
        {description ? (
          <Text style={[styles.rowDescription, { color: colors.mutedForeground }]} numberOfLines={2}>
            {description}
          </Text>
        ) : null}
      </View>
      <ChevronRight size={16} color={colors.mutedForeground} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.lg },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  icon: {
    width: 34,
    height: 34,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: { flex: 1, gap: 2 },
  rowLabel: { fontSize: 15, fontWeight: '600' },
  rowDescription: { fontSize: 12, lineHeight: 17 },
  hint: { fontSize: 12, textAlign: 'center', lineHeight: 17 },
});
