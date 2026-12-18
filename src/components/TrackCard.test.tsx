import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { store } from '../redux/store';
import type { Track } from '../types/deezer';
import TrackCard from './TrackCard';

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

describe('TrackCard', () => {
	it('mostra titolo e artista del brano', () => {
		render(
			<Provider store={store}>
				<MemoryRouter>
					<TrackCard brano={brano} brani={[brano]} indice={0} />
				</MemoryRouter>
			</Provider>
		);

		expect(screen.getByText('Brano di prova')).toBeInTheDocument();
		expect(screen.getByText('Artista di prova')).toBeInTheDocument();
	});
});
