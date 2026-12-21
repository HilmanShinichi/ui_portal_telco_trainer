import { useTranslation } from 'react-i18next'
import { Icon } from '@/components/atoms/Icon'
import { Input } from '@/components/atoms/Input'

type SearchBarProps = {
  id: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

export function SearchBar({ id, value, onChange, placeholder }: SearchBarProps) {
  const { t } = useTranslation()
  const label = placeholder ?? t('common.searchPlaceholder')

  return (
    <div className="relative w-full">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Icon name="search" className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-slate-400" />
      <Input
        id={id}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={label}
        className="pl-11"
      />
    </div>
  )
}
