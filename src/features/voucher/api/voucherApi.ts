import { baseApi } from '@/app/baseApi'

export const voucherApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    redeemVoucher: builder.mutation<{ message: string }, { code: string; msisdn: string }>({
      query: (body) => ({
        url: '/vouchers/redeem',
        method: 'POST',
        body,
      }),
      // Dashboard kuota, dompet pulsa, dan riwayat otomatis refetch.
      invalidatesTags: ['Balance', 'Quota', 'Transactions'],
    }),
  }),
})

export const { useRedeemVoucherMutation } = voucherApi
