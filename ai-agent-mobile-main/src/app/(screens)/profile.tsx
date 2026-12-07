import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { ImagePlus, KeyRound, Trash2 } from 'lucide-react-native';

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

export default function ProfileScreen() {
  const { user } = useAuth();
  const { colors } = useTheme();
  const toast = useToast();
  const router = useRouter();

  const update = useUpdateProfile();
  const upload = useUploadAvatar();
  const remove = useRemoveAvatar();

  const [passwordOpen, setPasswordOpen] = useState(false);
  const [picking, setPicking] = useState(false);

  const { control, handleSubmit, reset } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name ?? '',
      jobTitle: user?.jobTitle ?? '',
      phone: user?.phone ?? '',
      bio: user?.bio ?? '',
    },
  });

  // The stored profile is the truth: after a save the fields show what the
  // server kept.
  useEffect(() => {
    reset({
      name: user?.name ?? '',
      jobTitle: user?.jobTitle ?? '',
      phone: user?.phone ?? '',
      bio: user?.bio ?? '',
    });
  }, [reset, user?.name, user?.jobTitle, user?.phone, user?.bio]);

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
      // The server checks the size and the real content of the file too.
      if (asset.fileSize && asset.fileSize > AVATAR_MAX_BYTES) {
        toast.error('The picture is too large (1 MB maximum).');
        return;
      }

      upload.mutate({
        uri: asset.uri,
        name: asset.fileName ?? 'avatar.jpg',
        mimeType: asset.mimeType ?? 'image/jpeg',
        size: asset.fileSize,
      });
    } catch (error) {
      // The picker can fail when the permission is refused or the photo app
      // is not available. It must not become an unhandled rejection.
      toast.error(getErrorMessage(error, 'Could not open your photos.'));
    }
  }

  return (
    <Screen title="Your profile" subtitle="Your picture, your details and your account." back>
      <Card>
        <CardHeader
          title="Picture"
          subtitle="Your picture appears next to your name in the app."
        />
        <View style={styles.pictureRow}>
          <UserAvatar name={user?.name ?? ''} avatarUrl={user?.avatarUrl} size={72} />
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
        </View>
        <Text style={[styles.hint, { color: colors.mutedForeground }]}>
          PNG, JPG or WebP, up to 1 MB. The picture is checked by what the file really is, not by
          its name.
        </Text>
      </Card>

      <Card>
        <CardHeader title="Details" subtitle="How your name and contact details are shown." />
        <FormInput control={control} name="name" label="Name" placeholder="Your full name" />
        <FormInput
          control={control}
          name="jobTitle"
          label="Job title"
          placeholder="Warehouse Lead"
        />
        <FormInput
          control={control}
          name="phone"
          label="Phone number"
          placeholder="+91 98765 43210"
          keyboardType="phone-pad"
        />
        <FormTextarea
          control={control}
          name="bio"
          label="Bio"
          placeholder="A line about you and what you look after"
          rows={3}
          hint="Up to 300 characters."
        />

        <Input label="Email" value={user?.email ?? ''} editable={false} hint="This is your sign-in address, so it cannot be changed here." />

        <View style={styles.buttonRow}>
          <Button
            label={update.isPending ? 'Saving…' : 'Save changes'}
            onPress={() => void handleSubmit((values) => update.mutate(values))()}
            loading={update.isPending}
            disabled={update.isPending}
            fullWidth
            size="lg"
          />
        </View>
      </Card>

      <Card>
        <CardHeader title="Account" subtitle="Your role and when you joined." />
        <View style={[styles.detailRow, { backgroundColor: colors.muted }]}>
          <Text style={[styles.detailLabel, { color: colors.mutedForeground }]}>ROLE</Text>
          <Text style={[styles.detailValue, { color: colors.foreground }]}>
            {user?.role ?? ''}
          </Text>
        </View>
        <View style={[styles.detailRow, { backgroundColor: colors.muted }]}>
          <Text style={[styles.detailLabel, { color: colors.mutedForeground }]}>MEMBER SINCE</Text>
          <Text style={[styles.detailValue, { color: colors.foreground }]}>
            {formatMemberSince(user?.memberSince) ?? 'Unknown'}
          </Text>
        </View>
        <Button
          label="Change password"
          variant="outline"
          fullWidth
          onPress={() => setPasswordOpen(true)}
          icon={<KeyRound size={15} color={colors.foreground} />}
        />
      </Card>

      <Button label="Back to settings" variant="ghost" fullWidth onPress={() => router.dismissTo('/settings')} />

      <ChangePasswordDialog open={passwordOpen} onClose={() => setPasswordOpen(false)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  pictureRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  pictureActions: { gap: spacing.sm, flex: 1 },
  hint: { fontSize: 11, lineHeight: 16 },
  buttonRow: { marginTop: spacing.sm },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: radius.md,
    padding: spacing.md,
  },
  detailLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  detailValue: { fontSize: 13, textTransform: 'capitalize' },
});
