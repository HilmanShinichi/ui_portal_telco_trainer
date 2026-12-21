import { baseApi } from '@/app/baseApi'

export type PaymentMethod = 'qris' | 'va' | 'cc'

export type WalletBalance = { balance: number; updatedAt: string }

export type Transaction = {
  id: string
  title: string
  amount: number
  type: 'credit' | 'debit'
  status: 'success' | 'pending' | 'failed'
  createdAt: string
}

export type PaymentResult = {
  message: string
  reference: string
  amount: number
  method: PaymentMethod
}

export const walletApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getBalance: builder.query<WalletBalance, void>({
      query: () => '/wallet/balance',
      providesTags: ['Balance'],
    }),
    getTransactions: builder.query<Transaction[], void>({
      query: () => '/wallet/transactions',
      providesTags: ['Transactions'],
    }),
    createPayment: builder.mutation<PaymentResult, { amount: number; method: PaymentMethod }>({
      query: (body) => ({ url: '/wallet/payments', method: 'POST', body }),
      invalidatesTags: ['Balance', 'Transactions'],
    }),
  }),
})

export const { useGetBalanceQuery, useGetTransactionsQuery, useCreatePaymentMutation } = walletApi
