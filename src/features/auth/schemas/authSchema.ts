import { z } from 'zod'

// Pesan error berupa key i18n; diterjemahkan di FormField mengikuti bahasa aktif.
const msisdnSchema = z.string().regex(/^08\d{8,12}$/, 'validation.msisdn')

export const registerSchema = z
  .object({
    msisdn: msisdnSchema,
    password: z
      .string()
      .min(8, 'validation.passwordMin')
      .regex(/[A-Z]/, 'validation.passwordUpper')
      .regex(/[0-9]/, 'validation.passwordDigit')
      .regex(/[^A-Za-z0-9]/, 'validation.passwordSymbol'),
    confirmPassword: z.string().min(1, 'validation.confirmRequired'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'validation.confirmMismatch',
    path: ['confirmPassword'],
  })

export const loginSchema = z.object({
  msisdn: msisdnSchema,
  password: z.string().min(8, 'validation.passwordMinLogin'),
})

export const loginOtpSchema = z.object({
  msisdn: msisdnSchema,
  otp: z.string().regex(/^\d{6}$/, 'validation.otpSixDigits'),
})

export const otpSchema = z.object({
  otp: z.string().regex(/^\d{6}$/, 'validation.otpSixDigits'),
})

export type RegisterFormValues = z.infer<typeof registerSchema>
export type LoginFormValues = z.infer<typeof loginSchema>
export type LoginOtpFormValues = z.infer<typeof loginOtpSchema>
export type OtpFormValues = z.infer<typeof otpSchema>
