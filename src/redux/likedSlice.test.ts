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
