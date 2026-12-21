import { baseApi } from '@/app/baseApi'

export type Profile = {
  name: string
  email: string
  msisdn: string
  nikMasked: string
  nikVerified: boolean
}

export type FamilyMember = {
  id: string
  name: string
  role: string
  msisdn: string
  allocationGb: number
}

export type FamilyQuota = {
  totalGb: number
  members: FamilyMember[]
}

export const profileApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProfile: builder.query<Profile, void>({
      query: () => '/profile',
      providesTags: ['Profile'],
    }),
    updateProfile: builder.mutation<Profile, { name: string; email: string }>({
      query: (body) => ({ url: '/profile', method: 'PATCH', body }),
      invalidatesTags: ['Profile'],
    }),
    getFamilyQuota: builder.query<FamilyQuota, void>({
      query: () => '/profile/family',
      providesTags: ['FamilyMembers'],
    }),
    updateFamilyAllocation: builder.mutation<FamilyQuota, { id: string; allocationGb: number }>({
      query: ({ id, allocationGb }) => ({
        url: `/profile/family/${id}`,
        method: 'PATCH',
        body: { allocationGb },
      }),
      invalidatesTags: ['FamilyMembers'],
    }),
  }),
})

export const {
  useGetProfileQuery,
  useUpdateProfileMutation,
  useGetFamilyQuotaQuery,
  useUpdateFamilyAllocationMutation,
} = profileApi
