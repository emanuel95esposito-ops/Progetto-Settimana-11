import { configureStore } from '@reduxjs/toolkit';
import { render, screen, cleanup } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { cercaBrani, albumArtista } from '../api';
import Catalogo from './Catalogo';
import type { Artist, Track } from '../types/deezer';
vi.mock('../api', () => ({ cercaBrani: vi.fn(), albumArtista: vi.fn() }));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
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


it('raggruppa gli album per genere e alterna artisti diversi nella stessa riga', async () => {
    vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
    vi.mocked(cercaBrani).mockImplementation(async query => {
        const id = query === 'Rock' ? 1 : query === 'Pop' ? 3 : 5;
        return [brano(id,id), brano(id+1,id+1)];
    });
    vi.mocked(albumArtista).mockImplementation(async id => [0,1].map(n => ({
        id: id*10+n, title: 'Disco ' + id + '-' + n, link: 'https://esempio.test/album',
        cover_medium: 'https://esempio.test/cover.jpg', cover_big: '', cover_xl: '', release_date: '2020-01-01', record_type: 'album', genre_id: 152, fans: 0, tracklist: 'https://esempio.test/tracce', explicit_lyrics: false,
    })));
    const store = configureStore({ reducer: { albumPreferiti: () => [] } });
    render(<Provider store={store}><MemoryRouter><Catalogo tipo="album" /></MemoryRouter></Provider>);
    const rock = await screen.findByRole('heading', { name: 'Rock' });
    expect(screen.getByRole('heading', { name: 'Pop' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Hip Hop' })).toBeInTheDocument();
    const titoli = [...rock.closest('section')!.querySelectorAll('h3')].map(e => e.textContent);
    expect(titoli).toEqual(['Disco 1-0','Disco 2-0','Disco 1-1','Disco 2-1']);
});
