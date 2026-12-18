import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { Track } from '../types/deezer';

interface PlayerState {
	branoCorrente: Track | null;
	inRiproduzione: boolean;
	volume: number; // 0-1
	progresso: number; // secondi
	ripeti: boolean;
	casuale: boolean;
}

const initialState: PlayerState = {
	branoCorrente: null,
	inRiproduzione: false,
	volume: 0.7,
	progresso: 0,
	ripeti: false,
	casuale: false,
};

// Payload di playQueue: la coda intera e la posizione del brano da avviare.
// Sta qui ma lo ascoltano anche queueSlice e recentSlice.
export interface PlayQueuePayload {
	brani: Track[];
	indice: number;
	// Con false il brano si carica nel player senza partire: serve all'avvio,
	// dove il player mostra gia' qualcosa ma nessuno ha ancora premuto play.
	avvia?: boolean;
}

const playerSlice = createSlice({
	name: 'player',
	initialState,
	reducers: {
		playQueue: (state, action: PayloadAction<PlayQueuePayload>) => {
			const { brani, indice } = action.payload;
			state.branoCorrente = brani[indice] ?? null;
			state.inRiproduzione =
				state.branoCorrente !== null && action.payload.avvia !== false;
			state.progresso = 0;
		},
		riproduci: (state) => {
			if (state.branoCorrente) state.inRiproduzione = true;
		},
		pausa: (state) => {
			state.inRiproduzione = false;
		},
		// Gli indirizzi delle anteprime Deezer scadono: quelli salvati fra i
		// recenti smettono di funzionare dopo qualche ora. Quando l'audio li
		// rifiuta si richiede il brano all'API e si sostituisce l'indirizzo.
		aggiornaAnteprima: (state, action: PayloadAction<string>) => {
			if (state.branoCorrente) {
				state.branoCorrente = {
					...state.branoCorrente,
					preview: action.payload,
				};
			}
		},
		impostaVolume: (state, action: PayloadAction<number>) => {
			// Il volume dell'elemento audio accetta solo valori da 0 a 1.
			state.volume = Math.min(1, Math.max(0, action.payload));
		},
		impostaProgresso: (state, action: PayloadAction<number>) => {
			state.progresso = action.payload;
		},
		alternaRipeti: (state) => {
			state.ripeti = !state.ripeti;
		},
		alternaCasuale: (state) => {
			state.casuale = !state.casuale;
		},
	},
});

export const {
	playQueue,
	aggiornaAnteprima,
	riproduci,
	pausa,
	impostaVolume,
	impostaProgresso,
	alternaRipeti,
	alternaCasuale,
} = playerSlice.actions;
export default playerSlice.reducer;
