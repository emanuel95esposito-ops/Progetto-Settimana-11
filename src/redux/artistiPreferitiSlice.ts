import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { Artist } from '../types/deezer';

// Slice separato da likedSlice: quello tiene un Track[] e ovunque si legge
// `state.liked` aspettandosi brani. Farne un oggetto { brani, artisti }
// avrebbe cambiato la forma dello stato per tutti i suoi consumatori.
// Come per i brani si salva l'oggetto intero: la pagina dei preferiti mostra
// foto e nome senza rifare chiamate.
type ArtistiPreferitiState = Artist[];

const initialState: ArtistiPreferitiState = [];

const artistiPreferitiSlice = createSlice({
	name: 'artistiPreferiti',
	initialState,
	reducers: {
		aggiungiArtista: (state, action: PayloadAction<Artist>) => {
			if (state.some((a) => a.id === action.payload.id)) return;
			state.push(action.payload);
		},
		togliArtista: (state, action: PayloadAction<number>) =>
			state.filter((a) => a.id !== action.payload),
		// Vedi likedSlice.sostituisci: serve alla fusione con l'account.
		sostituisciArtisti: (_state, action: PayloadAction<Artist[]>) =>
			action.payload,
	},
});

export const { aggiungiArtista, togliArtista, sostituisciArtisti } =
	artistiPreferitiSlice.actions;
export default artistiPreferitiSlice.reducer;
