import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import catalogWaveDesktop from '@/assets/svg/decorative/catalog-wave-desktop.svg'
import catalogWaveMobile from '@/assets/svg/decorative/catalog-wave-mobile.svg'
import userPrimary from '@/assets/svg/icons/user-primary.svg'
import userTeal from '@/assets/svg/icons/user-teal.svg'
import warningTrianglePrimary from '@/assets/svg/icons/warning-triangle-primary.svg'
import { SkeletonBar } from '@/components/atoms/SkeletonBar'
import { Spinner } from '@/components/atoms/Spinner'
import { useAppSelector } from '@/app/hooks'
import {
  useAddFamilyMemberMutation,
  useGetFamilyQuotaQuery,
  useUpdateFamilyAllocationsMutation,
  type FamilyMember,
} from '@/features/profile/api/profileApi'
import { getApiErrorMessage } from '@/utils/apiError'
import { maskMsisdn } from '@/utils/format'
import { cn } from '@/utils/cn'

const SKELETON_STYLE = { backgroundColor: '#FDE8E8' } as const

const INPUT_CLASS =
  'w-full rounded-xl border border-[#E6BDB8] bg-white px-3.5 py-2.5 text-sm leading-5 text-[#141b2b] outline-none placeholder:text-[#8a6d68] focus:border-[#b70011] focus:ring-2 focus:ring-[#FFDAD6]'

const PRIMARY_BUTTON =
  'inline-flex min-h-12 items-center justify-center rounded-full bg-[#b70011] px-7 text-sm leading-5 font-semibold text-white transition-colors hover:bg-[#dc2626] disabled:cursor-not-allowed disabled:bg-[#E6BDB8] disabled:text-white'

const OUTLINE_BUTTON =
  'inline-flex min-h-12 items-center justify-center rounded-full border border-[#E6BDB8] bg-white px-7 text-sm leading-5 font-medium text-[#141b2b] transition-colors hover:border-[#b70011] hover:text-[#b70011]'

/** Angka GB untuk tampilan Stitch: bulat tanpa desimal, pecahan memakai koma. */
function formatGbValue(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1).replace('.', ',')
}

