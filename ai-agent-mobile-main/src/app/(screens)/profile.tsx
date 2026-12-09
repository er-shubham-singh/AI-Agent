import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import {
  ArrowRight,
  Briefcase,
  Building2,
  Camera,
  CheckCircle2,
  Globe,
  ImagePlus,
  KeyRound,
  MapPin,
  Phone,
  Save,
  Sparkles,
  Trash2,
  UserRound,
} from 'lucide-react-native';

import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { FormInput, FormTextarea } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { Screen } from '@/components/ui/Screen';
import { useToast } from '@/components/ui/Toast';
import { ChangePasswordDialog } from '@/components/settings/ChangePasswordDialog';
import { UserAvatar } from '@/components/settings/UserAvatar';
import { useRemoveAvatar, useUpdateProfile, useUploadAvatar } from '@/hooks/useProfile';
import { formatMemberSince } from '@/lib/avatar';
import { getErrorMessage } from '@/lib/errors';
import { AVATAR_MAX_BYTES, profileSchema, type ProfileFormValues } from '@/lib/validations/profile';
import { useAuth } from '@/providers/AuthProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';

const SKILL_SUGGESTIONS = [
  'Support Triage',
  'Escalations',
  'Billing Ops',
  'Approvals',
  'Workflow QA',
  'Data Extraction',
] as const;

