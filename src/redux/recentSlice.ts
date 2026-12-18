import { createSlice } from '@reduxjs/toolkit';
import type { Track } from '../types/deezer';
import { playQueue } from './playerSlice';

const MASSIMO = 10;

type RecentState = Track[];

const initialState: RecentState = [];

const recentSlice = createSlice({
	name: 'recent',
	initialState,
	reducers: {},
	extraReducers: (builder) => {
		builder.addCase(playQueue, (state, action) => {
			const brano = action.payload.brani[action.payload.indice];
			if (!brano) return;
			// Se era gia' presente lo si toglie e lo si rimette in testa,
			// cosi' non compare due volte e risulta l'ultimo ascoltato.
			const senzaDoppione = state.filter((b) => b.id !== brano.id);
			return [brano, ...senzaDoppione].slice(0, MASSIMO);
		});
	},
});

export default recentSlice.reducer;
