import { baseApi } from '@/app/baseApi'

export type Package = {
  id: string
  name: string
  price: number
  quotaGb: number
  validityDays: number
  description: string
  isFavorite: boolean
}

export const packagesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getPackages: builder.query<Package[], void>({
      query: () => '/packages',
      providesTags: ['Packages'],
    }),
    toggleFavoritePackage: builder.mutation<{ isFavorite: boolean }, string>({
      query: (id) => ({ url: `/packages/${id}/favorite`, method: 'PATCH' }),
      async onQueryStarted(id, { dispatch, queryFulfilled }) {
        // Optimistic update: UI berubah instan, di-rollback bila server gagal.
        const patch = dispatch(
          packagesApi.util.updateQueryData('getPackages', undefined, (draft) => {
            const target = draft.find((item) => item.id === id)
            if (target) target.isFavorite = !target.isFavorite
          }),
        )
        try {
          await queryFulfilled
        } catch {
          patch.undo()
        }
      },
    }),
  }),
})

export const { useGetPackagesQuery, useToggleFavoritePackageMutation } = packagesApi
