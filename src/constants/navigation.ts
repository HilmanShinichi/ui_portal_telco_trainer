import { ROUTES } from './routes'
import type { IconName } from '@/components/atoms/Icon'

export type NavItem = { labelKey: string; to: string; icon: IconName }

export const NAV_ITEMS: NavItem[] = [
  { labelKey: 'nav.dashboard', to: ROUTES.dashboard, icon: 'home' },
  { labelKey: 'nav.packages', to: ROUTES.packages, icon: 'package' },
  { labelKey: 'nav.wallet', to: ROUTES.wallet, icon: 'wallet' },
  { labelKey: 'nav.voucher', to: ROUTES.voucher, icon: 'ticket' },
  { labelKey: 'nav.profile', to: ROUTES.profile, icon: 'user' },
  { labelKey: 'nav.buySim', to: ROUTES.buySim, icon: 'sim' },
]