export default function ProfileScreen() {
  const { user } = useAuth();
  const { colors } = useTheme();
  const toast = useToast();
  const router = useRouter();
  const { welcome } = useLocalSearchParams<{ welcome?: string }>();
  const isWelcome = welcome === '1';

  const update = useUpdateProfile();
  const upload = useUploadAvatar();
  const remove = useRemoveAvatar();

  const [passwordOpen, setPasswordOpen] = useState(false);
  const [picking, setPicking] = useState(false);
  const [localPreview, setLocalPreview] = useState<string | null>(null);

  const { control, handleSubmit, reset, setValue } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name ?? '',
      jobTitle: user?.jobTitle ?? '',
      phone: user?.phone ?? '',
      bio: user?.bio ?? '',
      department: user?.department ?? '',
      location: user?.location ?? '',
      website: user?.website ?? '',
      skills: user?.skills ?? '',
    },
  });

  const skillsValue = useWatch({ control, name: 'skills' }) ?? '';

  // The stored profile is the truth: after a save the fields show what the
  // server kept.
  useEffect(() => {
    reset({
      name: user?.name ?? '',
      jobTitle: user?.jobTitle ?? '',
      phone: user?.phone ?? '',
      bio: user?.bio ?? '',
      department: user?.department ?? '',
      location: user?.location ?? '',
      website: user?.website ?? '',
      skills: user?.skills ?? '',
    });
  }, [
    reset,
    user?.name,
    user?.jobTitle,
    user?.phone,
    user?.bio,
    user?.department,
    user?.location,
    user?.website,
    user?.skills,
  ]);

  async function choosePicture() {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        toast.error('Allow access to your photos to pick a picture.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.8,
      });
      if (result.canceled) return;

      const asset = result.assets[0];
      if (!asset) return;
      if (asset.fileSize && asset.fileSize > AVATAR_MAX_BYTES) {
        toast.error('The picture is too large (1 MB maximum).');
        return;
      }

      setLocalPreview(asset.uri);
      upload.mutate(
        {
          uri: asset.uri,
          name: asset.fileName ?? 'avatar.jpg',
          mimeType: asset.mimeType ?? 'image/jpeg',
          size: asset.fileSize,
        },
        {
          onSettled: () => setLocalPreview(null),
        },
      );
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not open your photos.'));
    }
  }

  const toggleSkill = (label: string) => {
    const selected = skillsValue
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const exists = selected.some((s) => s.toLowerCase() === label.toLowerCase());
    const next = exists
      ? selected.filter((s) => s.toLowerCase() !== label.toLowerCase())
      : [...selected, label];
    setValue('skills', next.join(', '), { shouldDirty: true });
  };

  const filledCount = [
    user?.avatarUrl,
    user?.jobTitle,
    user?.phone,
    user?.department,
    user?.location,
    user?.bio,
    user?.skills,
  ].filter(Boolean).length;

  return (
    <Screen
      title="Your profile"
      subtitle="Upload your photo, update your details, and manage your account."
      back={!isWelcome}
    >
      {isWelcome ? (
        <Animated.View entering={FadeInDown.duration(360)}>
          <Card style={{ borderColor: `${colors.brand1}45`, overflow: 'hidden' }}>
            <View style={[styles.welcomeHairline, { backgroundColor: colors.primary }]} />
            <Text style={[styles.welcomeEyebrow, { color: colors.brand1 }]}>
              STEP 2 OF 2 · PROFILE SETUP
            </Text>
            <Text style={[styles.welcomeTitle, { color: colors.foreground }]}>
              Welcome, {user?.name.split(' ')[0] ?? ''}! Personalize your profile
            </Text>
            <Text style={[styles.welcomeSub, { color: colors.mutedForeground }]}>
              Upload a photo and fill in any details you want teammates to see ({filledCount}/7
              optional items added).
            </Text>
            <Button
              label="Continue to dashboard"
              fullWidth
              onPress={() => router.replace('/dashboard')}
              icon={<CheckCircle2 size={15} color={colors.primaryForeground} />}
            />
          </Card>
        </Animated.View>
      ) : null}

      <Animated.View entering={FadeInDown.delay(40).duration(360)}>
        <Card>
          <View style={[styles.photoBox, { borderColor: colors.border, backgroundColor: colors.background }]}>
            <Pressable
              onPress={() => {
                setPicking(true);
                void choosePicture().finally(() => setPicking(false));
              }}
              disabled={picking || upload.isPending}
              accessibilityRole="button"
              accessibilityLabel="Choose profile photo"
              style={styles.avatarWrap}
            >
              <UserAvatar name={user?.name ?? ''} avatarUrl={localPreview ?? user?.avatarUrl} size={84} />
              <View
                style={[
                  styles.cameraBadge,
                  { backgroundColor: colors.primary, borderColor: colors.card },
                ]}
              >
                <Camera size={13} color={colors.primaryForeground} />
              </View>
            </Pressable>

            <View style={styles.identityMeta}>
              <Text style={[styles.identityName, { color: colors.foreground }]} numberOfLines={1}>
                {user?.name ?? ''}
              </Text>
              <Text style={[styles.identityEmail, { color: colors.mutedForeground }]} numberOfLines={1}>
                {user?.email ?? ''}
              </Text>
            </View>

            <View style={styles.pictureActions}>
              <Button
                label={upload.isPending ? 'Uploading…' : user?.avatarUrl ? 'Change picture' : 'Upload picture'}
                variant="outline"
                size="sm"
                loading={upload.isPending}
                disabled={picking || upload.isPending}
                onPress={() => {
                  setPicking(true);
                  void choosePicture().finally(() => setPicking(false));
                }}
                icon={<ImagePlus size={14} color={colors.foreground} />}
              />
              {user?.avatarUrl ? (
                <Button
                  label="Remove"
                  variant="ghost"
                  size="sm"
                  loading={remove.isPending}
                  disabled={remove.isPending}
                  onPress={() => remove.mutate()}
                  icon={<Trash2 size={14} color={colors.mutedForeground} />}
                />
              ) : null}
            </View>

            <Text style={[styles.hint, { color: colors.mutedForeground }]}>
              PNG, JPG or WebP, up to 1 MB. Tap your photo to update.
            </Text>
          </View>
        </Card>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(90).duration(360)}>
        <Card>
          <CardHeader
            title="Profile information"
            subtitle="Organize your identity, contact details, work role, and bio."
          />

          <Text style={[styles.sectionEyebrow, { color: colors.brand1 }]}>
            IDENTITY &amp; CONTACT
          </Text>
          <FormInput
            control={control}
            name="name"
            label="Name"
            placeholder="Your full name"
            icon={<UserRound size={15} color={colors.mutedForeground} />}
          />
          <FormInput
            control={control}
            name="phone"
            label="Phone number"
            placeholder="+91 98765 43210"
            keyboardType="phone-pad"
            icon={<Phone size={15} color={colors.mutedForeground} />}
          />
          <Input
            label="Email"
            value={user?.email ?? ''}
            editable={false}
            hint="This is your sign-in address, so it cannot be changed here."
          />

          <View style={[styles.sectionDivider, { borderTopColor: colors.border }]}>
            <Text style={[styles.sectionEyebrow, { color: colors.brand1 }]}>
              WORK &amp; LOCATION
            </Text>
          </View>
          <FormInput
            control={control}
            name="jobTitle"
            label="Job title"
            placeholder="Warehouse Lead"
            icon={<Briefcase size={15} color={colors.mutedForeground} />}
          />
          <FormInput
            control={control}
            name="department"
            label="Department / Team"
            placeholder="Customer Operations"
            icon={<Building2 size={15} color={colors.mutedForeground} />}
          />
          <FormInput
            control={control}
            name="location"
            label="Location"
            placeholder="Mumbai, India · Remote"
            icon={<MapPin size={15} color={colors.mutedForeground} />}
          />
          <FormInput
            control={control}
            name="website"
            label="Website / Profile link"
            placeholder="https://linkedin.com/in/you"
            autoCapitalize="none"
            keyboardType="url"
            icon={<Globe size={15} color={colors.mutedForeground} />}
          />

          <View style={[styles.sectionDivider, { borderTopColor: colors.border }]}>
            <Text style={[styles.sectionEyebrow, { color: colors.brand1 }]}>
              SKILLS &amp; ABOUT YOU
            </Text>
          </View>
          <FormInput
            control={control}
            name="skills"
            label="Skills & focus areas"
            placeholder="Escalations, billing triage, QA"
            icon={<Sparkles size={15} color={colors.mutedForeground} />}
          />

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.skillRow}
          >
            {SKILL_SUGGESTIONS.map((item) => {
              const active = skillsValue
                .split(',')
                .map((s) => s.trim().toLowerCase())
                .includes(item.toLowerCase());
              return (
                <Pressable
                  key={item}
                  onPress={() => toggleSkill(item)}
                  style={[
                    styles.skillChip,
                    {
                      backgroundColor: active ? colors.brandSoft : colors.background,
                      borderColor: active ? colors.brand1 : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.skillChipText,
                      { color: active ? colors.brand1 : colors.mutedForeground },
                    ]}
                  >
                    {active ? `✓ ${item}` : `+ ${item}`}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <FormTextarea
            control={control}
            name="bio"
            label="Bio"
            placeholder="A line about you and what you look after"
            rows={3}
            hint="Up to 300 characters."
          />

          <View style={styles.buttonRow}>
            <Button
              label={update.isPending ? 'Saving…' : 'Save changes'}
              onPress={() => void handleSubmit((values) => update.mutate(values))()}
              loading={update.isPending}
              disabled={update.isPending}
              fullWidth
              size="lg"
              icon={update.isPending ? undefined : <Save size={15} color={colors.primaryForeground} />}
            />
          </View>
        </Card>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(140).duration(360)}>
        <Card>
          <CardHeader
            title="Account & security"
            subtitle="Your role, join date, and password settings."
          />
          <View style={styles.accountGrid}>
            <View style={[styles.detailBox, { backgroundColor: colors.muted }]}>
              <Text style={[styles.detailLabel, { color: colors.mutedForeground }]}>ROLE</Text>
              <Text style={[styles.detailValue, { color: colors.foreground }]}>
                {user?.role ?? ''}
              </Text>
            </View>
            <View style={[styles.detailBox, { backgroundColor: colors.muted }]}>
              <Text style={[styles.detailLabel, { color: colors.mutedForeground }]}>
                MEMBER SINCE
              </Text>
              <Text style={[styles.detailValue, { color: colors.foreground }]} numberOfLines={1}>
                {formatMemberSince(user?.memberSince) ?? 'Unknown'}
              </Text>
            </View>
          </View>

          <Button
            label={user?.hasPassword === false ? 'Set a password' : 'Change password'}
            variant="outline"
            fullWidth
            onPress={() => setPasswordOpen(true)}
            icon={<KeyRound size={15} color={colors.foreground} />}
          />
        </Card>
      </Animated.View>

      {isWelcome ? (
        <Button
          label="Skip to dashboard"
          variant="ghost"
          fullWidth
          onPress={() => router.replace('/dashboard')}
          icon={<ArrowRight size={15} color={colors.mutedForeground} />}
        />
      ) : (
        <Button
          label="Back to settings"
          variant="ghost"
          fullWidth
          onPress={() => router.dismissTo('/settings')}
        />
      )}

      <ChangePasswordDialog
        open={passwordOpen}
        onClose={() => setPasswordOpen(false)}
        hasPassword={user?.hasPassword !== false}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  welcomeHairline: { position: 'absolute', top: 0, left: 0, right: 0, height: 3.5 },
  welcomeEyebrow: { fontSize: 10.5, fontWeight: '700', letterSpacing: 1.4, marginTop: 2 },
  welcomeTitle: { fontSize: 18, fontWeight: '700', letterSpacing: -0.3 },
  welcomeSub: { fontSize: 13, lineHeight: 18 },
  photoBox: {
    alignItems: 'center',
    borderRadius: radius.xl,
    borderWidth: 1,
    borderStyle: 'dashed',
    padding: spacing.lg,
    gap: spacing.md,
  },
  avatarWrap: { position: 'relative' },
  cameraBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 28,
    height: 28,
    borderRadius: radius.full,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  identityMeta: { alignItems: 'center', gap: 2 },
  identityName: { fontSize: 16, fontWeight: '700' },
  identityEmail: { fontSize: 12 },
  pictureActions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.sm },
  hint: { fontSize: 11, lineHeight: 16, textAlign: 'center' },
  sectionEyebrow: { fontSize: 10.5, fontWeight: '700', letterSpacing: 1.3 },
  sectionDivider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: spacing.md,
    marginTop: spacing.xs,
  },
  skillRow: { gap: spacing.xs, paddingVertical: 2 },
  skillChip: {
    borderRadius: radius.full,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  skillChipText: { fontSize: 11.5, fontWeight: '600' },
  buttonRow: { marginTop: spacing.sm },
  accountGrid: { flexDirection: 'row', gap: spacing.sm },
  detailBox: {
    flex: 1,
    borderRadius: radius.xl,
    padding: spacing.md,
    gap: 3,
  },
  detailLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  detailValue: { fontSize: 13, fontWeight: '600', textTransform: 'capitalize' },
});
