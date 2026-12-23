import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export type SimType = 'physical' | 'esim'

export type ShippingAddress = {
  recipient: string
  line: string
  city: string
  postalCode: string
}

/**
 * Draft pesanan non-sensitif saja.
 * NIK/KK/CVV/OTP DILARANG masuk slice ini atau Redux Persist.
 */
export type OrderDraftState = {
  type: SimType | null
  msisdn: string | null
  packageId: string | null
  address: ShippingAddress | null
  paymentMethod: string | null
  orderId: string | null
  step: number
}

const initialState: OrderDraftState = {
  // Desain Stitch menampilkan Kartu fisik sebagai pilihan awal.
  type: 'physical',
  msisdn: null,
  packageId: null,
  address: null,
  paymentMethod: null,
  orderId: null,
  step: 0,
}

const orderDraftSlice = createSlice({
  name: 'orderDraft',
  initialState,
  reducers: {
    setType(state, action: PayloadAction<SimType>) {
      state.type = action.payload
    },
    setNumber(state, action: PayloadAction<{ msisdn: string; packageId: string }>) {
      state.msisdn = action.payload.msisdn
      state.packageId = action.payload.packageId
    },
    setAddress(state, action: PayloadAction<ShippingAddress>) {
      state.address = action.payload
    },
    setPaymentMethod(state, action: PayloadAction<string>) {
      state.paymentMethod = action.payload
    },
    setOrderId(state, action: PayloadAction<string>) {
      state.orderId = action.payload
    },
    setStep(state, action: PayloadAction<number>) {
      state.step = action.payload
    },
    resetDraft() {
      return initialState
    },
  },
})

export const { setType, setNumber, setAddress, setPaymentMethod, setOrderId, setStep, resetDraft } =
  orderDraftSlice.actions
export default orderDraftSlice.reducer
