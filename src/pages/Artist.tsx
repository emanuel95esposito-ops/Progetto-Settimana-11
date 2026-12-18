import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { cercaBrani } from '../api';
import BiografiaArtista from '../components/BiografiaArtista';
import DiscografiaArtista from '../components/DiscografiaArtista';
import PopolariArtista from '../components/PopolariArtista';
import { SkeletonBrani } from '../components/Skeleton';
import TrackCard from '../components/TrackCard';
import type { Track } from '../types/deezer';

export default function Artist() {
	const { nome = '' } = useParams();
	// L'esito porta con se' il nome a cui appartiene: se non coincide con quello
	// nell'URL e' di un altro artista, quindi si e' ancora in caricamento.
	// Cosi' non serve azzerare lo stato dentro l'effetto a ogni cambio di nome.
	const [esito, setEsito] = useState<{
		nome: string;
		brani: Track[] | null;
		errore: string | null;
	} | null>(null);

	useEffect(() => {
		const controller = new AbortController();
		cercaBrani(nome, controller.signal)
			// La ricerca per nome restituisce anche brani di altri artisti.
			.then((r) =>
				setEsito({
					nome,
					brani: r.filter((b) => b.artist.name.toLowerCase() === nome.toLowerCase()),
					errore: null,
				})
			)
			.catch((e: Error) => {
				if (e.name !== 'AbortError') setEsito({ nome, brani: null, errore: e.message });
			});
		return () => controller.abort();
	}, [nome]);

	const caricamento = esito?.nome !== nome;
	const brani = caricamento ? null : esito.brani;
	const errore = caricamento ? null : esito.errore;
	// La rotta porta il nome, non l'id: l'id si legge dai brani trovati.
	const idArtista = brani?.[0]?.artist.id;

	return (
		<>
			<div className="intestazione-pagina d-flex flex-wrap align-items-center justify-content-between mb-4">
				<h1 className="m-0">{nome}</h1>
			</div>
			<BiografiaArtista nome={nome} />
			{idArtista !== undefined && (
				<>
					<PopolariArtista id={idArtista} />
					<DiscografiaArtista id={idArtista} />
				</>
			)}
			{errore && <p role="alert">{errore}</p>}
			{caricamento && <SkeletonBrani />}
			{brani?.length === 0 && <p>Nessun brano trovato per questo artista.</p>}
			<div className="griglia-brani d-flex flex-wrap gap-3">
				{brani?.map((brano, i) => (
					<TrackCard key={brano.id} brano={brano} brani={brani} indice={i} />
				))}
			</div>
		</>
	);
}
