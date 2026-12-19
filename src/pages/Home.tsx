import IntestazioneCatalogo from '../components/IntestazioneCatalogo';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { cercaBrani } from '../api';
import RigaBrani from '../components/RigaBrani';
import { SkeletonBrani } from '../components/Skeleton';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { playQueue } from '../redux/playerSlice';
import type { Track } from '../types/deezer';

const GENERI = ['Rock', 'Pop', 'Hip Hop'];

const idGenere = (genere: string) =>
	`genere-${genere.toLowerCase().replace(/\s+/g, '-')}`;

// Due per riga quando il contenuto ha spazio, anche con la coda aperta.
const colonnaEvidenza = 'col-12 evidenza-colonna';

const classeCardEvidenza =
	'card-evidenza w-100 position-relative overflow-hidden rounded-3 border-0 d-flex align-items-end p-3 p-sm-4 text-start text-decoration-none';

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

	const scelto = useAppSelector((s) => s.evidenza.brano);
	const artistaDelMomento = scelto ? { artista: scelto.artist, brano: scelto } : null;
	const generiCaricati = righe.flatMap((brani, i) =>
		brani.length > 0 ? [{ genere: GENERI[i], copertina: brani[0].album.cover_medium }] : []
	);

	return (
		<>
			<IntestazioneCatalogo titolo="Cosa ascoltiamo oggi?" />
			{(artistaDelMomento || generiCaricati.length > 0) && (
				<section className="evidenza row g-3 mb-4" aria-label="In evidenza">
					{artistaDelMomento && (
						<div className={colonnaEvidenza}>
							<Link
								to={`/artista/${encodeURIComponent(artistaDelMomento.artista.name)}`}
								className={classeCardEvidenza}
								style={{ backgroundImage: `url(${artistaDelMomento.artista.picture_medium})` }}
							>
								<span className="position-relative">
									<small className="d-block">Artista della settimana</small>
									<span className="fs-4 fw-bold">{artistaDelMomento.artista.name}</span>
								</span>
							</Link>
						</div>
					)}
					{generiCaricati.map(({ genere, copertina }) => (
						<div key={genere} className={colonnaEvidenza}>
							<button
								type="button"
								className={classeCardEvidenza}
								style={{ backgroundImage: `url(${copertina})` }}
								onClick={() =>
									document
										.getElementById(idGenere(genere))
										?.scrollIntoView({ behavior: 'smooth' })
								}
							>
								<span className="position-relative fs-4 fw-bold">{genere}</span>
							</button>
						</div>
					))}
				</section>
			)}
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
				<RigaBrani
					key={GENERI[i]}
					id={idGenere(GENERI[i])}
					titolo={GENERI[i]}
					brani={brani}
				/>
			))}
		</>
	);
}
