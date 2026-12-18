import { createSlice } from '@reduxjs/toolkit';
import type { Middleware, PayloadAction } from '@reduxjs/toolkit';
import { playQueue } from './playerSlice';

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
}

const initialState: AuthState = {
	utente: null,
	pronto: false,
	accessoAperto: false,
	modalita: 'accedi',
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
			if (action.payload) state.accessoAperto = false;
		},
		apriAccesso: (state, action: PayloadAction<ModalitaAccesso>) => {
			state.accessoAperto = true;
			state.modalita = action.payload;
		},
		chiudiAccesso: (state) => {
			state.accessoAperto = false;
		},
	},
});

export const { impostaUtente, apriAccesso, chiudiAccesso } = authSlice.actions;
export default authSlice.reducer;

// La regola "senza account non si ascolta" sta qui, in un punto solo, e non
// nei componenti: qualunque cosa faccia partire un brano passa da playQueue.
// Con avvia === false il brano si carica senza partire (avvio della home,
// pagina del brano) e non e' un ascolto. Con Firebase non configurato non si
// blocca niente: senza chiavi l'app funziona come prima.
export const creaBloccoAccesso =
	(firebaseAttivo: boolean): Middleware<object, { auth: AuthState }> =>
	(api) =>
	(next) =>
	(action) => {
		if (
			firebaseAttivo &&
			playQueue.match(action) &&
			action.payload.avvia !== false &&
			api.getState().auth.utente === null
		) {
			return api.dispatch(apriAccesso('accedi'));
		}
		return next(action);
	};
