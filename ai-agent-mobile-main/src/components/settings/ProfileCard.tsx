import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { BadgeCheck, SquarePen } from 'lucide-react-native';

import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { UserAvatar } from '@/components/settings/UserAvatar';
import { useAuth } from '@/providers/AuthProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';

/**
 * A short summary of the signed-in user's profile. The profile itself lives on
 * the profile screen, where it can be changed.
 */
export function ProfileCard() {
  const { user } = useAuth();
  const { colors } = useTheme();
  const router = useRouter();

  const optional = [
    { label: 'Picture', value: user?.avatarUrl ? 'Added' : '' },
    { label: 'Job title', value: user?.jobTitle ?? '' },
    { label: 'Phone', value: user?.phone ?? '' },
    { label: 'Bio', value: user?.bio ?? '' },
  ];

  // name + email + role always exist, then the optional details.
  const total = 3 + optional.length;
  const done = 3 + optional.filter((field) => field.value.trim().length > 0).length;
  const percent = Math.round((done / total) * 100);
  const missing = optional.filter((field) => !field.value.trim());

  const summary =
    percent === 100
      ? 'Profile complete — everything is filled in.'
      : `${missing.length} detail${missing.length === 1 ? '' : 's'} left: ${missing
          .map((field) => field.label.toLowerCase())
          .join(', ')}.`;

  return (
    <Card>
      <CardHeader
        title={user?.name ?? ''}
        subtitle={user?.email}
        action={
          <View style={styles.roleBadge}>
            <BadgeCheck size={13} color={colors.brand1} />
            <Text style={[styles.roleText, { color: colors.brand1 }]}>{user?.role}</Text>
          </View>
        }
      />

      <View style={styles.identity}>
        <UserAvatar name={user?.name ?? ''} avatarUrl={user?.avatarUrl} size={44} />
        <View style={styles.progressBlock}>
          <View style={styles.progressHeader}>
            <Text style={[styles.progressLabel, { color: colors.mutedForeground }]}>
              Profile completion
            </Text>
            <Text style={[styles.progressValue, { color: colors.foreground }]}>{percent}%</Text>
          </View>
          <View style={[styles.progressTrack, { backgroundColor: colors.muted }]}>
            <View
              style={[
                styles.progressFill,
                { width: `${percent}%`, backgroundColor: colors.primary },
              ]}
            />
          </View>
          <Text style={[styles.summary, { color: colors.mutedForeground }]}>{summary}</Text>
        </View>
      </View>

      <View style={styles.grid}>
        {optional.map((field) => (
          <View key={field.label} style={[styles.gridItem, { backgroundColor: colors.muted }]}>
            <Text style={[styles.gridLabel, { color: colors.mutedForeground }]}>
              {field.label.toUpperCase()}
            </Text>
            <Text style={[styles.gridValue, { color: colors.foreground }]} numberOfLines={1}>
              {field.value.trim() || 'Not added yet'}
            </Text>
          </View>
        ))}
      </View>

      <Button
        label="Open profile"
        variant="outline"
        onPress={() => router.push('/profile')}
        icon={<SquarePen size={14} color={colors.foreground} />}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ffe5e8',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  roleText: { fontSize: 11, fontWeight: '600', textTransform: 'capitalize' },
  identity: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  progressBlock: { flex: 1, gap: 6 },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  progressLabel: { fontSize: 12 },
  progressValue: { fontSize: 12, fontWeight: '700' },
  progressTrack: { height: 6, borderRadius: radius.full, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: radius.full },
  summary: { fontSize: 11 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  gridItem: { flexGrow: 1, flexBasis: '45%', borderRadius: radius.md, padding: spacing.md, gap: 3 },
  gridLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  gridValue: { fontSize: 13 },
});
