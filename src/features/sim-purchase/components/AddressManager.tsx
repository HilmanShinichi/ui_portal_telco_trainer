import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { cn } from '@/utils/cn'
import { addressSchema, type AddressFormValues } from '../schemas/simSchema'
import type { ShippingAddress, SimType } from '../slices/orderDraftSlice'

type AddressManagerProps = {
  initial: ShippingAddress | null
  simType: SimType | null
  onSave: (address: ShippingAddress) => void
}

const FIELD_CLASS =
  'min-h-12 w-full rounded-xl border bg-white px-3.5 text-sm leading-5 text-[#141b2b] outline-none transition-colors placeholder:text-[#8a6d68] focus:border-[#b70011] focus:ring-2 focus:ring-[#FFDAD6]'

export function AddressManager({ initial, simType, onSave }: AddressManagerProps) {
  const { t } = useTranslation()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: initial ?? { recipient: '', line: '', city: '', postalCode: '' },
  })

  const onSubmit = handleSubmit((values) => onSave(values))

  return (
    <form className="space-y-4" onSubmit={onSubmit} noValidate>
      <p className="rounded-2xl border border-[#E6BDB8]/50 bg-[#FFF9F8] px-4 py-3 text-sm leading-5 text-[#5c403c]">
        {simType === 'esim' ? t('sim.address.esimNote') : t('sim.address.physicalNote')}
      </p>

      <div>
        <label htmlFor="address-recipient" className="block text-sm leading-5 font-medium text-[#141b2b]">
          {t('sim.address.recipientLabel')}
        </label>
        <input
          id="address-recipient"
          autoComplete="name"
          aria-invalid={Boolean(errors.recipient) || undefined}
          aria-describedby={errors.recipient ? 'address-recipient-error' : undefined}
          className={cn(FIELD_CLASS, 'mt-1.5', errors.recipient ? 'border-[#b70011]' : 'border-[#E6BDB8]')}
          {...register('recipient')}
        />
        {errors.recipient?.message && (
          <p id="address-recipient-error" role="alert" className="mt-1 text-xs leading-4 font-medium text-[#b70011]">
            {t(errors.recipient.message)}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="address-line" className="block text-sm leading-5 font-medium text-[#141b2b]">
          {t('sim.address.lineLabel')}
        </label>
        <input
          id="address-line"
          autoComplete="street-address"
          aria-invalid={Boolean(errors.line) || undefined}
          aria-describedby={errors.line ? 'address-line-error' : 'address-line-hint'}
          className={cn(FIELD_CLASS, 'mt-1.5', errors.line ? 'border-[#b70011]' : 'border-[#E6BDB8]')}
          {...register('line')}
        />
        {errors.line?.message ? (
          <p id="address-line-error" role="alert" className="mt-1 text-xs leading-4 font-medium text-[#b70011]">
            {t(errors.line.message)}
          </p>
        ) : (
          <p id="address-line-hint" className="mt-1 text-xs leading-4 text-[#5c403c]">
            {t('sim.address.lineHint')}
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="address-city" className="block text-sm leading-5 font-medium text-[#141b2b]">
            {t('sim.address.cityLabel')}
          </label>
          <input
            id="address-city"
            autoComplete="address-level2"
            aria-invalid={Boolean(errors.city) || undefined}
            aria-describedby={errors.city ? 'address-city-error' : undefined}
            className={cn(FIELD_CLASS, 'mt-1.5', errors.city ? 'border-[#b70011]' : 'border-[#E6BDB8]')}
            {...register('city')}
          />
          {errors.city?.message && (
            <p id="address-city-error" role="alert" className="mt-1 text-xs leading-4 font-medium text-[#b70011]">
              {t(errors.city.message)}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="address-postal" className="block text-sm leading-5 font-medium text-[#141b2b]">
            {t('sim.address.postalLabel')}
          </label>
          <input
            id="address-postal"
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={5}
            aria-invalid={Boolean(errors.postalCode) || undefined}
            aria-describedby={errors.postalCode ? 'address-postal-error' : undefined}
            className={cn(FIELD_CLASS, 'mt-1.5 tabular-nums', errors.postalCode ? 'border-[#b70011]' : 'border-[#E6BDB8]')}
            {...register('postalCode')}
          />
          {errors.postalCode?.message && (
            <p id="address-postal-error" role="alert" className="mt-1 text-xs leading-4 font-medium text-[#b70011]">
              {t(errors.postalCode.message)}
            </p>
          )}
        </div>
      </div>

      <button
        type="submit"
        className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#b70011] px-6 text-sm leading-5 font-semibold text-white transition-colors hover:bg-[#dc2626]"
      >
        {t('sim.address.save')}
      </button>
    </form>
  )
}