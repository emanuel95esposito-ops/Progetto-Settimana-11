import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { AlbumPreferito } from '../types/deezer';
const initialState: AlbumPreferito[] = [];
const slice = createSlice({
	name: 'albumPreferiti', initialState,
	reducers: {
		aggiungiAlbum: (state, { payload }: PayloadAction<AlbumPreferito>) => {
			if (!state.some(a => a.id === payload.id)) state.push(payload);
		},
		togliAlbum: (state, { payload }: PayloadAction<number>) => state.filter(a => a.id !== payload),
		sostituisciAlbum: (_state, { payload }: PayloadAction<AlbumPreferito[]>) => payload,
	},
});
export const { aggiungiAlbum, togliAlbum, sostituisciAlbum } = slice.actions;
export default slice.reducer;
