import { createSlice } from '@reduxjs/toolkit';

const getDarkMode = () => {
  try {
    return JSON.parse(window.localStorage.getItem('darkMode')) || false;
  } catch {
    return false;
  }
};

const initialState = {
  darkMode: getDarkMode(),
};

const { actions, reducer } = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleDarkMode(state) {
      state.darkMode = !state.darkMode;
      window.localStorage.setItem('darkMode', JSON.stringify(state.darkMode));
    },
    setDarkMode(state, action) {
      state.darkMode = action.payload;
      window.localStorage.setItem('darkMode', JSON.stringify(state.darkMode));
    },
  },
});

export { actions as uiActions };
export { reducer as uiReducer };
