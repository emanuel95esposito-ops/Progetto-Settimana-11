import reducer, { aggiungi, togli } from './likedSlice';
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
		name: 'Artista di prova',
		picture_medium: 'https://esempio.test/artista.jpg',
		tracklist: 'https://esempio.test/artista/10/top',
	},
	album: {
		id: 20,
		title: 'Album di prova',
		cover_medium: 'https://esempio.test/copertina.jpg',
		tracklist: 'https://esempio.test/album/20/tracks',
	},
};

describe('likedSlice', () => {
	it('aggiungi mette il brano nell\'elenco', () => {
		const stato = reducer(undefined, aggiungi(brano));
		expect(stato).toEqual([brano]);
	});

	it('togli rimuove il brano per id', () => {
		const stato = reducer([brano], togli(brano.id));
		expect(stato).toEqual([]);
	});
});
