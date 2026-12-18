import { configureStore } from '@reduxjs/toolkit';
import searchReducer from './searchSlice';
import likedReducer from './likedSlice';
import playerReducer from './playerSlice';
import queueReducer from './queueSlice';
import recentReducer from './recentSlice';
import { loadState, saveState } from './persistenza';

export const store = configureStore({
	reducer: {
		search: searchReducer,
		liked: likedReducer,
		player: playerReducer,
		queue: queueReducer,
		recent: recentReducer,
	},
	preloadedState: loadState(),
});

store.subscribe(() => saveState(store.getState()));

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;