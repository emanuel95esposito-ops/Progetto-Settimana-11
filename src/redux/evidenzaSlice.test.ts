import reducer, { confermaArtistaSettimana, settimanaCorrente } from './evidenzaSlice';
import { loadState, saveState } from './persistenza';
import type { Artist, Track } from '../types/deezer';
const artista = (id: number): Artist => ({
	id,
	name: `Artista ${id}`,
	link: `https://esempio.test/artista/${id}`,
	picture: `https://esempio.test/artista/${id}/foto.jpg`,
	picture_small: `https://esempio.test/artista/${id}/foto-small.jpg`,
	picture_medium: `https://esempio.test/artista/${id}/foto-medium.jpg`,
	picture_big: `https://esempio.test/artista/${id}/foto-big.jpg`,
	picture_xl: `https://esempio.test/artista/${id}/foto-xl.jpg`,
	tracklist: `https://esempio.test/artista/${id}/top`,
	type: 'artist',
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


describe('artista settimanale persistente', () => {
	it('non cambia passando ad altri brani nella stessa settimana', () => {
		const primo = reducer(undefined, confermaArtistaSettimana({ settimana: '2026-12-14', brano: brano(1,1) }));
		expect(reducer(primo, confermaArtistaSettimana({ settimana: '2026-12-14', brano: brano(2,2) }))).toEqual(primo);
	});
	it('si rinnova alla settimana successiva', () => {
		const primo = reducer(undefined, confermaArtistaSettimana({ settimana: '2026-12-14', brano: brano(1,1) }));
		expect(reducer(primo, confermaArtistaSettimana({ settimana: '2026-12-21', brano: brano(2,2) })).brano?.artist.id).toBe(2);
	});
	it('la settimana va da lunedi a domenica anche a cavallo di anno', () => {
		expect(settimanaCorrente(new Date(2027,0,3))).toBe('2026-12-28');
		expect(settimanaCorrente(new Date(2027,0,4))).toBe('2027-1-4');
	});
	it('conserva la scelta al ricaricamento senza perdere preferiti e recenti', () => {
		const stato = { albumPreferiti: [], liked: [brano(3,3)], recent: [brano(2,2)], artistiPreferiti: [artista(4)], evidenza: { settimana: '2026-12-14', brano: brano(1,1) } };
		saveState(stato);
		expect(loadState()).toEqual(stato);
	});
	it('legge i vecchi salvataggi senza cancellare i dati esistenti', () => {
		const vecchio = { liked: [brano(3,3)], recent: [brano(2,2)], artistiPreferiti: [] };
		localStorage.setItem('spotify-redux', JSON.stringify(vecchio));
		expect(loadState()).toEqual({ ...vecchio, albumPreferiti: [], evidenza: { settimana: '', brano: null } });
	});
});
