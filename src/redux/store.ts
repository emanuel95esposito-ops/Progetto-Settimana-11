import { configureStore } from '@reduxjs/toolkit';
import searchReducer from './searchSlice';
import likedReducer from './likedSlice';

export const store = configureStore({
	reducer: {
		search: searchReducer,
		liked: likedReducer,
	},
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;