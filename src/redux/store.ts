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
import uiReducer from './uiSlice';
import evidenzaReducer from './evidenzaSlice';
import albumPreferitiReducer, { sostituisciAlbum } from './albumPreferitiSlice';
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
		albumPreferiti: albumPreferitiReducer,
		auth: authReducer,
		ui: uiReducer,
		evidenza: evidenzaReducer,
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
let ultimiScritti: { liked: unknown; artisti: unknown; album: unknown } | null = null;

osservaUtente(async (utente) => {
	store.dispatch(impostaUtente(utente));
	uidSincronizzato = null;
	if (!utente) return;

	try {
		const remoti = await leggiPreferiti(utente.uid);
		const { liked, artistiPreferiti, albumPreferiti } = store.getState();
		const brani = fondiPreferiti(liked, remoti.brani);
		const artisti = fondiPreferiti(artistiPreferiti, remoti.artisti);
		const album = fondiPreferiti(albumPreferiti, remoti.album);
		store.dispatch(sostituisci(brani));
		store.dispatch(sostituisciArtisti(artisti));
		store.dispatch(sostituisciAlbum(album));
		await salvaPreferiti(utente.uid, { brani, artisti, album });
		const stato = store.getState();
		ultimiScritti = { liked: stato.liked, artisti: stato.artistiPreferiti, album: stato.albumPreferiti };
		uidSincronizzato = utente.uid;
	} catch (errore) {
		console.warn('Preferiti non sincronizzati con l\'account:', errore);
	}
});

store.subscribe(() => {
	const { liked, artistiPreferiti, albumPreferiti, auth } = store.getState();
	if (!uidSincronizzato || auth.utente?.uid !== uidSincronizzato) return;
	if (ultimiScritti?.liked === liked && ultimiScritti.artisti === artistiPreferiti && ultimiScritti.album === albumPreferiti) return;
	ultimiScritti = { liked, artisti: artistiPreferiti, album: albumPreferiti };
	salvaPreferiti(uidSincronizzato, { brani: liked, artisti: artistiPreferiti, album: albumPreferiti }).catch(
		(errore) => console.warn('Preferiti non salvati sull\'account:', errore)
	);
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;