import { createSlice } from '@reduxjs/toolkit';
import type { Middleware, PayloadAction } from '@reduxjs/toolkit';
import type { Track } from '../types/deezer';
import { playQueue, riproduci } from './playerSlice';

export interface Utente {
	uid: string;
	email: string | null;
}

export type ModalitaAccesso = 'accedi' | 'registrati';

interface AuthState {
	utente: Utente | null;
	// False finche' Firebase non ha detto se c'e' una sessione salvata.
	pronto: boolean;
	accessoAperto: boolean;
	modalita: ModalitaAccesso;
	// Il brano che l'utente voleva ascoltare quando il blocco l'ha fermato: la
	// modale lo mostra per dire cosa lo aspetta dopo l'iscrizione.
	branoAccesso: Track | null;
}

const initialState: AuthState = {
	utente: null,
	pronto: false,
	accessoAperto: false,
	modalita: 'accedi',
	branoAccesso: null,
};

const authSlice = createSlice({
	name: 'auth',
	initialState,
	reducers: {
		impostaUtente: (state, action: PayloadAction<Utente | null>) => {
			state.utente = action.payload;
			state.pronto = true;
			// Entrato l'utente (anche con la sessione ripristinata dopo il primo
			// clic) la modale non ha piu' motivo di restare aperta.
			if (action.payload) {
				state.accessoAperto = false;
				state.branoAccesso = null;
			}
		},
		apriAccesso: (state, action: PayloadAction<ModalitaAccesso>) => {
			state.accessoAperto = true;
			state.modalita = action.payload;
		},
		// Aperta dal blocco, non da un bottone: l'invito in evidenza e' iscriversi.
		richiediAccesso: (state, action: PayloadAction<Track | null>) => {
			state.accessoAperto = true;
			state.modalita = 'registrati';
			state.branoAccesso = action.payload;
		},
		chiudiAccesso: (state) => {
			state.accessoAperto = false;
			state.branoAccesso = null;
		},
	},
});

export const { impostaUtente, apriAccesso, richiediAccesso, chiudiAccesso } = authSlice.actions;
export default authSlice.reducer;

// La regola "senza account non si ascolta" sta qui, in un punto solo, e non
// nei componenti. Ferma sia playQueue (clic su un brano) sia riproduci (il
// play del player sul brano caricato all'avvio con avvia:false, che per
// playQueue non e' un ascolto). Con avvia === false il brano si carica senza
// partire (home, pagina del brano) e passa sempre. Con Firebase non
// configurato non si blocca niente: senza chiavi l'app funziona come prima.
export const creaBloccoAccesso =
	(
		firebaseAttivo: boolean
	): Middleware<
		object,
		{ auth: AuthState; player: { branoCorrente: Track | null } }
	> =>
	(api) =>
	(next) =>
	(action) => {
		if (!firebaseAttivo || api.getState().auth.utente !== null) {
			return next(action);
		}
		if (playQueue.match(action) && action.payload.avvia !== false) {
			const { brani, indice } = action.payload;
			return api.dispatch(richiediAccesso(brani[indice] ?? null));
		}
		if (riproduci.match(action)) {
			return api.dispatch(
				richiediAccesso(api.getState().player.branoCorrente)
			);
		}
		return next(action);
	};
