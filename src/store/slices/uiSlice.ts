import { createSlice } from "@reduxjs/toolkit";

interface UIState {
  isCartOpen: boolean;
}

const initialState: UIState = {
  isCartOpen: false,
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    toggleCart(state) {
      state.isCartOpen = !state.isCartOpen;
    },
    closeCart(state) {
      state.isCartOpen = false;
    },
  },
});

export const { toggleCart, closeCart } = uiSlice.actions;
export default uiSlice.reducer;
