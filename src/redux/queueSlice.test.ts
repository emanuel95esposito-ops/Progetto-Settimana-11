import { configureStore } from '@reduxjs/toolkit';
import playerReducer, { playQueue } from './playerSlice';
import queueReducer, { vaiA } from './queueSlice';
import type { Track } from '../types/deezer';

const brano = (id: number): Track => ({
	id,
	title: `Brano ${id}`,
	duration: 200,
	preview: `https://esempio.test/anteprima/${id}.mp3`,
	rank: 1,
	link: `https://esempio.test/brano/${id}`,
	artist: {
		id: 10,
		name: 'Artista di prova',
		link: 'https://esempio.test/artista/10',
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
});

// Uno store con le sole fette che vaiA legge: niente persistenza ne' API.
const nuovoStore = () => {
	const store = configureStore({
		reducer: { player: playerReducer, queue: queueReducer },
	});
	const brani = [brano(1), brano(2), brano(3)];
	store.dispatch(playQueue({ brani, indice: 0 }));
	return { store, brani };
};

describe('vaiA', () => {
	it('salta al brano indicato aggiornando coda e player', () => {
		const { store, brani } = nuovoStore();
		store.dispatch(vaiA(2));
		expect(store.getState().player.branoCorrente).toEqual(brani[2]);
		expect(store.getState().queue.indice).toBe(2);
	});

	it('fuori intervallo non cambia lo stato', () => {
		const { store } = nuovoStore();
		const prima = store.getState();
		store.dispatch(vaiA(5));
		store.dispatch(vaiA(-1));
		expect(store.getState()).toEqual(prima);
	});
});
