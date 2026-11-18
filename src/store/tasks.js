import { createSlice } from '@reduxjs/toolkit';

const { reducer, actions } = createSlice({
  name: 'tasks',
  initialState: {
    items: {},
    selectedId: null,
    editingWaypoints: [],
    editMode: false,
  },
  reducers: {
    refresh(state, action) {
      state.items = {};
      action.payload.forEach((item) => (state.items[item.id] = item));
    },
    update(state, action) {
      action.payload.forEach((item) => {
        state.items[item.id] = { ...state.items[item.id], ...item };
      });
    },
    selectId(state, action) {
      state.selectedId = action.payload;
    },
    remove(state, action) {
      delete state.items[action.payload];
    },
    setEditingWaypoints(state, action) {
      state.editingWaypoints = action.payload;
    },
    addEditingWaypoint(state, action) {
      state.editingWaypoints.push(action.payload);
    },
    removeEditingWaypoint(state, action) {
      state.editingWaypoints.splice(action.payload, 1);
    },
    reorderEditingWaypoint(state, action) {
      const { fromIndex, toIndex } = action.payload;
      const [item] = state.editingWaypoints.splice(fromIndex, 1);
      state.editingWaypoints.splice(toIndex, 0, item);
    },
    clearEditingWaypoints(state) {
      state.editingWaypoints = [];
    },
    setEditMode(state, action) {
      state.editMode = action.payload;
    },
  },
});

export { actions as tasksActions };
export { reducer as tasksReducer };
