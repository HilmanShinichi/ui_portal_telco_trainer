import { z } from 'zod'

export const addressSchema = z.object({
  recipient: z.string().min(3, 'validation.recipientMin'),
  line: z.string().min(10, 'validation.addressMin'),
  city: z.string().min(3, 'validation.cityMin'),
  postalCode: z.string().regex(/^\d{5}$/, 'validation.postalCode'),
})

/** NIK & KK hanya divalidasi di memori form, tidak pernah dikirim ke store/storage. */
export const nikSchema = z.object({
  nik: z.string().regex(/^\d{16}$/, 'validation.nik'),
  kk: z.string().regex(/^\d{16}$/, 'validation.kk'),
})

export type AddressFormValues = z.infer<typeof addressSchema>
export type NikFormValues = z.infer<typeof nikSchema>
