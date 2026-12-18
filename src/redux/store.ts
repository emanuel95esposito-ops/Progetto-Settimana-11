import { configureStore } from '@reduxjs/toolkit';
import searchReducer from './searchSlice';
import likedReducer from './likedSlice';
import playerReducer from './playerSlice';
import queueReducer from './queueSlice';
import recentReducer from './recentSlice';

export const store = configureStore({
	reducer: {
		search: searchReducer,
		liked: likedReducer,
		player: playerReducer,
		queue: queueReducer,
		recent: recentReducer,
	},
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;