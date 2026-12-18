import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { albumArtista } from '../api';
import { SkeletonCard } from './Skeleton';
import type { AlbumArtista } from '../types/deezer';

export default function DiscografiaArtista({ id }: { id: number }) {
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
				<div className="d-flex flex-wrap gap-3">
					{Array.from({ length: 6 }, (_, i) => (
						<SkeletonCard key={i} />
					))}
				</div>
			</section>
		);
	}

	const { album } = esito;
	if (!album || album.length === 0) return null;

	// Stessa forma delle card dei brani (copertina, blocco di testo alto uguale):
	// cosi' Discografia e Altri brani si leggono come una griglia sola.
	return (
		<section className="discografia mb-4">
			<h2>Discografia</h2>
			<div className="d-flex flex-wrap gap-3">
				{album.map((a) => (
					<Link
						key={a.id}
						to={`/album/${a.id}`}
						className="track-card d-block flex-shrink-0 rounded-3 text-decoration-none"
					>
						<div className="track-copertina">
							<img
								className="d-block w-100 object-fit-cover rounded-2"
								src={a.cover_medium}
								alt={`Copertina di ${a.title}`}
							/>
						</div>
						<div className="track-testo">
							<h3 className="track-titolo mb-1 fs-6 fw-bold text-truncate">{a.title}</h3>
							<small className="disco-anno">{a.release_date.slice(0, 4)}</small>
						</div>
					</Link>
				))}
			</div>
		</section>
	);
}
