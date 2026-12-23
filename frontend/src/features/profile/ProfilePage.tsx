import { useQuery } from '@tanstack/react-query'
import { PageHeader } from '@/components/common/PageHeader'
import { ErrorState, LoadingState } from '@/components/feedback/states'
import { toApiError } from '@/services/api/errors'
import { profileApi } from './api'
import { ProfileForm } from './ProfileForm'

export function ProfilePage() {
  const profile = useQuery({ queryKey: ['profile'], queryFn: ({ signal }) => profileApi.get(signal) })

  return (
    <>
      <PageHeader title="Profile" description="Your account details." />
      {profile.isPending && <LoadingState label="Loading your profile" />}
      {profile.isError && <ErrorState message={toApiError(profile.error).message} onRetry={() => void profile.refetch()} />}
      {profile.data && <ProfileForm user={profile.data} />}
    </>
  )
}
