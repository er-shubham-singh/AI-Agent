'use client';

import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch, type Control } from 'react-hook-form';
import {
  Briefcase,
  Building2,
  Globe,
  KeyRound,
  Mail,
  MapPin,
  Phone,
  Save,
  Sparkles,
  UserRound,
} from 'lucide-react';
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
import { cn } from '@/lib/utils';
import { useAuth } from '@/providers/auth-provider';

const BIO_MAX = 300;
const SKILL_SUGGESTIONS = [
  'Support Triage',
  'Escalations',
  'Billing Ops',
  'Approvals',
  'Workflow QA',
  'Data Extraction',
] as const;

/**
 * The "12/300" counter under the bio box.
 *
 * It lives in its own component so a keystroke only re-renders the counter
 * and not the whole form with the picture and the password dialog in it.
 */
function BioCounter({ control }: { control: Control<ProfileInput> }) {
  const bio = useWatch({ control, name: 'bio' }) ?? '';
  return (
    <span className="text-xs text-muted-foreground tabular-nums">
      {bio.length}/{BIO_MAX}
    </span>
  );
}

/**
 * Quick-add chips for mobile users to toggle skills without typing every word.
 */
function SkillSuggestionChips({
  control,
  onSelect,
}: {
  control: Control<ProfileInput>;
  onSelect: (nextValue: string) => void;
}) {
  const raw = useWatch({ control, name: 'skills' }) ?? '';
  const selected = raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const toggle = (label: string) => {
    const exists = selected.some((s) => s.toLowerCase() === label.toLowerCase());
    const next = exists
      ? selected.filter((s) => s.toLowerCase() !== label.toLowerCase())
      : [...selected, label];
    onSelect(next.join(', '));
  };

  return (
    <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pt-1 pb-0.5">
      {SKILL_SUGGESTIONS.map((item) => {
        const active = selected.some((s) => s.toLowerCase() === item.toLowerCase());
        return (
          <button
            key={item}
            type="button"
            onClick={() => toggle(item)}
            className={cn(
              'shrink-0 cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-colors active:scale-95',
              active
                ? 'border-brand-1/40 bg-brand-soft text-brand-1'
                : 'border-border/80 bg-background/70 text-muted-foreground hover:border-brand-1/35 hover:text-foreground',
            )}
          >
            {active ? `✓ ${item}` : `+ ${item}`}
          </button>
        );
      })}
    </div>
  );
}

/**
 * The profile of the signed-in user: the picture, structured details that can
 * be changed cleanly on mobile & desktop, and account security info.
 */
