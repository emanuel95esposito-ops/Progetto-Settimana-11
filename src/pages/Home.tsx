import { useEffect, useState } from 'react';
import { cercaBrani } from '../api';
import RigaBrani from '../components/RigaBrani';
import { SkeletonBrani } from '../components/Skeleton';
import { useAppSelector } from '../redux/hooks';
import type { Track } from '../types/deezer';

const GENERI = ['Rock', 'Pop', 'Hip Hop'];

export default function Home() {
	const recenti = useAppSelector((s) => s.recent);
	// Lo store ha un solo set di risultati di ricerca, che serve alla pagina di
	// ricerca: le tre righe dei generi vivono qui, nello stato del componente.
	const [righe, setRighe] = useState<Track[][]>([]);
	const [errore, setErrore] = useState<string | null>(null);

	useEffect(() => {
		const controller = new AbortController();
		Promise.all(GENERI.map((g) => cercaBrani(g, controller.signal)))
			.then((risultati) => setRighe(risultati.map((r) => r.slice(0, 10))))
			.catch((e: Error) => {
				if (e.name !== 'AbortError') setErrore(e.message);
			});
		return () => controller.abort();
	}, []);

	return (
		<>
			{recenti.length > 0 && (
				<RigaBrani titolo="Ascoltati di recente" brani={recenti} />
			)}
			{errore && <p role="alert">{errore}</p>}
			{!errore && righe.length === 0 && (
				<>
					{GENERI.map((g) => (
						<section key={g} className="riga-brani">
							<h2>{g}</h2>
							<SkeletonBrani scorrevole />
						</section>
					))}
				</>
			)}
			{righe.map((brani, i) => (
				<RigaBrani key={GENERI[i]} titolo={GENERI[i]} brani={brani} />
			))}
		</>
	);
}
