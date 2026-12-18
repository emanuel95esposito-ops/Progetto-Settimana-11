import { createSlice } from '@reduxjs/toolkit';
import type { ThunkAction, UnknownAction } from '@reduxjs/toolkit';
import type { Track } from '../types/deezer';
import { pausa, playQueue } from './playerSlice';

interface QueueState {
	brani: Track[];
	indice: number;
}

const initialState: QueueState = { brani: [], indice: 0 };

// Un reducer non vede gli altri slice, ma ripeti e casuale stanno nel player.
// Per questo precedente e successivo sono thunk: leggono lo stato intero,
// calcolano la nuova posizione e la applicano con playQueue, che aggiorna in
// un colpo solo coda, brano corrente e recenti.
type Stato = { queue: QueueState; player: { ripeti: boolean; casuale: boolean } };
type Thunk = ThunkAction<void, Stato, unknown, UnknownAction>;

const indiceCasuale = (lunghezza: number, escluso: number) => {
	if (lunghezza < 2) return 0;
	// Si estrae tra gli altri brani, cosi' non si ripete quello appena suonato.
	const estratto = Math.floor(Math.random() * (lunghezza - 1));
	return estratto >= escluso ? estratto + 1 : estratto;
};

const queueSlice = createSlice({
	name: 'queue',
	initialState,
	reducers: {},
	extraReducers: (builder) => {
		builder.addCase(playQueue, (state, action) => {
			state.brani = action.payload.brani;
			state.indice = action.payload.indice;
		});
	},
});

export const successivo = (): Thunk => (dispatch, getState) => {
	const { queue, player } = getState();
	const { brani, indice } = queue;
	if (brani.length === 0) return;

	if (player.casuale) {
		dispatch(playQueue({ brani, indice: indiceCasuale(brani.length, indice) }));
	} else if (indice + 1 < brani.length) {
		dispatch(playQueue({ brani, indice: indice + 1 }));
	} else if (player.ripeti) {
		dispatch(playQueue({ brani, indice: 0 }));
	} else {
		// Fine coda senza ripetizione: il brano resta, ma si ferma.
		dispatch(pausa());
	}
};

export const precedente = (): Thunk => (dispatch, getState) => {
	const { queue, player } = getState();
	const { brani, indice } = queue;
	if (brani.length === 0) return;

	if (player.casuale) {
		dispatch(playQueue({ brani, indice: indiceCasuale(brani.length, indice) }));
	} else if (indice > 0) {
		dispatch(playQueue({ brani, indice: indice - 1 }));
	} else if (player.ripeti) {
		dispatch(playQueue({ brani, indice: brani.length - 1 }));
	} else {
		// Inizio coda senza ripetizione: si riparte dal primo brano.
		dispatch(playQueue({ brani, indice: 0 }));
	}
};

// Salta a un brano della coda corrente senza ricostruirla.
export const vaiA = (indice: number): Thunk => (dispatch, getState) => {
	const { brani } = getState().queue;
	if (indice < 0 || indice >= brani.length) return;
	dispatch(playQueue({ brani, indice }));
};

export default queueSlice.reducer;
