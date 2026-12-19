import { configureStore } from '@reduxjs/toolkit';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import authReducer, { apriAccesso, chiudiAccesso, richiediAccesso } from '../redux/authSlice';
import playerReducer, { playQueue } from '../redux/playerSlice';
import type { Track } from '../types/deezer';
import ModaleAccesso from './ModaleAccesso';

vi.mock('./auth', () => ({ accedi: vi.fn(), registra: vi.fn(), messaggioAuth: vi.fn() }));

afterEach(cleanup);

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


function prepara() {
	const store = configureStore({ reducer: { auth: authReducer, player: playerReducer } });
	store.dispatch(playQueue({ brani: [brano], indice: 0, avvia: false }));
	render(<Provider store={store}><ModaleAccesso /></Provider>);
	return store;
}

function verificaFoto(titolo = brano.album.title, indirizzo = brano.album.cover_medium) {
	expect(screen.getByAltText('Copertina di ' + titolo)).toHaveAttribute('src', indirizzo);
	expect(screen.getByRole('dialog').style.getPropertyValue('--copertina')).toContain(indirizzo);
}

describe('contesto visivo delle modali di accesso', () => {
	it('il login diretto usa il brano corrente e conserva la foto passando alla registrazione', () => {
		const store = prepara();
		act(() => { store.dispatch(apriAccesso('accedi')); });
		expect(screen.getByLabelText('Email')).toBeInTheDocument();
		expect(screen.queryByText(/Per ascoltare/)).not.toBeInTheDocument();
		verificaFoto();
		fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Registrati' }));
		expect(screen.getByLabelText('Ripeti password')).toBeInTheDocument();
		verificaFoto();
	});

	it('il brano richiesto prevale sul player e resta nei due moduli e tornando alla scelta', () => {
		const store = prepara();
		const richiesto = { ...brano, id: 2, title: 'Altro brano', album: { ...brano.album, title: 'Altro album', cover_medium: 'https://esempio.test/altro.jpg' } };
		act(() => { store.dispatch(richiediAccesso(richiesto)); });
		verificaFoto(richiesto.album.title, richiesto.album.cover_medium);
		fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Accedi' }));
		expect(screen.getByLabelText('Email')).toBeInTheDocument();
		verificaFoto(richiesto.album.title, richiesto.album.cover_medium);
		fireEvent.click(screen.getByRole('button', { name: 'Torna alla scelta' }));
		fireEvent.click(screen.getByRole('button', { name: 'Iscriviti' }));
		expect(screen.getByLabelText('Ripeti password')).toBeInTheDocument();
		verificaFoto(richiesto.album.title, richiesto.album.cover_medium);
	});

	it('alla riapertura aggiorna la copertina e non conserva la password precedente', async () => {
		const store = prepara();
		act(() => { store.dispatch(apriAccesso('accedi')); });
		fireEvent.change(screen.getByLabelText('Password', { exact: true }), { target: { value: 'prova-locale' } });
		act(() => { store.dispatch(chiudiAccesso()); });
		await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
		const altro = { ...brano, id: 3, album: { ...brano.album, title: 'Nuovo album', cover_medium: 'https://esempio.test/nuovo.jpg' } };
		act(() => {
			store.dispatch(playQueue({ brani: [altro], indice: 0, avvia: false }));
			store.dispatch(apriAccesso('accedi'));
		});
		verificaFoto(altro.album.title, altro.album.cover_medium);
		expect(screen.getByLabelText('Password', { exact: true })).toHaveValue('');
	});
});
