import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { cercaBrani } from '../api';
import type { Track } from '../types/deezer';

type Stato = 'inattivo' | 'in corso' | 'ok' | 'errore';

interface SearchState {
	risultati: Track[];
	stato: Stato;
	errore: string | null;
}

const initialState: SearchState = {
	risultati: [],
	stato: 'inattivo',
	errore: null,
};

export const searchSongs = createAsyncThunk(
	'search/searchSongs',
	async (query: string, { signal }) => await cercaBrani(query, signal)
);

const searchSlice = createSlice({
	name: 'search',
	initialState,
	reducers: {
		svuota: (state) => {
			state.risultati = [];
			state.stato = 'inattivo';
			state.errore = null;
		},
	},
	extraReducers: (builder) => {
		builder
			.addCase(searchSongs.pending, (state) => {
				state.stato = 'in corso';
				state.errore = null;
			})
			.addCase(
				searchSongs.fulfilled,
				(state, action: PayloadAction<Track[]>) => {
					state.stato = 'ok';
					state.risultati = action.payload;
				}
			)
			.addCase(searchSongs.rejected, (state, action) => {
				// Una richiesta annullata non e' un errore da mostrare: e' stata
				// sostituita da una piu' recente, che sta gia' caricando.
				if (action.meta.aborted) return;
				state.stato = 'errore';
				state.errore = action.error.message ?? 'Errore sconosciuto';
			});
	},
});

export const { svuota } = searchSlice.actions;
export default searchSlice.reducer;