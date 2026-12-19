import { configureStore } from '@reduxjs/toolkit';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { Provider } from 'react-redux';
import reducer from '../redux/artistiPreferitiSlice';
import type { Artist } from '../types/deezer';
import CardArtista from './CardArtista';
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


it('il cuore del catalogo aggiunge e rimuove un artista', () => {
	const store = configureStore({ reducer: { artistiPreferiti: reducer } });
	const persona = artista(1);
	render(<Provider store={store}><MemoryRouter><CardArtista artista={persona} /></MemoryRouter></Provider>);
	fireEvent.click(screen.getByRole('button', { name: 'Aggiungi Artista 1 agli artisti preferiti' }));
	expect(store.getState().artistiPreferiti).toEqual([persona]);
	fireEvent.click(screen.getByRole('button', { name: 'Togli Artista 1 dagli artisti preferiti' }));
	expect(store.getState().artistiPreferiti).toEqual([]);
});
