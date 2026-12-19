import CuoreAlbum from '../components/CuoreAlbum';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import RigaTraccia from '../components/RigaTraccia';
import { SkeletonBrani } from '../components/Skeleton';
import { formattaDurataTotale } from '../components/formatta';
import type { Album as AlbumTipo, Artist, Track } from '../types/deezer';

// api.ts non ha una funzione per l'album, quindi la chiamata e' qui.
const BASE = 'https://striveschool-api.herokuapp.com/api/deezer';

// I brani dentro la risposta dell'album non portano il campo `album`:
// lo si aggiunge sotto, cosi' diventano dei Track completi.
type BranoGrezzo = Omit<Track, 'album'>;
interface RispostaAlbum extends AlbumTipo {
	artist: Artist;
	tracks: { data: BranoGrezzo[] };
	// Campi che la risposta porta e il tipo Album non dichiara, perche'
	// altrove servono solo id, titolo e copertina.
	release_date: string;
	nb_tracks: number;
	duration: number;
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
			<header className="intestazione-album d-flex flex-wrap align-items-end gap-4 mb-4">
				<img
					className="album-copertina rounded-3"
					src={album.cover_medium}
					alt={`Copertina di ${album.title}`}
				/>
				<div>
					<p className="album-tipo mb-1">Album</p>
					<div className="d-flex align-items-center flex-wrap gap-3"><h1 className="m-0">{album.title}</h1><CuoreAlbum album={album} /></div>
					<p className="sottotitolo mt-2 mb-0">
						<Link to={`/artista/${encodeURIComponent(album.artist.name)}`}>
							{album.artist.name}
						</Link>
						{album.release_date && ` · ${album.release_date.slice(0, 4)}`}
						{` · ${album.nb_tracks} brani`}
						{album.duration > 0 && ` · ${formattaDurataTotale(album.duration)}`}
					</p>
				</div>
			</header>
			<ol className="scaletta list-unstyled m-0">
				{brani.map((brano, i) => (
					<RigaTraccia key={brano.id} brano={brano} brani={brani} indice={i} />
				))}
			</ol>
		</>
	);
}
