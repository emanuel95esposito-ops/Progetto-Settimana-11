import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { SkeletonBrani } from '../components/Skeleton';
import TrackCard from '../components/TrackCard';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { searchSongs } from '../redux/searchSlice';

type Ordine = 'rilevanza' | 'titolo' | 'durata';

export default function SearchResults() {
	const [params] = useSearchParams();
	const q = params.get('q')?.trim() ?? '';
	const dispatch = useAppDispatch();
	const { risultati, stato, errore } = useAppSelector((s) => s.search);
	const [ordine, setOrdine] = useState<Ordine>('rilevanza');

	useEffect(() => {
		if (!q) return;
		const richiesta = dispatch(searchSongs(q));
		// Cambiare ricerca o uscire dalla pagina annulla quella ancora in corso.
		return () => richiesta.abort();
	}, [q, dispatch]);

	// toSorted restituisce una copia: sort ordinerebbe in place l'array
	// dello store, che e' immutabile.
	const ordinati = risultati.toSorted((a, b) => {
		if (ordine === 'titolo') return a.title.localeCompare(b.title);
		if (ordine === 'durata') return a.duration - b.duration;
		return b.rank - a.rank;
	});

	if (!q) return <p>Scrivi qualcosa nella barra di ricerca.</p>;

	return (
		<>
			<div className="intestazione-pagina d-flex flex-wrap align-items-center justify-content-between mb-4">
				<h1 className="m-0">Risultati per “{q}”</h1>
				<label className="ordinamento d-flex align-items-center gap-2">
					Ordina per
					<select
						className="py-1 px-2 border-0 rounded-1"
						value={ordine}
						onChange={(e) => setOrdine(e.target.value as Ordine)}
					>
						<option value="rilevanza">Rilevanza</option>
						<option value="titolo">Titolo</option>
						<option value="durata">Durata</option>
					</select>
				</label>
			</div>
			{stato === 'in corso' && <SkeletonBrani />}
			{stato === 'errore' && <p role="alert">{errore}</p>}
			{stato === 'ok' && ordinati.length === 0 && (
				<p>Nessun risultato per “{q}”.</p>
			)}
			<div className="griglia-brani d-flex flex-wrap gap-3">
				{stato !== 'in corso' && ordinati.map((brano, i) => (
					<TrackCard key={brano.id} brano={brano} brani={ordinati} indice={i} />
				))}
			</div>
		</>
	);
}
