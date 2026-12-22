import { baseApi } from '@/app/baseApi'

export type LoginResponse = { name: string; msisdn: string }

type LoginInput = { msisdn: string; password?: string; otp?: string }

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    register: builder.mutation<{ message: string; msisdn: string }, { msisdn: string; password: string }>({
      query: (body) => ({ url: '/auth/register', method: 'POST', body }),
    }),
    requestOtp: builder.mutation<{ message: string }, { msisdn: string }>({
      query: (body) => ({ url: '/auth/otp/request', method: 'POST', body }),
    }),
    verifyOtp: builder.mutation<{ message: string }, { msisdn: string; otp: string }>({
      query: (body) => ({ url: '/auth/verify-otp', method: 'POST', body }),
    }),
    login: builder.mutation<LoginResponse, LoginInput>({
      query: (body) => ({ url: '/auth/login', method: 'POST', body }),
    }),
    getSession: builder.query<LoginResponse, void>({
      query: () => '/auth/session',
    }),
    logout: builder.mutation<{ message: string }, void>({
      query: () => ({ url: '/auth/logout', method: 'POST' }),
    }),
  }),
})

export const {
  useRegisterMutation,
  useRequestOtpMutation,
  useVerifyOtpMutation,
  useLoginMutation,
  useGetSessionQuery,
  useLogoutMutation,
} = authApi
