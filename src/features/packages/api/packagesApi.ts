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

export type PackagePurchaseStatus = 'pending' | 'success' | 'expired'

export type PackagePurchase = {
  reference: string
  packageId: string
  packageName: string
  amount: number
  quotaGb: number
  validityDays: number
  method: 'qris'
  status: PackagePurchaseStatus
  createdAt: string
  expiresAt: string
  qrPayload?: string
}

export const packagesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getPackages: builder.query<Package[], void>({
      query: () => '/packages',
      providesTags: ['Packages'],
    }),
    createPackagePurchase: builder.mutation<PackagePurchase, string>({
      query: (packageId) => ({ url: `/packages/${packageId}/purchases`, method: 'POST' }),
    }),
    getPackagePurchase: builder.query<PackagePurchase, string>({
      query: (reference) => `/packages/purchases/${reference}`,
      async onQueryStarted(_reference, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled
          if (data.status === 'success') {
            dispatch(
              packagesApi.util.invalidateTags(['Quota', 'Balance', 'Transactions', 'Profile', 'Packages']),
            )
          }
        } catch {
          // Status gagal dimuat; error ditampilkan dari state query.
        }
      },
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

export const {
  useGetPackagesQuery,
  useToggleFavoritePackageMutation,
  useCreatePackagePurchaseMutation,
  useGetPackagePurchaseQuery,
} = packagesApi
