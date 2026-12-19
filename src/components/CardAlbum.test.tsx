import { configureStore } from '@reduxjs/toolkit';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import reducer, { aggiungiAlbum } from '../redux/albumPreferitiSlice';
import { loadState, saveState } from '../redux/persistenza';
import CardAlbum from './CardAlbum';
import type { Artist, Track, AlbumPreferito } from '../types/deezer';
afterEach(cleanup);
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



const traccia = brano(1,1);
const album: AlbumPreferito = { ...traccia.album, artist: traccia.artist, release_date: '2020-06-01', record_type: 'ep', nb_tracks: 4, duration: 900 };
describe('album preferiti', () => {
	it('la card mostra artista, anno, tipo e numero dei brani', () => {
		const store = configureStore({ reducer: { albumPreferiti: reducer } });
		render(<Provider store={store}><MemoryRouter><CardAlbum album={album}/></MemoryRouter></Provider>);
		expect(screen.getByText('Artista 1')).toBeInTheDocument();
		expect(screen.getByText('2020 · EP')).toBeInTheDocument();
		expect(screen.getByText(/4 brani/)).toBeInTheDocument();
		fireEvent.click(screen.getByRole('button', { name: 'Aggiungi agli album preferiti' }));
		expect(store.getState().albumPreferiti).toEqual([album]);
		fireEvent.click(screen.getByRole('button', { name: 'Togli dagli album preferiti' }));
		expect(store.getState().albumPreferiti).toEqual([]);
	});
	it('non duplica lo stesso album', () => {
		const primo = reducer(undefined, aggiungiAlbum(album));
		expect(reducer(primo, aggiungiAlbum(album))).toEqual([album]);
	});
	it('conserva album e gli altri preferiti dopo il ricaricamento', () => {
		const dati = { liked: [traccia], recent: [traccia], artistiPreferiti: [traccia.artist], albumPreferiti: [album], evidenza: { settimana: '', brano: null } };
		saveState(dati);
		expect(loadState()).toEqual(dati);
	});
});
