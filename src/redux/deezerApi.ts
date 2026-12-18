import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { AlbumDettaglio, SearchResponse, Track } from '../types/deezer';

export const deezerApi = createApi({
	reducerPath: 'deezerApi',
	baseQuery: fetchBaseQuery({
		baseUrl: 'https://striveschool-api.herokuapp.com/api/deezer',
	}),
	endpoints: (builder) => ({
		// La ricerca per testo restituisce anche brani di altri artisti che
		// contengono il nome nel titolo: si tengono solo quelli dell'artista.
		braniArtista: builder.query<Track[], string>({
			query: (nome) => `search?q=${encodeURIComponent(nome)}`,
			transformResponse: (risposta: SearchResponse, _meta, nome) =>
				risposta.data.filter(
					(brano) => brano.artist.name.toLowerCase() === nome.toLowerCase()
				),
		}),
		album: builder.query<AlbumDettaglio, number>({
			query: (id) => `album/${id}`,
			transformResponse: (album: AlbumDettaglio) => ({
				...album,
				tracks: {
					data: album.tracks.data.map((brano) => ({
						...brano,
						artist: album.artist,
						album: {
							id: album.id,
							title: album.title,
							cover_medium: album.cover_medium,
							tracklist: album.tracklist,
						},
					})),
				},
			}),
		}),
	}),
});

export const { useBraniArtistaQuery, useAlbumQuery } = deezerApi;
