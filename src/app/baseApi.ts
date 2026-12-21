import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react'
import { getCurrentLanguage } from '@/i18n'

export type ApiEnvelope<T> = {
  status: 'successfully' | 'failed'
  message: string
  data: T
}

const rawBaseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_BASE_URL ?? '/api/v1',
  credentials: 'include', // sesi memakai HttpOnly cookie
  prepareHeaders: (headers) => {
    // Backend memakai Accept-Language untuk menerjemahkan pesan error & data dummy.
    headers.set('Accept-Language', getCurrentLanguage())
    return headers
  },
})

function isApiEnvelope(value: unknown): value is ApiEnvelope<unknown> {
  return typeof value === 'object' && value !== null && 'status' in value && 'data' in value
}

/**
 * Backend membungkus response dengan prefix envelope:
 * { status: 'successfully', message: '...', data: ... }
 * Lapisan ini membuka `data` agar tipe di tiap features/.../api tetap memakai payload asli.
 */
const envelopeBaseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions,
) => {
  const result = await rawBaseQuery(args, api, extraOptions)
  if ('data' in result && result.error === undefined && isApiEnvelope(result.data)) {
    return { data: result.data.data, meta: result.meta }
  }
  return result
}

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: envelopeBaseQuery,
  tagTypes: ['Profile', 'Quota', 'Balance', 'Packages', 'Transactions', 'FamilyMembers', 'SimOrder'],
  endpoints: () => ({}), // di-inject per modul di features/*/api/
})
