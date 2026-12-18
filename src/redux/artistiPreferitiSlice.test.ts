import reducer, { aggiungiArtista, togliArtista } from './artistiPreferitiSlice';
import { loadState } from './persistenza';
import type { Artist } from '../types/deezer';

const artista = (id: number): Artist => ({
	id,
	link: `https://esempio.test/artista/${id}`,
	name: `Artista ${id}`,
	picture: `https://esempio.test/artista/${id}/foto.jpg`,
	picture_small: `https://esempio.test/artista/${id}/foto-small.jpg`,
	picture_medium: `https://esempio.test/artista/${id}/foto-medium.jpg`,
	picture_big: `https://esempio.test/artista/${id}/foto-big.jpg`,
	picture_xl: `https://esempio.test/artista/${id}/foto-xl.jpg`,
	tracklist: `https://esempio.test/artista/${id}/top`,
	type: 'artist',
});

describe('artistiPreferitiSlice', () => {
	it('aggiungiArtista mette l\'artista nell\'elenco', () => {
		expect(reducer(undefined, aggiungiArtista(artista(1)))).toEqual([artista(1)]);
	});

	it('togliArtista lo rimuove per id', () => {
		expect(reducer([artista(1), artista(2)], togliArtista(1))).toEqual([artista(2)]);
	});

	it('aggiungere due volte lo stesso artista non duplica', () => {
		const una = reducer([], aggiungiArtista(artista(1)));
		expect(reducer(una, aggiungiArtista(artista(1)))).toHaveLength(1);
	});
});

describe('loadState', () => {
	afterEach(() => localStorage.clear());

	it('un salvataggio vecchio senza artisti si carica con la lista vuota', () => {
		localStorage.setItem('spotify-redux', JSON.stringify({ liked: [], recent: [] }));
		expect(loadState()?.artistiPreferiti).toEqual([]);
	});
});
