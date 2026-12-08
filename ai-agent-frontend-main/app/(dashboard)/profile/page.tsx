import { Suspense } from 'react';
import { UserRound } from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { ProfileForm } from '@/components/profile/profile-form';
import { ProfileWelcomeBanner } from '@/components/profile/profile-welcome-banner';

export default function ProfilePage() {
  return (
    <>
      <PageHeader
        icon={UserRound}
        title="Your profile"
        description="Upload your photo, update your details, and manage your account."
      />
      <Suspense fallback={null}>
        <ProfileWelcomeBanner />
      </Suspense>
      <ProfileForm />
    </>
  );
}
