import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { Track } from '../types/deezer';

// Si salva il Track intero e non solo l'id: la pagina dei preferiti deve
// mostrare titolo, copertina e durata senza rifare chiamate all'API.
type LikedState = Track[];

const initialState: LikedState = [];

const likedSlice = createSlice({
	name: 'liked',
	initialState,
	reducers: {
		aggiungi: (state, action: PayloadAction<Track>) => {
			// Evita doppioni se il brano e' gia' tra i preferiti.
			if (state.some((brano) => brano.id === action.payload.id)) return;
			state.push(action.payload);
		},
		togli: (state, action: PayloadAction<number>) =>
			state.filter((brano) => brano.id !== action.payload),
		svuota: () => [],
		// Dopo la fusione con i preferiti salvati sull'account la lista si rimpiazza
		// per intero: fondere dentro un reducer vorrebbe dire conoscere Firestore.
		sostituisci: (_state, action: PayloadAction<Track[]>) => action.payload,
	},
});

// I selettori leggono la forma { liked } e non RootState, cosi' questo file
// non dipende dallo store che lo importa.
export const selezionaNumeroPreferiti = (s: { liked: LikedState }) =>
	s.liked.length;

export const selezionaDurataTotale = (s: { liked: LikedState }) =>
	s.liked.reduce((totale, brano) => totale + brano.duration, 0);

export const { aggiungi, togli, svuota, sostituisci } = likedSlice.actions;
export default likedSlice.reducer;
