import { useAppSelector } from '@/app/hooks'
import { useGetMsisdnListQuery, useGetUsageSummaryQuery } from '@/features/dashboard/api/dashboardApi'
import { ProfileAccountSummary } from '@/features/profile/components/ProfileAccountSummary'
import { ProfileHero } from '@/features/profile/components/ProfileHero'
import { ProfileIdentity } from '@/features/profile/components/ProfileIdentity'
import { ProfileNumbers } from '@/features/profile/components/ProfileNumbers'
import { ProfileSecurity } from '@/features/profile/components/ProfileSecurity'

export default function ProfilePage() {
  const activeMsisdn = useAppSelector((state) => state.auth.activeMsisdn)
  const { isFetching: usageFetching } = useGetUsageSummaryQuery(activeMsisdn)
  const { isFetching: linesFetching } = useGetMsisdnListQuery()

  return (
    <div>
      <ProfileHero msisdn={activeMsisdn} updating={usageFetching || linesFetching} />
      <ProfileAccountSummary msisdn={activeMsisdn} />

      <div className="mt-10 grid gap-10 lg:mt-16 lg:grid-cols-12 lg:items-start lg:gap-16">
        <div className="lg:col-span-7">
          <ProfileNumbers />
        </div>
        <div className="flex flex-col gap-10 lg:col-span-5">
          <ProfileIdentity />
          <ProfileSecurity />
        </div>
      </div>
    </div>
  )
}