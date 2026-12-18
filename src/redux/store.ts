import { configureStore } from '@reduxjs/toolkit';
import searchReducer from './searchSlice';
import likedReducer from './likedSlice';
import playerReducer from './playerSlice';
import queueReducer from './queueSlice';
import recentReducer from './recentSlice';
import { deezerApi } from './deezerApi';
import { loadState, saveState } from './persistenza';

export const store = configureStore({
	reducer: {
		search: searchReducer,
		liked: likedReducer,
		player: playerReducer,
		queue: queueReducer,
		recent: recentReducer,
		[deezerApi.reducerPath]: deezerApi.reducer,
	},
	middleware: (getDefault) => getDefault().concat(deezerApi.middleware),
	preloadedState: loadState(),
});

store.subscribe(() => saveState(store.getState()));

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;