import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/atoms/Button'
import { Input } from '@/components/atoms/Input'
import { FormField } from '@/components/molecules/FormField'
import { addressSchema, type AddressFormValues } from '../schemas/simSchema'
import type { ShippingAddress, SimType } from '../slices/orderDraftSlice'

type AddressManagerProps = {
  initial: ShippingAddress | null
  simType: SimType | null
  onSave: (address: ShippingAddress) => void
}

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
      <p className="rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600">
        {simType === 'esim' ? t('sim.address.esimNote') : t('sim.address.physicalNote')}
      </p>

      <FormField id="address-recipient" label={t('sim.address.recipientLabel')} error={errors.recipient?.message}>
        <Input
          id="address-recipient"
          autoComplete="name"
          invalid={Boolean(errors.recipient)}
          aria-describedby={errors.recipient ? 'address-recipient-error' : undefined}
          {...register('recipient')}
        />
      </FormField>

      <FormField
        id="address-line"
        label={t('sim.address.lineLabel')}
        error={errors.line?.message}
        hint={t('sim.address.lineHint')}
      >
        <Input
          id="address-line"
          autoComplete="street-address"
          invalid={Boolean(errors.line)}
          aria-describedby={errors.line ? 'address-line-error' : 'address-line-hint'}
          {...register('line')}
        />
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="address-city" label={t('sim.address.cityLabel')} error={errors.city?.message}>
          <Input
            id="address-city"
            autoComplete="address-level2"
            invalid={Boolean(errors.city)}
            aria-describedby={errors.city ? 'address-city-error' : undefined}
            {...register('city')}
          />
        </FormField>

        <FormField id="address-postal" label={t('sim.address.postalLabel')} error={errors.postalCode?.message}>
          <Input
            id="address-postal"
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={5}
            invalid={Boolean(errors.postalCode)}
            aria-describedby={errors.postalCode ? 'address-postal-error' : undefined}
            {...register('postalCode')}
          />
        </FormField>
      </div>

      <Button type="submit" variant="secondary">
        {t('sim.address.save')}
      </Button>
    </form>
  )
}
