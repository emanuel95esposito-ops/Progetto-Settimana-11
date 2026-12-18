import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { albumArtista } from '../api';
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
				<div className="row g-3 placeholder-glow">
					{Array.from({ length: 6 }, (_, i) => (
						<div key={i} className="col-6 col-md-4 col-lg-3 col-xl-2">
							<div className="ratio ratio-1x1">
								<span className="placeholder rounded-2" />
							</div>
						</div>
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
			<div className="row g-3">
				{album.map((a) => (
					<div key={a.id} className="col-6 col-md-4 col-lg-3 col-xl-2">
						<Link to={`/album/${a.id}`} className="d-block text-decoration-none">
							<div className="ratio ratio-1x1 mb-2">
								<img
									className="object-fit-cover rounded-2"
									src={a.cover_medium}
									alt={`Copertina di ${a.title}`}
								/>
							</div>
							<div className="text-truncate small fw-semibold">{a.title}</div>
							<small className="disco-anno">{a.release_date.slice(0, 4)}</small>
						</Link>
					</div>
				))}
			</div>
		</section>
	);
}
