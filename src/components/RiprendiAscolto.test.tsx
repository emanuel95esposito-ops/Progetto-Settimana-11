import { configureStore } from '@reduxjs/toolkit';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import playerReducer, { playQueue, impostaProgresso } from '../redux/playerSlice';
import type { Track } from '../types/deezer';
import RiprendiAscolto from './RiprendiAscolto';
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


function prepara(recenti: Track[] = [brano]) {
	return configureStore({ reducer: { player: playerReducer, recent: () => recenti } });
}
function mostra(store: ReturnType<typeof prepara>) {
	render(<Provider store={store}><MemoryRouter><RiprendiAscolto /></MemoryRouter></Provider>);
}
describe('Riprendi ascolto', () => {
	it('riprende il brano corrente senza azzerare il progresso e permette la pausa', () => {
		const store = prepara();
		store.dispatch(playQueue({ brani: [brano], indice: 0, avvia: false }));
		store.dispatch(impostaProgresso(12));
		mostra(store);
		fireEvent.click(screen.getByRole('button', { name: 'Riprendi Brano di prova' }));
		expect(store.getState().player.progresso).toBe(12);
		expect(store.getState().player.inRiproduzione).toBe(true);
		fireEvent.click(screen.getByRole('button', { name: 'Metti in pausa Brano di prova' }));
		expect(store.getState().player.inRiproduzione).toBe(false);
	});
	it('senza brano corrente carica l ultimo recente', () => {
		const store = prepara();mostra(store);
		fireEvent.click(screen.getByRole('button', { name: 'Riprendi Brano di prova' }));
		expect(store.getState().player.branoCorrente?.id).toBe(brano.id);
	});
	it('senza ascolti non mostra un comando vuoto', () => {
		mostra(prepara([]));
		expect(screen.queryByRole('button')).not.toBeInTheDocument();
	});
});
