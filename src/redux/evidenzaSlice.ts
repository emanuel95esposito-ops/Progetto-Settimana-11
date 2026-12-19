import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { Track } from '../types/deezer';

export interface EvidenzaState { settimana: string; brano: Track | null }

// Lunedi' locale: non si sposta alla domenica per il fuso orario UTC.
export const settimanaCorrente = (data = new Date()): string => {
	const lunedi = new Date(data.getFullYear(), data.getMonth(), data.getDate());
	lunedi.setDate(lunedi.getDate() - (lunedi.getDay() + 6) % 7);
	return [lunedi.getFullYear(), lunedi.getMonth() + 1, lunedi.getDate()].join('-');
};

const initialState: EvidenzaState = { settimana: '', brano: null };
const slice = createSlice({
	name: 'evidenza', initialState,
	reducers: {
		confermaArtistaSettimana: (state, { payload }: PayloadAction<EvidenzaState>) => {
			// Una scelta gia' salvata resta ferma per tutta la settimana.
			if (payload.brano && (!state.brano || state.settimana !== payload.settimana)) return payload;
		},
	},
});
export const { confermaArtistaSettimana } = slice.actions;
export default slice.reducer;
