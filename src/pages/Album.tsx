import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import TrackCard from '../components/TrackCard';
import type { Album as AlbumTipo, Artist, Track } from '../types/deezer';

// api.ts non ha una funzione per l'album, quindi la chiamata e' qui.
const BASE = 'https://striveschool-api.herokuapp.com/api/deezer';

// I brani dentro la risposta dell'album non portano il campo `album`:
// lo si aggiunge sotto, cosi' diventano dei Track completi.
type BranoGrezzo = Omit<Track, 'album'>;
interface RispostaAlbum extends AlbumTipo {
	artist: Artist;
	tracks: { data: BranoGrezzo[] };
}

export default function Album() {
	const { id = '' } = useParams();
	const [album, setAlbum] = useState<RispostaAlbum | null>(null);
	const [errore, setErrore] = useState<string | null>(null);

	useEffect(() => {
		const controller = new AbortController();
		setAlbum(null);
		setErrore(null);
		fetch(`${BASE}/album/${encodeURIComponent(id)}`, { signal: controller.signal })
			.then((r) => {
				if (!r.ok) throw new Error(`Album non trovato (HTTP ${r.status})`);
				return r.json() as Promise<RispostaAlbum>;
			})
			.then(setAlbum)
			.catch((e: Error) => {
				if (e.name !== 'AbortError') setErrore(e.message);
			});
		return () => controller.abort();
	}, [id]);

	if (errore) return <p role="alert">{errore}</p>;
	if (!album) return <p>Caricamento…</p>;

	const brani: Track[] = album.tracks.data.map((b) => ({
		...b,
		album: {
			id: album.id,
			title: album.title,
			cover_medium: album.cover_medium,
			tracklist: album.tracklist,
		},
	}));

	return (
		<>
			<div className="intestazione-pagina">
				<div>
					<h1>{album.title}</h1>
					<p className="sottotitolo">{album.artist.name}</p>
				</div>
			</div>
			<div className="griglia-brani">
				{brani.map((brano, i) => (
					<TrackCard key={brano.id} brano={brano} brani={brani} indice={i} />
				))}
			</div>
		</>
	);
}
