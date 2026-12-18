import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { SkeletonBrani } from '../components/Skeleton';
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
	// L'esito porta con se' l'id a cui appartiene: se non coincide con quello
	// nell'URL si e' ancora in caricamento, senza azzerare lo stato nell'effetto.
	const [esito, setEsito] = useState<{
		id: string;
		album: RispostaAlbum | null;
		errore: string | null;
	} | null>(null);

	useEffect(() => {
		const controller = new AbortController();
		fetch(`${BASE}/album/${encodeURIComponent(id)}`, { signal: controller.signal })
			.then((r) => {
				if (!r.ok) throw new Error(`Album non trovato (HTTP ${r.status})`);
				return r.json() as Promise<RispostaAlbum>;
			})
			.then((album) => setEsito({ id, album, errore: null }))
			.catch((e: Error) => {
				if (e.name !== 'AbortError') setEsito({ id, album: null, errore: e.message });
			});
		return () => controller.abort();
	}, [id]);

	if (esito?.id !== id) return <SkeletonBrani />;
	if (esito.errore) return <p role="alert">{esito.errore}</p>;
	const album = esito.album!;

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
			<div className="intestazione-pagina d-flex flex-wrap align-items-center justify-content-between mb-4">
				<div>
					<h1 className="m-0">{album.title}</h1>
					<p className="sottotitolo mt-1 mb-0">{album.artist.name}</p>
				</div>
			</div>
			<div className="griglia-brani d-flex flex-wrap gap-3">
				{brani.map((brano, i) => (
					<TrackCard key={brano.id} brano={brano} brani={brani} indice={i} />
				))}
			</div>
		</>
	);
}
