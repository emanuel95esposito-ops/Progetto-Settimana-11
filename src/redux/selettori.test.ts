import { artistaDellaSettimana, artistiRecenti } from './selettori';
import type { Artist, Track } from '../types/deezer';

const artista = (id: number): Artist => ({
	id,
	name: `Artista ${id}`,
	picture_medium: `https://esempio.test/artista/${id}.jpg`,
	tracklist: `https://esempio.test/artista/${id}/top`,
});

const brano = (id: number, idArtista: number, rank = 0): Track => ({
	id,
	title: `Brano ${id}`,
	duration: 200,
	preview: `https://esempio.test/anteprima/${id}.mp3`,
	rank,
	link: `https://esempio.test/brano/${id}`,
	artist: artista(idArtista),
	album: {
		id: 100 + id,
		title: `Album ${id}`,
		cover_medium: `https://esempio.test/copertina/${id}.jpg`,
		tracklist: `https://esempio.test/album/${100 + id}/tracks`,
	},
});

describe('artistiRecenti', () => {
	const recenti = [brano(1, 1), brano(2, 2), brano(3, 1), brano(4, 3)];

	it('restituisce gli artisti distinti nell\'ordine di comparsa', () => {
		expect(artistiRecenti(recenti).map((a) => a.id)).toEqual([1, 2, 3]);
	});

	it('rispetta il massimo', () => {
		expect(artistiRecenti(recenti, 2).map((a) => a.id)).toEqual([1, 2]);
	});

	it('senza brani restituisce un elenco vuoto', () => {
		expect(artistiRecenti([])).toEqual([]);
	});
});

describe('artistaDellaSettimana', () => {
	it('sceglie l\'artista con piu\' brani e il suo brano piu\' popolare', () => {
		const alto = brano(3, 1, 50);
		const risultato = artistaDellaSettimana([brano(1, 1, 10), brano(2, 2), alto]);
		expect(risultato?.artista.id).toBe(1);
		expect(risultato?.brano).toBe(alto);
	});

	it('a parita\' vince l\'artista comparso prima', () => {
		const risultato = artistaDellaSettimana([brano(1, 2), brano(2, 1)]);
		expect(risultato?.artista.id).toBe(2);
	});

	it('senza brani restituisce null', () => {
		expect(artistaDellaSettimana([])).toBeNull();
	});
});
