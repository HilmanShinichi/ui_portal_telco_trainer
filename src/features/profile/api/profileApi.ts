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
  usedGb: number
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
    updateIdentity: builder.mutation<Profile, { nik: string }>({
      query: (body) => ({ url: '/profile/identity', method: 'PATCH', body }),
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
    updateFamilyAllocations: builder.mutation<
      FamilyQuota,
      { allocations: Array<{ id: string; allocationGb: number }> }
    >({
      query: (body) => ({ url: '/profile/family/allocations', method: 'PATCH', body }),
      invalidatesTags: ['FamilyMembers'],
    }),
    addFamilyMember: builder.mutation<FamilyQuota, { name: string; msisdn: string; allocationGb: number }>({
      query: (body) => ({ url: '/profile/family', method: 'POST', body }),
      invalidatesTags: ['FamilyMembers'],
    }),
  }),
})

export const {
  useGetProfileQuery,
  useUpdateProfileMutation,
  useUpdateIdentityMutation,
  useGetFamilyQuotaQuery,
  useUpdateFamilyAllocationMutation,
  useUpdateFamilyAllocationsMutation,
  useAddFamilyMemberMutation,
} = profileApi
