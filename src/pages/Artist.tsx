import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { cercaBrani } from '../api';
import TrackCard from '../components/TrackCard';
import type { Track } from '../types/deezer';

export default function Artist() {
	const { nome = '' } = useParams();
	const [brani, setBrani] = useState<Track[] | null>(null);
	const [errore, setErrore] = useState<string | null>(null);

	useEffect(() => {
		const controller = new AbortController();
		setBrani(null);
		setErrore(null);
		cercaBrani(nome, controller.signal)
			// La ricerca per nome restituisce anche brani di altri artisti.
			.then((r) =>
				setBrani(r.filter((b) => b.artist.name.toLowerCase() === nome.toLowerCase()))
			)
			.catch((e: Error) => {
				if (e.name !== 'AbortError') setErrore(e.message);
			});
		return () => controller.abort();
	}, [nome]);

	return (
		<>
			<div className="intestazione-pagina">
				<h1>{nome}</h1>
			</div>
			{errore && <p role="alert">{errore}</p>}
			{!errore && brani === null && <p>Caricamento…</p>}
			{brani?.length === 0 && <p>Nessun brano trovato per questo artista.</p>}
			<div className="griglia-brani">
				{brani?.map((brano, i) => (
					<TrackCard key={brano.id} brano={brano} brani={brani} indice={i} />
				))}
			</div>
		</>
	);
}
