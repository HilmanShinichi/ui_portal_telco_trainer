import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export type AuthState = {
  isAuthenticated: boolean
  name: string | null
  msisdn: string | null
  /** MSISDN yang sedang dipilih di Dashboard (multi-line). */
  activeMsisdn: string
}

const initialState: AuthState = {
  isAuthenticated: false,
  name: null,
  msisdn: null,
  activeMsisdn: '081234567890',
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setSession(state, action: PayloadAction<{ name: string; msisdn: string }>) {
      state.isAuthenticated = true
      state.name = action.payload.name
      state.msisdn = action.payload.msisdn
      state.activeMsisdn = action.payload.msisdn
    },
    clearSession(state) {
      state.isAuthenticated = false
      state.name = null
      state.msisdn = null
    },
    setActiveMsisdn(state, action: PayloadAction<string>) {
      state.activeMsisdn = action.payload
    },
  },
})

export const { setSession, clearSession, setActiveMsisdn } = authSlice.actions
export default authSlice.reducer
