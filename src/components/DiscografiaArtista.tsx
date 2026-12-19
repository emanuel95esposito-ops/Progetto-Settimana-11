import { useEffect, useState } from 'react';
import Carosello from './Carosello';
import CardAlbum from './CardAlbum';
import { albumArtista } from '../api';
import { SkeletonCard } from './Skeleton';
import type { AlbumArtista, Artist } from '../types/deezer';

export default function DiscografiaArtista({ id, artista }: { id: number; artista: Artist }) {
	// Stessa logica di PopolariArtista: l'esito conosce il suo id.
	const [esito, setEsito] = useState<{ id: number; album: AlbumArtista[] | null } | null>(
		null
	);

	useEffect(() => {
		const controller = new AbortController();
		albumArtista(id, controller.signal)
			.then((album) => setEsito({ id, album }))
			.catch((e: Error) => {
				if (e.name !== 'AbortError') setEsito({ id, album: null });
			});
		return () => controller.abort();
	}, [id]);

	if (esito?.id !== id) {
		return (
			<section className="mb-4" role="status" aria-label="Caricamento">
				<h2>Discografia</h2>
				<div className="d-flex gap-3 overflow-hidden">
					{Array.from({ length: 6 }, (_, i) => (
						<SkeletonCard key={i} />
					))}
				</div>
			</section>
		);
	}

	const { album } = esito;
	if (!album || album.length === 0) return null;

	return (
		<section className="discografia mb-4">
			<h2>Discografia</h2>
			<Carosello chiave={album}>
				{album.map(a => <CardAlbum key={a.id} album={{ ...a, artist: artista }} />)}
			</Carosello>
		</section>
	);
}