export function ProfileForm() {
  const { user } = useAuth();
  const update = useUpdateProfile();
  const [passwordOpen, setPasswordOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors },
  } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user.name,
      jobTitle: user.jobTitle ?? '',
      phone: user.phone ?? '',
      bio: user.bio ?? '',
      department: user.department ?? '',
      location: user.location ?? '',
      website: user.website ?? '',
      skills: user.skills ?? '',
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
      department: user.department ?? '',
      location: user.location ?? '',
      website: user.website ?? '',
      skills: user.skills ?? '',
    });
  }, [
    reset,
    user.name,
    user.jobTitle,
    user.phone,
    user.bio,
    user.department,
    user.location,
    user.website,
    user.skills,
  ]);

  const submitProfile = (values: ProfileInput) => {
    const payload: ProfileInput = {
      name: values.name,
      jobTitle: values.jobTitle,
      phone: values.phone,
      bio: values.bio,
    };
    if (values.department || user.department) payload.department = values.department ?? '';
    if (values.location || user.location) payload.location = values.location ?? '';
    if (values.website || user.website) payload.website = values.website ?? '';
    if (values.skills || user.skills) payload.skills = values.skills ?? '';
    update.mutate(payload);
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <Card className="glass-card rounded-2xl">
        <CardHeader className="pb-3 sm:pb-4">
          <CardTitle className="text-base sm:text-lg">Picture</CardTitle>
          <CardDescription className="text-xs sm:text-sm">
            Your picture appears in the sidebar, top bar, and across team lists.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AvatarPicker />
        </CardContent>
      </Card>

      <Card className="glass-card rounded-2xl">
        <CardHeader className="pb-3 sm:pb-4">
          <CardTitle className="text-base sm:text-lg">Profile information</CardTitle>
          <CardDescription className="text-xs sm:text-sm">
            Organize your identity, contact details, work role, and personal bio.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-6" noValidate onSubmit={handleSubmit(submitProfile)}>
            {/* Section 1: Basic Identity & Contact */}
            <div className="space-y-3">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] text-brand-1 uppercase">
                <UserRound className="size-3.5" />
                Identity &amp; Contact
              </p>
              <div className="grid gap-3.5 sm:grid-cols-2 sm:gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="profile-name" className="text-xs font-medium">
                    Name
                  </Label>
                  <div className="relative">
                    <UserRound className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="profile-name"
                      autoComplete="name"
                      placeholder="Your full name"
                      className="h-11 rounded-xl bg-background/75 pl-10 text-sm"
                      aria-invalid={!!errors.name}
                      {...register('name')}
                    />
                  </div>
                  {errors.name && (
                    <p className="text-xs text-destructive">{errors.name.message}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="profile-phone" className="text-xs font-medium">
                    Phone number
                  </Label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="profile-phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="+91 98765 43210"
                      className="h-11 rounded-xl bg-background/75 pl-10 text-sm"
                      aria-invalid={!!errors.phone}
                      {...register('phone')}
                    />
                  </div>
                  {errors.phone && (
                    <p className="text-xs text-destructive">{errors.phone.message}</p>
                  )}
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="profile-email" className="text-xs font-medium">
                    Email
                  </Label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="profile-email"
                      type="email"
                      value={user.email}
                      readOnly
                      disabled
                      className="h-11 rounded-xl pl-10 text-sm"
                    />
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    This is your sign-in address, so it cannot be changed here.
                  </p>
                </div>
              </div>
            </div>

            {/* Section 2: Work & Location */}
            <div className="space-y-3 border-t border-border/70 pt-5">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] text-brand-1 uppercase">
                <Briefcase className="size-3.5" />
                Work &amp; Location
              </p>
              <div className="grid gap-3.5 sm:grid-cols-2 sm:gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="profile-job-title" className="text-xs font-medium">
                    Job title
                  </Label>
                  <div className="relative">
                    <Briefcase className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="profile-job-title"
                      placeholder="Warehouse Lead"
                      className="h-11 rounded-xl bg-background/75 pl-10 text-sm"
                      aria-invalid={!!errors.jobTitle}
                      {...register('jobTitle')}
                    />
                  </div>
                  {errors.jobTitle && (
                    <p className="text-xs text-destructive">{errors.jobTitle.message}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="profile-department" className="text-xs font-medium">
                    Department / Team
                  </Label>
                  <div className="relative">
                    <Building2 className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="profile-department"
                      placeholder="Customer Operations"
                      className="h-11 rounded-xl bg-background/75 pl-10 text-sm"
                      aria-invalid={!!errors.department}
                      {...register('department')}
                    />
                  </div>
                  {errors.department && (
                    <p className="text-xs text-destructive">{errors.department.message}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="profile-location" className="text-xs font-medium">
                    Location
                  </Label>
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="profile-location"
                      placeholder="Mumbai, India · Remote"
                      className="h-11 rounded-xl bg-background/75 pl-10 text-sm"
                      aria-invalid={!!errors.location}
                      {...register('location')}
                    />
                  </div>
                  {errors.location && (
                    <p className="text-xs text-destructive">{errors.location.message}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="profile-website" className="text-xs font-medium">
                    Website / Profile link
                  </Label>
                  <div className="relative">
                    <Globe className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="profile-website"
                      type="url"
                      placeholder="https://linkedin.com/in/you"
                      className="h-11 rounded-xl bg-background/75 pl-10 text-sm"
                      aria-invalid={!!errors.website}
                      {...register('website')}
                    />
                  </div>
                  {errors.website && (
                    <p className="text-xs text-destructive">{errors.website.message}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Section 3: Skills & Bio */}
            <div className="space-y-3.5 border-t border-border/70 pt-5">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] text-brand-1 uppercase">
                <Sparkles className="size-3.5" />
                Skills &amp; About You
              </p>

              <div className="space-y-1.5">
                <Label htmlFor="profile-skills" className="text-xs font-medium">
                  Skills &amp; focus areas
                </Label>
                <Input
                  id="profile-skills"
                  placeholder="Escalations, billing triage, QA"
                  className="h-11 rounded-xl bg-background/75 text-sm"
                  aria-invalid={!!errors.skills}
                  {...register('skills')}
                />
                <SkillSuggestionChips
                  control={control}
                  onSelect={(nextValue) =>
                    setValue('skills', nextValue, { shouldDirty: true, shouldValidate: true })
                  }
                />
                {errors.skills && (
                  <p className="text-xs text-destructive">{errors.skills.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="profile-bio" className="text-xs font-medium">
                    Bio
                  </Label>
                  <BioCounter control={control} />
                </div>
                <Textarea
                  id="profile-bio"
                  rows={3}
                  placeholder="A line about you and what you look after"
                  className="rounded-xl bg-background/75 text-sm"
                  aria-invalid={!!errors.bio}
                  {...register('bio')}
                />
                {errors.bio && <p className="text-xs text-destructive">{errors.bio.message}</p>}
              </div>
            </div>

            <div className="border-t border-border/70 pt-4">
              <Button
                type="submit"
                className="btn-sheen bg-brand-gradient shadow-brand h-11 w-full rounded-full px-6 text-sm font-semibold text-white hover:brightness-105 sm:h-10 sm:w-auto"
                disabled={update.isPending}
              >
                <Save className="size-4 sm:size-3.5" />
                {update.isPending ? 'Saving…' : 'Save changes'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="glass-card rounded-2xl">
        <CardHeader className="pb-3 sm:pb-4">
          <CardTitle className="text-base sm:text-lg">Account &amp; security</CardTitle>
          <CardDescription className="text-xs sm:text-sm">
            Your role, join date, and password settings.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <dl className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-border/60 bg-background/60 px-3 py-2.5">
              <dt className="text-[10px] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                Role
              </dt>
              <dd className="mt-0.5 text-sm font-medium capitalize">{user.role}</dd>
            </div>
            <div className="rounded-xl border border-border/60 bg-background/60 px-3 py-2.5">
              <dt className="text-[10px] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                Member since
              </dt>
              <dd className="mt-0.5 text-sm font-medium">
                {formatMemberSince(user.memberSince) ?? 'Unknown'}
              </dd>
            </div>
          </dl>

          <div className="flex flex-col gap-3 rounded-xl border border-border/70 bg-background/55 px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-sm font-medium">Password</p>
              <p className="text-xs text-muted-foreground">
                {user.hasPassword === false
                  ? 'Signed in with Google — add a password to sign in with email too.'
                  : 'Change the password you sign in with.'}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-9 w-full rounded-full sm:w-auto"
              onClick={() => setPasswordOpen(true)}
            >
              <KeyRound className="size-3.5" />
              {user.hasPassword === false ? 'Set a password' : 'Change password'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <ChangePasswordDialog
        open={passwordOpen}
        onOpenChange={setPasswordOpen}
        hasPassword={user.hasPassword !== false}
      />
    </div>
  );
}
