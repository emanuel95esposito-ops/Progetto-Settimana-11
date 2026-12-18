import { useEffect, useState } from 'react';
import { topArtista } from '../api';
import type { Track } from '../types/deezer';
import RigaTraccia from './RigaTraccia';

export default function PopolariArtista({ id }: { id: number }) {
	// L'esito porta con se' l'id a cui appartiene: se non coincide con quello
	// ricevuto si e' ancora in caricamento, senza azzerare lo stato nell'effetto.
	const [esito, setEsito] = useState<{ id: number; brani: Track[] | null } | null>(
		null
	);

	useEffect(() => {
		const controller = new AbortController();
		topArtista(id, controller.signal)
			.then((brani) => setEsito({ id, brani }))
			.catch((e: Error) => {
				// Sezione accessoria: se fallisce, semplicemente non compare.
				if (e.name !== 'AbortError') setEsito({ id, brani: null });
			});
		return () => controller.abort();
	}, [id]);

	if (esito?.id !== id) {
		return (
			<section className="mb-4 placeholder-glow" role="status" aria-label="Caricamento">
				<h2>Popolari</h2>
				{Array.from({ length: 5 }, (_, i) => (
					<span key={i} className="placeholder d-block col-12 mb-3" />
				))}
			</section>
		);
	}

	const { brani } = esito;
	if (!brani || brani.length === 0) return null;

	return (
		<section className="mb-4">
			<h2>Popolari</h2>
			<ol className="scaletta list-unstyled m-0">
				{brani.map((brano, i) => (
					<RigaTraccia key={brano.id} brano={brano} brani={brani} indice={i} />
				))}
			</ol>
		</section>
	);
}
