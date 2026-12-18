import { configureStore } from '@reduxjs/toolkit';
import searchReducer from './searchSlice';
import likedReducer from './likedSlice';
import playerReducer from './playerSlice';
import queueReducer from './queueSlice';
import recentReducer from './recentSlice';
import artistiPreferitiReducer from './artistiPreferitiSlice';
import authReducer, { creaBloccoAccesso, impostaUtente } from './authSlice';
import { sostituisci } from './likedSlice';
import { sostituisciArtisti } from './artistiPreferitiSlice';
import { osservaUtente } from '../auth/auth';
import { firebaseAttivo } from '../auth/firebase';
import { fondiPreferiti, leggiPreferiti, salvaPreferiti } from '../auth/preferiti';
import { deezerApi } from './deezerApi';
import { loadState, saveState } from './persistenza';

export const store = configureStore({
	reducer: {
		search: searchReducer,
		liked: likedReducer,
		player: playerReducer,
		queue: queueReducer,
		recent: recentReducer,
		artistiPreferiti: artistiPreferitiReducer,
		auth: authReducer,
		[deezerApi.reducerPath]: deezerApi.reducer,
	},
	middleware: (getDefault) => getDefault().concat(deezerApi.middleware, creaBloccoAccesso(firebaseAttivo)),
	preloadedState: loadState(),
});

store.subscribe(() => saveState(store.getState()));

// Preferiti sull'account. localStorage resta sempre la copia di lavoro: se
// Firestore non risponde l'app continua con quella e si limita a un avviso.
// Si scrive sull'account solo dopo la prima fusione, altrimenti i preferiti
// locali di un dispositivo nuovo cancellerebbero quelli gia' salvati online.
let uidSincronizzato: string | null = null;
let ultimiScritti: { liked: unknown; artisti: unknown } | null = null;

osservaUtente(async (utente) => {
	store.dispatch(impostaUtente(utente));
	uidSincronizzato = null;
	if (!utente) return;

	try {
		const remoti = await leggiPreferiti(utente.uid);
		const { liked, artistiPreferiti } = store.getState();
		const brani = fondiPreferiti(liked, remoti.brani);
		const artisti = fondiPreferiti(artistiPreferiti, remoti.artisti);
		store.dispatch(sostituisci(brani));
		store.dispatch(sostituisciArtisti(artisti));
		await salvaPreferiti(utente.uid, { brani, artisti });
		const stato = store.getState();
		ultimiScritti = { liked: stato.liked, artisti: stato.artistiPreferiti };
		uidSincronizzato = utente.uid;
	} catch (errore) {
		console.warn('Preferiti non sincronizzati con l\'account:', errore);
	}
});

store.subscribe(() => {
	const { liked, artistiPreferiti, auth } = store.getState();
	if (!uidSincronizzato || auth.utente?.uid !== uidSincronizzato) return;
	if (ultimiScritti?.liked === liked && ultimiScritti.artisti === artistiPreferiti) return;
	ultimiScritti = { liked, artisti: artistiPreferiti };
	salvaPreferiti(uidSincronizzato, { brani: liked, artisti: artistiPreferiti }).catch(
		(errore) => console.warn('Preferiti non salvati sull\'account:', errore)
	);
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;