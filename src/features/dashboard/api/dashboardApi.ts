import { baseApi } from '@/app/baseApi'

export type UsagePoint = { day: string; gb: number }

export type UsageSummary = {
  msisdn: string
  label: string
  type: string
  plan: string
  quotaTotalGb: number
  quotaLeftGb: number
  activeDays: number
  balance: number
  usage: UsagePoint[]
}

export type MsisdnOption = { msisdn: string; label: string; type: string }

export const dashboardApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getUsageSummary: builder.query<UsageSummary, string>({
      query: (msisdn) => ({ url: '/dashboard/usage', params: { msisdn } }),
      providesTags: ['Quota', 'Balance'],
    }),
    getMsisdnList: builder.query<MsisdnOption[], void>({
      query: () => '/dashboard/msisdn',
      providesTags: ['Profile'],
    }),
  }),
})

export const { useGetUsageSummaryQuery, useGetMsisdnListQuery } = dashboardApi
