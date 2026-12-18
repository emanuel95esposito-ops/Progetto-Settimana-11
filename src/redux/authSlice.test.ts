import { configureStore } from '@reduxjs/toolkit';
import authReducer, { creaBloccoAccesso } from './authSlice';
import playerReducer, { playQueue } from './playerSlice';
import type { Track } from '../types/deezer';

const brano: Track = {
	id: 1,
	title: 'Brano di prova',
	duration: 200,
	preview: 'https://esempio.test/anteprima.mp3',
	rank: 1,
	link: 'https://esempio.test/brano/1',
	artist: {
		id: 10,
		link: 'https://esempio.test/artista/10',
		name: 'Artista di prova',
		picture: 'https://esempio.test/artista/10/foto.jpg',
		picture_small: 'https://esempio.test/artista/10/foto-small.jpg',
		picture_medium: 'https://esempio.test/artista/10/foto-medium.jpg',
		picture_big: 'https://esempio.test/artista/10/foto-big.jpg',
		picture_xl: 'https://esempio.test/artista/10/foto-xl.jpg',
		tracklist: 'https://esempio.test/artista/10/top',
		type: 'artist',
	},
	album: {
		id: 20,
		title: 'Album di prova',
		cover_medium: 'https://esempio.test/copertina.jpg',
		tracklist: 'https://esempio.test/album/20/tracks',
	},
};

const nuovoStore = (firebaseAttivo: boolean) =>
	configureStore({
		reducer: { auth: authReducer, player: playerReducer },
		middleware: (getDefault) =>
			getDefault().concat(creaBloccoAccesso(firebaseAttivo)),
	});

describe('blocco di accesso', () => {
	it('con Firebase non configurato il brano parte', () => {
		const store = nuovoStore(false);
		store.dispatch(playQueue({ brani: [brano], indice: 0 }));
		expect(store.getState().player.branoCorrente).toEqual(brano);
		expect(store.getState().auth.accessoAperto).toBe(false);
	});

	it('configurato e senza utente blocca il brano e apre l\'accesso', () => {
		const store = nuovoStore(true);
		store.dispatch(playQueue({ brani: [brano], indice: 0 }));
		expect(store.getState().player.branoCorrente).toBeNull();
		expect(store.getState().auth.accessoAperto).toBe(true);
	});

	it('con avvia false il brano si carica comunque', () => {
		const store = nuovoStore(true);
		store.dispatch(playQueue({ brani: [brano], indice: 0, avvia: false }));
		expect(store.getState().player.branoCorrente).toEqual(brano);
		expect(store.getState().auth.accessoAperto).toBe(false);
	});
});
