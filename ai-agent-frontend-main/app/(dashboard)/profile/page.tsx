import { UserRound } from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { ProfileForm } from '@/components/profile/profile-form';

export default function ProfilePage() {
  return (
    <>
      <PageHeader
        icon={UserRound}
        title="Your profile"
        description="Your picture, your details and your account."
      />
      <ProfileForm />
    </>
  );
}
