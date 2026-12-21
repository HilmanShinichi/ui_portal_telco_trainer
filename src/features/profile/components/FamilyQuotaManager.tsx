import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/atoms/Badge'
import { Button } from '@/components/atoms/Button'
import { Input } from '@/components/atoms/Input'
import { SkeletonBar } from '@/components/atoms/SkeletonBar'
import { DataTable, type DataTableColumn } from '@/components/organisms/DataTable'
import { getApiErrorMessage } from '@/utils/apiError'
import { formatGb, formatMsisdn } from '@/utils/format'
import {
  useGetFamilyQuotaQuery,
  useUpdateFamilyAllocationMutation,
  type FamilyMember,
} from '../api/profileApi'

type Feedback = { tone: 'success' | 'error'; message: string }

export function FamilyQuotaManager() {
  const { t } = useTranslation()
  const { data, isLoading, isError, refetch } = useGetFamilyQuotaQuery()
  const [updateAllocation, { isLoading: isSaving }] = useUpdateFamilyAllocationMutation()
  // Hanya menyimpan input yang sedang diedit; nilai lain mengikuti data server.
  const [edits, setEdits] = useState<Record<string, string>>({})
  const [feedback, setFeedback] = useState<Feedback | null>(null)

  const valueFor = (member: FamilyMember) => edits[member.id] ?? String(member.allocationGb)

  const handleSave = async (member: FamilyMember) => {
    setFeedback(null)
    const value = Number(valueFor(member))
    if (!Number.isFinite(value) || value < 0) {
      setFeedback({ tone: 'error', message: t('validation.familyAllocation') })
      return
    }
    try {
      await updateAllocation({ id: member.id, allocationGb: value }).unwrap()
      setEdits((prev) => ({ ...prev, [member.id]: String(value) }))
      setFeedback({ tone: 'success', message: t('profile.family.saved', { name: member.name }) })
    } catch (err) {
      setFeedback({ tone: 'error', message: getApiErrorMessage(err) })
    }
  }

  if (isLoading) {
    return (
      <div
        className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6"
        aria-label={t('profile.family.loadingAria')}
      >
        <SkeletonBar className="h-6 w-56" />
        <SkeletonBar className="h-12 w-full" />
        <SkeletonBar className="h-12 w-full" />
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
        <p className="font-semibold">{t('profile.family.loadError')}</p>
        <Button variant="secondary" size="sm" className="mt-3" onClick={() => refetch()}>
          {t('common.retry')}
        </Button>
      </div>
    )
  }

  const totalDraft = data.members.reduce((sum, member) => sum + (Number(valueFor(member)) || 0), 0)
  const overLimit = totalDraft > data.totalGb

  const columns: Array<DataTableColumn<FamilyMember>> = [
    {
      key: 'member',
      header: t('profile.family.colMember'),
      render: (member) => (
        <div>
          <p className="font-semibold text-slate-900">{member.name}</p>
          <Badge tone={member.role === 'Admin' ? 'sky' : 'slate'} className="mt-1">
            {member.role}
          </Badge>
        </div>
      ),
    },
    {
      key: 'msisdn',
      header: t('profile.family.colMsisdn'),
      render: (member) => <span className="font-mono text-xs text-slate-600">{formatMsisdn(member.msisdn)}</span>,
    },
    {
      key: 'allocation',
      header: t('profile.family.colAllocation'),
      align: 'right',
      render: (member) => {
        const current = valueFor(member)
        const isDirty = current !== String(member.allocationGb)
        return (
          <div className="flex items-center justify-end gap-2">
            <label htmlFor={`allocation-${member.id}`} className="sr-only">
              {t('profile.family.allocationAria', { name: member.name })}
            </label>
            <Input
              id={`allocation-${member.id}`}
              type="number"
              min={0}
              step={1}
              inputMode="numeric"
              value={current}
              onChange={(event) => setEdits((prev) => ({ ...prev, [member.id]: event.target.value }))}
              className="max-w-24 text-right"
            />
            <Button
              size="sm"
              variant="secondary"
              disabled={isSaving || !isDirty}
              onClick={() => handleSave(member)}
            >
              {t('profile.family.save')}
            </Button>
          </div>
        )
      },
    },
  ]

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            {t('profile.family.title', { total: data.totalGb })}
          </h2>
          <p className="mt-1 text-sm text-slate-600">{t('profile.family.subtitle')}</p>
        </div>
        <p className={overLimit ? 'text-sm font-bold text-rose-700' : 'text-sm font-semibold text-slate-700'}>
          {t('profile.family.used', { used: formatGb(totalDraft), total: formatGb(data.totalGb) })}
        </p>
      </div>

      <div className="mt-4">
        <DataTable
          caption={t('profile.family.caption')}
          columns={columns}
          rows={data.members}
          getRowKey={(member) => member.id}
        />
      </div>

      {feedback && (
        <p
          role={feedback.tone === 'error' ? 'alert' : 'status'}
          className={
            feedback.tone === 'error'
              ? 'mt-4 rounded-xl bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700'
              : 'mt-4 rounded-xl bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700'
          }
        >
          {feedback.message}
        </p>
      )}
    </section>
  )
}