function FamilyHero({ activeMsisdn, updating }: { activeMsisdn: string; updating: boolean }) {
  const { t } = useTranslation()
  return (
    <section className="catalog-hero-gradient relative overflow-hidden rounded-[28px] px-5 pt-6 pb-28 text-white lg:px-8 lg:pt-8 lg:pb-32">
      <div className="relative z-10 space-y-4 lg:space-y-5">
        <p className="text-sm leading-5 text-white/90 lg:text-base">{t('family.eyebrow')}</p>
        <h1 className="text-[28px] leading-9 font-bold tracking-tight lg:text-[40px] lg:leading-[48px]">
          {t('family.title')}
        </h1>
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-2.5 rounded-full bg-white px-4 py-2.5 text-[#141b2b] shadow-[0_4px_16px_-4px_rgba(17,24,39,0.18)]">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#DFF3EE]">
              <img src={userTeal} alt="" aria-hidden="true" className="h-4 w-4" />
            </span>
            <span className="text-sm leading-5 font-medium whitespace-nowrap tabular-nums lg:text-base">
              {t('dashboard.activeNumber')} {maskMsisdn(activeMsisdn)}
            </span>
          </div>
          {updating && (
            <span
              role="status"
              className="inline-flex items-center gap-2.5 rounded-full bg-white px-4 py-2.5 text-sm leading-5 font-medium whitespace-nowrap text-[#b70011] shadow-[0_4px_16px_-4px_rgba(17,24,39,0.18)] lg:text-base"
            >
              <Spinner className="size-4" />
              {t('family.updating')}
            </span>
          )}
        </div>
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute right-0 bottom-0 left-0 leading-none">
        <img src={catalogWaveMobile} alt="" className="block h-12 w-full lg:hidden" />
        <img src={catalogWaveDesktop} alt="" className="hidden h-[88px] w-full lg:block" />
      </div>
    </section>
  )
}

function QuotaRing({ percent }: { percent: number }) {
  const radius = 66
  const circumference = 2 * Math.PI * radius
  const clamped = Math.min(Math.max(percent, 0), 100)
  const offset = circumference * (1 - clamped / 100)

  return (
    <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90" aria-hidden="true">
      <circle cx="80" cy="80" r={radius} fill="none" stroke="#EEF0FF" strokeWidth="14" />
      <circle
        cx="80"
        cy="80"
        r={radius}
        fill="none"
        stroke="#B70011"
        strokeWidth="14"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
      />
    </svg>
  )
}

function FamilyLoading({ activeMsisdn }: { activeMsisdn: string }) {
  const { t } = useTranslation()
  return (
    <div>
      <FamilyHero activeMsisdn={activeMsisdn} updating />
      <div
        className="relative z-10 -mt-16 rounded-[28px] border border-[#E6BDB8]/40 bg-white px-5 py-6 shadow-[0_10px_28px_-12px_rgba(20,27,43,0.18)] lg:-mt-20 lg:px-10 lg:py-8"
        aria-busy="true"
        aria-label={t('family.loadingAria')}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[20px] leading-7 font-bold tracking-tight text-[#141b2b] lg:text-[24px] lg:leading-8">
            {t('family.summaryTitle')}
          </h2>
        </div>

        <div className="mt-6 grid items-center gap-5 lg:grid-cols-[176px_1fr_1fr_1fr]">
          <div
            aria-hidden="true"
            className="mx-auto h-40 w-40 animate-pulse rounded-full lg:mx-0 lg:h-44 lg:w-44"
            style={SKELETON_STYLE}
          />
          {[0, 1, 2].map((index) => (
            <div
              key={index}
              aria-hidden="true"
              className="hidden h-28 w-full animate-pulse lg:block"
              style={{ ...SKELETON_STYLE, borderRadius: 24 }}
            />
          ))}
          <div
            aria-hidden="true"
            className="h-16 w-full animate-pulse lg:hidden"
            style={{ ...SKELETON_STYLE, borderRadius: 24 }}
          />
        </div>

        <div className="mt-8 border-t border-[#E6BDB8]/50 pt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[20px] leading-7 font-bold tracking-tight text-[#141b2b] lg:text-[24px] lg:leading-8">
              {t('family.membersTitle')}
            </h2>
            <span className="inline-flex items-center gap-2 text-xs font-medium text-[#b70011] sm:text-sm lg:text-base">
              <Spinner className="size-3.5" />
              {t('family.fetchingMembers')}
            </span>
          </div>

          <div className="divide-y divide-[#E6BDB8]/50">
            {[0, 1, 2].map((index) => (
              <div key={index} className="grid items-center gap-4 py-5 lg:grid-cols-2">
                <div className="flex items-center gap-4">
                  <SkeletonBar className="h-12 w-12 shrink-0 rounded-full" style={SKELETON_STYLE} />
                  <div className="flex-1 space-y-2.5">
                    <SkeletonBar className="h-4 w-44" style={{ ...SKELETON_STYLE, borderRadius: 9999 }} />
                    <SkeletonBar className="h-3.5 w-28" style={{ ...SKELETON_STYLE, borderRadius: 9999 }} />
                  </div>
                </div>
                <SkeletonBar className="h-3 w-full lg:justify-self-end" style={{ ...SKELETON_STYLE, borderRadius: 9999 }} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

type Feedback = { tone: 'success' | 'error'; message: string }

export default function FamilyQuotaPage() {
  const { t } = useTranslation()
  const activeMsisdn = useAppSelector((state) => state.auth.activeMsisdn)
  const { data, isLoading, isError, isFetching, refetch } = useGetFamilyQuotaQuery()
  const [updateAllocations, { isLoading: isSaving }] = useUpdateFamilyAllocationsMutation()
  const [addFamilyMember, { isLoading: isAdding }] = useAddFamilyMemberMutation()

  const [isEditing, setIsEditing] = useState(false)
  const [edits, setEdits] = useState<Record<string, string>>({})
  const [feedback, setFeedback] = useState<Feedback | null>(null)

  const [showAddForm, setShowAddForm] = useState(false)
  const [newName, setNewName] = useState('')
  const [newMsisdn, setNewMsisdn] = useState('')
  const [newAllocation, setNewAllocation] = useState('')
  const [addError, setAddError] = useState<string | null>(null)

  if (isLoading) {
    return <FamilyLoading activeMsisdn={activeMsisdn} />
  }

  if (isError || !data) {
    return (
      <div>
        <FamilyHero activeMsisdn={activeMsisdn} updating={isFetching} />
        <div className="relative z-10 -mt-16 rounded-[28px] border border-[#E6BDB8]/40 bg-white px-5 py-6 shadow-[0_10px_28px_-12px_rgba(20,27,43,0.18)] lg:-mt-20 lg:px-10 lg:py-8">
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#E6BDB8]/60 bg-[#FDECEA] px-5 py-4"
          >
            <div className="flex items-start gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white">
                <img src={warningTrianglePrimary} alt="" aria-hidden="true" className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm leading-5 font-bold text-[#b70011] lg:text-base">{t('family.loadErrorTitle')}</p>
                <p className="mt-0.5 text-sm leading-5 text-[#5c403c]">{t('family.loadErrorBody')}</p>
              </div>
            </div>
            <button type="button" onClick={() => void refetch()} className={cn(PRIMARY_BUTTON, 'min-h-11 px-5')}>
              {t('family.retry')}
            </button>
          </div>
        </div>
      </div>
    )
  }

  const members = data.members
  const totalGb = data.totalGb
  const totalUsed = members.reduce((sum, member) => sum + member.usedGb, 0)
  const totalRemaining = totalGb - totalUsed
  const totalAllocation = members.reduce((sum, member) => sum + member.allocationGb, 0)
  const allocationSpace = totalGb - totalAllocation

  const draftFor = (member: FamilyMember) => edits[member.id] ?? String(member.allocationGb)
  const draftValueFor = (member: FamilyMember) => {
    const raw = draftFor(member).trim()
    return raw === '' ? Number.NaN : Number(raw)
  }
  const draftTotal = members.reduce((sum, member) => sum + (draftValueFor(member) || 0), 0)
  const hasChanges = members.some((member) => draftFor(member).trim() !== String(member.allocationGb))
  const hasInvalidDraft = members.some((member) => {
    const value = draftValueFor(member)
    return !Number.isInteger(value) || value < 0 || value < member.usedGb
  })
  const isOverLimit = draftTotal > totalGb

  const handleManageAllocation = () => {
    setFeedback(null)
    setAddError(null)
    setShowAddForm(false)
    setIsEditing(true)
  }

  const handleCancelEdit = () => {
    setEdits({})
    setIsEditing(false)
    setFeedback(null)
  }

  const handleToggleAddForm = () => {
    setFeedback(null)
    setAddError(null)
    setEdits({})
    setIsEditing(false)
    setShowAddForm((current) => !current)
  }

  const handleSaveAllocations = async () => {
    const allocations = members
      .filter((member) => draftFor(member).trim() !== String(member.allocationGb))
      .map((member) => ({ id: member.id, allocationGb: draftValueFor(member) }))
    if (allocations.length === 0 || hasInvalidDraft || isOverLimit) return
    setFeedback(null)
    try {
      await updateAllocations({ allocations }).unwrap()
      setEdits({})
      setIsEditing(false)
      setFeedback({ tone: 'success', message: t('family.allocationSaved') })
    } catch (err) {
      setFeedback({ tone: 'error', message: getApiErrorMessage(err) })
    }
  }

  const handleAddMember = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setAddError(null)
    setFeedback(null)

    const name = newName.trim()
    if (name.length < 3) {
      setAddError(t('validation.nameMin'))
      return
    }
    const msisdn = newMsisdn.replace(/\s/g, '')
    if (!/^08\d{8,12}$/.test(msisdn)) {
      setAddError(t('validation.msisdn'))
      return
    }
    const allocation = newAllocation.trim() === '' ? Number.NaN : Number(newAllocation)
    if (!Number.isInteger(allocation) || allocation < 0) {
      setAddError(t('validation.familyAllocation'))
      return
    }
    if (totalAllocation + allocation > totalGb) {
      setAddError(t('family.overLimit'))
      return
    }

    try {
      await addFamilyMember({ name, msisdn, allocationGb: allocation }).unwrap()
      setNewName('')
      setNewMsisdn('')
      setNewAllocation('')
      setShowAddForm(false)
      setFeedback({ tone: 'success', message: t('family.memberAdded', { name }) })
    } catch (err) {
      setAddError(getApiErrorMessage(err))
    }
  }

  const ringPercent = totalGb > 0 ? (totalRemaining / totalGb) * 100 : 0

  return (
    <div>
      <FamilyHero activeMsisdn={activeMsisdn} updating={isFetching && !isLoading} />

      <div className="relative z-10 -mt-16 rounded-[28px] border border-[#E6BDB8]/40 bg-white px-5 py-6 shadow-[0_10px_28px_-12px_rgba(20,27,43,0.18)] lg:-mt-20 lg:px-10 lg:py-8">
        <h2 className="sr-only">{t('family.summaryTitle')}</h2>

        <div className="grid items-center gap-6 lg:grid-cols-[176px_1fr_1fr_1fr]">
          <div className="relative mx-auto h-40 w-40 lg:h-44 lg:w-44">
            <QuotaRing percent={ringPercent} />
            <div className="absolute inset-0 flex flex-col items-center justify-center px-5 text-center">
              <p className="text-[17px] leading-5 font-bold tracking-tight whitespace-nowrap text-[#141b2b] lg:text-lg">
                {t('family.remainingValue', { value: formatGbValue(totalRemaining) })}
              </p>
              <p className="mt-1 text-sm leading-5 text-[#5c403c]">
                {t('family.ringTotal', { total: formatGbValue(totalGb) })}
              </p>
            </div>
          </div>

          <div className="hidden rounded-3xl border border-[#E6BDB8]/50 bg-[#F8F9FF] px-5 py-4 lg:block">
            <p className="text-sm leading-5 text-[#5c403c]">{t('family.sharedLabel')}</p>
            <p className="mt-2 text-[22px] leading-7 font-bold tracking-tight text-[#141b2b]">
              {t('family.sharedValue', { value: formatGbValue(totalGb) })}
            </p>
          </div>
          <div className="hidden rounded-3xl border border-[#E6BDB8]/50 bg-[#F8F9FF] px-5 py-4 lg:block">
            <p className="text-sm leading-5 text-[#5c403c]">{t('family.usedLabel')}</p>
            <p className="mt-2 text-[22px] leading-7 font-bold tracking-tight text-[#b70011]">
              {t('family.usedValue', { value: formatGbValue(totalUsed) })}
            </p>
          </div>
          <div className="hidden rounded-3xl border border-[#E6BDB8]/50 bg-[#F8F9FF] px-5 py-4 lg:block">
            <p className="text-sm leading-5 text-[#5c403c]">{t('family.remainingLabel')}</p>
            <p className="mt-2 text-[22px] leading-7 font-bold tracking-tight text-[#00665e]">
              {t('family.remainingValue', { value: formatGbValue(totalRemaining) })}
            </p>
          </div>

          <div className="grid grid-cols-3 items-start gap-3 text-center lg:hidden">
            <p className="text-sm leading-5 text-[#5c403c]">
              {t('family.sharedLabel')}
              <span className="mt-0.5 block font-medium text-[#141b2b] tabular-nums">
                {formatGbValue(totalGb)} GB
              </span>
            </p>
            <p className="text-sm leading-5 font-medium whitespace-nowrap text-[#141b2b] tabular-nums">
              {t('family.usedValue', { value: formatGbValue(totalUsed) })}
            </p>
            <p className="text-sm leading-5 font-medium whitespace-nowrap text-[#00665e] tabular-nums">
              {t('family.remainingValue', { value: formatGbValue(totalRemaining) })}
            </p>
          </div>
        </div>

        <div className="mt-8 border-t border-[#E6BDB8]/50 pt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[20px] leading-7 font-bold tracking-tight text-[#141b2b] lg:text-[24px] lg:leading-8">
              {t('family.membersTitle')}
            </h2>
            {isEditing && (
              <p
                role="status"
                className={cn(
                  'text-sm leading-5 font-medium tabular-nums',
                  isOverLimit ? 'font-bold text-[#b70011]' : 'text-[#5c403c]',
                )}
              >
                {t('family.draftTotal', {
                  draft: formatGbValue(draftTotal),
                  total: formatGbValue(totalGb),
                })}
              </p>
            )}
          </div>

          {members.length === 0 ? (
            <p className="mt-5 rounded-3xl border border-dashed border-[#E6BDB8] px-5 py-8 text-center text-sm leading-5 text-[#5c403c]">
              {t('family.emptyMembers')}
            </p>
          ) : (
            <ul className="divide-y divide-[#E6BDB8]/50">
              {members.map((member) => {
                const allocation = isEditing ? draftValueFor(member) : member.allocationGb
                const safeAllocation = Number.isFinite(allocation) && allocation > 0 ? allocation : 0
                const usedPercent = safeAllocation > 0 ? Math.min((member.usedGb / safeAllocation) * 100, 100) : 0
                const remaining = Math.max(safeAllocation - member.usedGb, 0)
                const belowUsed = isEditing && Number.isFinite(allocation) && allocation < member.usedGb

                return (
                  <li key={member.id} className="grid gap-3 py-5 lg:grid-cols-2 lg:items-center lg:gap-10">
                    <div className="flex items-center gap-4">
                      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#FDE8E6]">
                        <img src={userPrimary} alt="" aria-hidden="true" className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[17px] leading-6 font-bold tracking-tight text-[#141b2b] tabular-nums">
                          {maskMsisdn(member.msisdn)}
                        </p>
                        {isEditing ? (
                          <div className="mt-1.5">
                            <label
                              htmlFor={`family-allocation-${member.id}`}
                              className="block text-sm leading-5 font-medium text-[#5c403c]"
                            >
                              {t('family.allocationInputLabel')}
                            </label>
                            <div className="mt-1 flex items-center gap-2">
                              <input
                                id={`family-allocation-${member.id}`}
                                type="number"
                                min={member.usedGb}
                                step={1}
                                inputMode="numeric"
                                value={draftFor(member)}
                                aria-invalid={belowUsed || undefined}
                                onChange={(event) =>
                                  setEdits((prev) => ({ ...prev, [member.id]: event.target.value }))
                                }
                                className={cn(INPUT_CLASS, 'w-28 tabular-nums')}
                              />
                              <span className="text-sm leading-5 text-[#5c403c]">GB</span>
                            </div>
                            {belowUsed && (
                              <p role="alert" className="mt-1 text-xs leading-4 font-medium text-[#b70011]">
                                {t('family.belowUsed', { value: formatGbValue(member.usedGb) })}
                              </p>
                            )}
                          </div>
                        ) : (
                          <p className="text-sm leading-5 text-[#5c403c]">
                            {t('family.allocationLabel', { value: formatGbValue(member.allocationGb) })}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="w-full lg:ml-auto lg:max-w-md">
                      <div className="flex items-center justify-between gap-3 text-sm leading-5">
                        <span className="text-[#5c403c]">
                          {t('family.usedLine', { value: formatGbValue(member.usedGb) })}
                        </span>
                        <span className="font-medium whitespace-nowrap text-[#00665e] tabular-nums">
                          {t('family.remainingLine', { value: formatGbValue(remaining) })}
                        </span>
                      </div>
                      <div
                        role="progressbar"
                        aria-label={t('family.progressAria', {
                          name: member.name,
                          used: formatGbValue(member.usedGb),
                          allocation: formatGbValue(safeAllocation),
                        })}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={Math.round(usedPercent)}
                        className="mt-2 h-2.5 overflow-hidden rounded-full bg-[#EEF0FF]"
                      >
                        <div
                          className="h-full rounded-full bg-[#b70011] transition-[width]"
                          style={{ width: `${usedPercent}%` }}
                        />
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}

          {feedback && (
            <p
              role={feedback.tone === 'error' ? 'alert' : 'status'}
              className={cn(
                'mt-5 rounded-2xl px-4 py-3 text-sm leading-5 font-medium',
                feedback.tone === 'error' ? 'bg-[#FDECEA] text-[#b70011]' : 'bg-[#E6F5F1] text-[#00504a]',
              )}
            >
              {feedback.message}
            </p>
          )}

          {showAddForm && (
            <form
              onSubmit={handleAddMember}
              className="mt-6 space-y-4 rounded-3xl border border-[#E6BDB8]/60 bg-[#FFF6F5] p-5 lg:p-6"
            >
              <h3 className="text-lg leading-6 font-bold tracking-tight text-[#141b2b]">
                {t('family.addMemberTitle')}
              </h3>
              <div className="grid gap-4 lg:grid-cols-3">
                <div>
                  <label htmlFor="family-new-name" className="block text-sm leading-5 font-medium text-[#141b2b]">
                    {t('family.addMemberName')}
                  </label>
                  <input
                    id="family-new-name"
                    type="text"
                    value={newName}
                    onChange={(event) => setNewName(event.target.value)}
                    className={cn(INPUT_CLASS, 'mt-1.5')}
                  />
                </div>
                <div>
                  <label htmlFor="family-new-msisdn" className="block text-sm leading-5 font-medium text-[#141b2b]">
                    {t('family.addMemberMsisdn')}
                  </label>
                  <input
                    id="family-new-msisdn"
                    type="tel"
                    inputMode="tel"
                    value={newMsisdn}
                    onChange={(event) => setNewMsisdn(event.target.value)}
                    placeholder="0815…"
                    className={cn(INPUT_CLASS, 'mt-1.5 tabular-nums')}
                  />
                </div>
                <div>
                  <label
                    htmlFor="family-new-allocation"
                    className="block text-sm leading-5 font-medium text-[#141b2b]"
                  >
                    {t('family.addMemberAllocation')}
                  </label>
                  <input
                    id="family-new-allocation"
                    type="number"
                    min={0}
                    step={1}
                    inputMode="numeric"
                    value={newAllocation}
                    onChange={(event) => setNewAllocation(event.target.value)}
                    placeholder="0"
                    className={cn(INPUT_CLASS, 'mt-1.5 tabular-nums')}
                  />
                  <p className="mt-1.5 text-xs leading-4 text-[#5c403c]">
                    {t('family.addMemberAllocationHint', { value: formatGbValue(allocationSpace) })}
                  </p>
                </div>
              </div>

              {addError && (
                <p role="alert" className="rounded-2xl bg-[#FDECEA] px-4 py-3 text-sm leading-5 font-medium text-[#b70011]">
                  {addError}
                </p>
              )}

              <div className="flex flex-col gap-3 sm:flex-row">
                <button type="submit" disabled={isAdding} className={PRIMARY_BUTTON}>
                  {isAdding ? t('family.saving') : t('family.addMemberSubmit')}
                </button>
                <button type="button" onClick={() => setShowAddForm(false)} className={OUTLINE_BUTTON}>
                  {t('family.cancelEdit')}
                </button>
              </div>
            </form>
          )}

          <div className="mt-8 flex flex-col gap-3 lg:flex-row">
            {isEditing ? (
              <>
                <button
                  type="button"
                  disabled={isSaving || !hasChanges || hasInvalidDraft || isOverLimit}
                  onClick={() => void handleSaveAllocations()}
                  className={PRIMARY_BUTTON}
                >
                  {isSaving ? t('family.saving') : t('family.saveAllocations')}
                </button>
                <button type="button" onClick={handleCancelEdit} disabled={isSaving} className={OUTLINE_BUTTON}>
                  {t('family.cancelEdit')}
                </button>
              </>
            ) : (
              <>
                <button type="button" onClick={handleManageAllocation} className={PRIMARY_BUTTON}>
                  {t('family.manageAllocation')}
                </button>
                <button type="button" onClick={handleToggleAddForm} className={OUTLINE_BUTTON}>
                  {t('family.addMember')}
                </button>
              </>
            )}
          </div>

          <p className="mt-4 text-sm leading-5 text-[#5c403c]">
            {t('family.totalAllocationNote', {
              value: formatGbValue(isEditing ? draftTotal : totalAllocation),
            })}
          </p>
        </div>
      </div>
    </div>
  )
}
