import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export type CompareState = { ids: string[] }

const MAX_COMPARE = 3

const initialState: CompareState = { ids: [] }

const compareSlice = createSlice({
  name: 'compare',
  initialState,
  reducers: {
    toggleCompare(state, action: PayloadAction<string>) {
      const index = state.ids.indexOf(action.payload)
      if (index >= 0) {
        state.ids.splice(index, 1)
      } else if (state.ids.length < MAX_COMPARE) {
        state.ids.push(action.payload)
      }
    },
    clearCompare(state) {
      state.ids = []
    },
  },
})

export const { toggleCompare, clearCompare } = compareSlice.actions
export { MAX_COMPARE }
export default compareSlice.reducer
