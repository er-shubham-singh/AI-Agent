'use client';

import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch, type Control } from 'react-hook-form';
import { KeyRound, Save } from 'lucide-react';
import { ChangePasswordDialog } from '@/components/auth/change-password-dialog';
import { AvatarPicker } from '@/components/profile/avatar-picker';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useUpdateProfile } from '@/hooks/useProfile';
import { formatMemberSince } from '@/lib/avatar';
import { profileSchema, type ProfileInput } from '@/lib/validations/profile';
import { useAuth } from '@/providers/auth-provider';

const BIO_MAX = 300;

/**
 * The "12/300" counter under the bio box.
 *
 * It lives in its own component so a keystroke only re-renders the counter
 * and not the whole form with the picture and the password dialog in it.
 */
function BioCounter({ control }: { control: Control<ProfileInput> }) {
  const bio = useWatch({ control, name: 'bio' }) ?? '';
  return (
    <span className="text-xs text-muted-foreground">
      {bio.length}/{BIO_MAX}
    </span>
  );
}

/**
 * The profile of the signed-in user: the picture, the details that can be
 * changed and the ones that cannot.
 */
export function ProfileForm() {
  const { user } = useAuth();
  const update = useUpdateProfile();
  const [passwordOpen, setPasswordOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user.name,
      jobTitle: user.jobTitle ?? '',
      phone: user.phone ?? '',
      bio: user.bio ?? '',
    },
  });

  // The stored profile is the truth: after a save the fields show what the
  // server kept.
  useEffect(() => {
    reset({
      name: user.name,
      jobTitle: user.jobTitle ?? '',
      phone: user.phone ?? '',
      bio: user.bio ?? '',
    });
  }, [reset, user.name, user.jobTitle, user.phone, user.bio]);

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader>
          <CardTitle>Picture</CardTitle>
          <CardDescription>
            Your picture appears in the sidebar, in the top bar and next to your
            name in the team list.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AvatarPicker />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Details</CardTitle>
          <CardDescription>How your name and contact details are shown.</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            className="space-y-4"
            noValidate
            onSubmit={handleSubmit((values) => update.mutate(values))}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="profile-name">Name</Label>
                <Input
                  id="profile-name"
                  autoComplete="name"
                  placeholder="Your full name"
                  aria-invalid={!!errors.name}
                  {...register('name')}
                />
                {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="profile-job-title">Job title</Label>
                <Input
                  id="profile-job-title"
                  placeholder="Warehouse Lead"
                  aria-invalid={!!errors.jobTitle}
                  {...register('jobTitle')}
                />
                {errors.jobTitle && (
                  <p className="text-sm text-destructive">{errors.jobTitle.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="profile-phone">Phone number</Label>
                <Input
                  id="profile-phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="+91 98765 43210"
                  aria-invalid={!!errors.phone}
                  {...register('phone')}
                />
                {errors.phone && <p className="text-sm text-destructive">{errors.phone.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="profile-email">Email</Label>
                <Input id="profile-email" type="email" value={user.email} readOnly disabled />
                <p className="text-xs text-muted-foreground">
                  This is your sign-in address, so it cannot be changed here.
                </p>
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="profile-bio">Bio</Label>
                  <BioCounter control={control} />
                </div>
                <Textarea
                  id="profile-bio"
                  rows={3}
                  placeholder="A line about you and what you look after"
                  aria-invalid={!!errors.bio}
                  {...register('bio')}
                />
                {errors.bio && <p className="text-sm text-destructive">{errors.bio.message}</p>}
              </div>
            </div>

            <Button
              type="submit"
              className="bg-brand-gradient shadow-brand text-white hover:brightness-105"
              disabled={update.isPending}
            >
              <Save className="size-3.5" />
              {update.isPending ? 'Saving…' : 'Save changes'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Account</CardTitle>
          <CardDescription>Your role and when you joined.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <dl className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg bg-muted/50 px-3 py-2">
              <dt className="text-[10px] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                Role
              </dt>
              <dd className="mt-0.5 text-sm capitalize">{user.role}</dd>
            </div>
            <div className="rounded-lg bg-muted/50 px-3 py-2">
              <dt className="text-[10px] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                Member since
              </dt>
              <dd className="mt-0.5 text-sm">
                {formatMemberSince(user.memberSince) ?? 'Unknown'}
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border px-3 py-2.5">
            <div className="min-w-0">
              <p className="text-sm font-medium">Password</p>
              <p className="text-xs text-muted-foreground">
                Change the password you sign in with.
              </p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={() => setPasswordOpen(true)}>
              <KeyRound className="size-3.5" />
              Change password
            </Button>
          </div>
        </CardContent>
      </Card>

      <ChangePasswordDialog open={passwordOpen} onOpenChange={setPasswordOpen} />
    </div>
  );
}
