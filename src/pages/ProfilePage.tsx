import { useTranslation } from 'react-i18next'
import { FamilyQuotaManager } from '@/features/profile/components/FamilyQuotaManager'
import { ProfileForm } from '@/features/profile/components/ProfileForm'

export default function ProfilePage() {
  const { t } = useTranslation()

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">{t('profile.title')}</h1>
        <p className="mt-1 text-sm text-slate-600">{t('profile.subtitle')}</p>
      </header>

      <div className="grid gap-5 xl:grid-cols-[1fr_1.35fr] xl:items-start">
        <ProfileForm />
        <FamilyQuotaManager />
      </div>
    </div>
  )
}
