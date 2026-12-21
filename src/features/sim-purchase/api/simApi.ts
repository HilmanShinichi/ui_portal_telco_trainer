import { baseApi } from '@/app/baseApi'
import type { PaymentMethod } from '@/features/wallet/api/walletApi'
import type { ShippingAddress, SimType } from '../slices/orderDraftSlice'

export type SimNumber = { msisdn: string }

export type SimOrderInput = {
  type: SimType
  msisdn: string
  packageId: string
  address: ShippingAddress
  paymentMethod: PaymentMethod
}

export type SimOrderResult = { orderId: string; total: number; paymentMethod: string }

export type TrackingStep = { label: string; status: 'done' | 'current' | 'todo' }

export type ShipmentTracking = { orderId: string; resi: string; steps: TrackingStep[] }

export const simApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getNumbers: builder.query<SimNumber[], void>({
      query: () => '/sim/numbers',
      providesTags: ['SimOrder'],
    }),
    createOrder: builder.mutation<SimOrderResult, SimOrderInput>({
      query: (body) => ({ url: '/sim/orders', method: 'POST', body }),
      invalidatesTags: ['SimOrder'],
    }),
    trackShipment: builder.query<ShipmentTracking, string>({
      query: (orderId) => `/sim/orders/${orderId}/tracking`,
      providesTags: ['SimOrder'],
    }),
    activateNik: builder.mutation<{ message: string }, { orderId: string; nik: string; kk: string }>({
      query: ({ orderId, ...body }) => ({
        url: `/sim/orders/${orderId}/activate`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['SimOrder'],
    }),
  }),
})

export const { useGetNumbersQuery, useCreateOrderMutation, useTrackShipmentQuery, useActivateNikMutation } = simApi
