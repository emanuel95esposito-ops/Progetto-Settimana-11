import { useEffect, useState } from 'react';
import { cercaBrani } from '../api';
import RigaBrani from '../components/RigaBrani';
import { SkeletonBrani } from '../components/Skeleton';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { playQueue } from '../redux/playerSlice';
import type { Track } from '../types/deezer';

const GENERI = ['Rock', 'Pop', 'Hip Hop'];

export default function Home() {
	const dispatch = useAppDispatch();
	const recenti = useAppSelector((s) => s.recent);
	const branoCorrente = useAppSelector((s) => s.player.branoCorrente);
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

	// Come su Spotify, il player non si presenta mai vuoto: appena i brani
	// sono pronti il primo si carica, fermo, in attesa che si prema play.
	useEffect(() => {
		if (branoCorrente || righe.length === 0 || righe[0].length === 0) return;
		dispatch(playQueue({ brani: righe[0], indice: 0, avvia: false }));
	}, [righe, branoCorrente, dispatch]);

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
