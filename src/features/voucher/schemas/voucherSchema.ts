import { z } from 'zod'

export const voucherSchema = z.object({
  code: z.string().regex(/^[A-Za-z0-9]{8,16}$/, 'validation.voucherCode'),
})

export type VoucherFormValues = z.infer<typeof voucherSchema>
