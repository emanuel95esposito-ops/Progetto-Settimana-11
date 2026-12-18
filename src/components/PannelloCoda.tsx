import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { FaTimes } from 'react-icons/fa';
import { cercaBiografia } from '../api';
import type { Biografia } from '../api';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { vaiA } from '../redux/queueSlice';
import { artistaDellaSettimana } from '../redux/selettori';

// Quanti brani successivi si vedono prima di espandere l'elenco.
const PROSSIMI_VISIBILI = 4;

const linkArtista = (nome: string) => `/artista/${encodeURIComponent(nome)}`;

// Due righe di biografia: la pagina dell'artista ha gia' il testo intero.
// Se Wikipedia non ha la voce (o la richiesta fallisce) il blocco non c'e'.
function InfoArtista({ nome }: { nome: string }) {
	// L'esito porta con se' il nome a cui appartiene: al cambio di brano si
	// resta in caricamento senza azzerare lo stato dentro l'effetto.
	const [esito, setEsito] = useState<{ nome: string; bio: Biografia | null } | null>(
		null
	);

	useEffect(() => {
		const controller = new AbortController();
		cercaBiografia(nome, controller.signal)
			.then((bio) => setEsito({ nome, bio }))
			.catch((e: Error) => {
				if (e.name !== 'AbortError') setEsito({ nome, bio: null });
			});
		return () => controller.abort();
	}, [nome]);

	if (esito?.nome !== nome) {
		return (
			<div className="placeholder-glow" role="status" aria-label="Caricamento">
				<span className="placeholder d-block col-5 mb-2" />
				<span className="placeholder d-block col-12 mb-1" />
				<span className="placeholder d-block col-9" />
			</div>
		);
	}
	if (!esito.bio) return null;

	return (
		<div>
			<Link to={linkArtista(nome)} className="fw-bold d-block mb-1">
				{nome}
			</Link>
			<p className="coda-estratto small mb-1">{esito.bio.estratto}</p>
			<small className="coda-secondario">
				<a href={esito.bio.url} target="_blank" rel="noreferrer">
					Da Wikipedia, CC BY-SA
				</a>
			</small>
		</div>
	);
}

export default function PannelloCoda({ onChiudi }: { onChiudi: () => void }) {
	const dispatch = useAppDispatch();
	const corrente = useAppSelector((s) => s.player.branoCorrente);
	const { brani, indice } = useAppSelector((s) => s.queue);
	const recenti = useAppSelector((s) => s.recent);
	const [espansa, setEspansa] = useState(false);

	// L'indice reale resta nella coppia, perche' vaiA lavora sulla coda intera
	// e non sulla fetta che si vede.
	const prossimi = brani
		.map((brano, i) => ({ brano, i }))
		.filter(({ i }) => i > indice);
	const visibili = espansa ? prossimi : prossimi.slice(0, PROSSIMI_VISIBILI);
	const settimana = artistaDellaSettimana(recenti);

	return (
		<aside className="pannello-coda d-flex flex-column gap-4 px-3 pt-3 overflow-y-auto">
			<header className="d-flex align-items-center justify-content-between">
				<h2 className="h5 m-0">In coda</h2>
				<button
					type="button"
					className="btn btn-link p-0 text-white"
					onClick={onChiudi}
					aria-label="Chiudi la coda"
				>
					<FaTimes />
				</button>
			</header>

			{corrente && (
				<section>
					<h3 className="coda-titolo h6">In ascolto</h3>
					<div className="corrente d-flex align-items-center gap-2">
						<img
							className="rounded-2"
							src={corrente.album.cover_medium}
							alt=""
							width={48}
							height={48}
						/>
						<div className="text-truncate">
							<div className="text-truncate fw-bold">{corrente.title}</div>
							<small className="d-block text-truncate">{corrente.artist.name}</small>
						</div>
					</div>
				</section>
			)}

			<section>
				<h3 className="coda-titolo h6">Prossimi in coda</h3>
				{prossimi.length === 0 ? (
					<p className="coda-secondario small m-0">Nessun altro brano in coda.</p>
				) : (
					<>
						<ol className="list-unstyled m-0 d-flex flex-column gap-1">
							{visibili.map(({ brano, i }) => (
								<li key={`${brano.id}-${i}`}>
									<button
										type="button"
										className="coda-traccia d-flex flex-column w-100 border-0 bg-transparent rounded-2 px-2 py-1 text-start"
										onClick={() => dispatch(vaiA(i))}
									>
										<span className="text-truncate">{brano.title}</span>
										<small className="coda-secondario d-block text-truncate">
											{brano.artist.name}
										</small>
									</button>
								</li>
							))}
						</ol>
						{prossimi.length > PROSSIMI_VISIBILI && (
							<button
								type="button"
								className="btn btn-link p-0 mt-2 small"
								onClick={() => setEspansa(!espansa)}
								aria-expanded={espansa}
							>
								{espansa ? 'Mostra meno' : `Mostra tutti (${prossimi.length})`}
							</button>
						)}
					</>
				)}
			</section>

			{corrente && <InfoArtista nome={corrente.artist.name} />}

			{settimana && (
				<section>
					<h3 className="coda-titolo h6">Artista della settimana</h3>
					<Link to={linkArtista(settimana.artista.name)} className="fw-bold d-block">
						{settimana.artista.name}
					</Link>
					<small className="coda-secondario">{settimana.brano.title}</small>
				</section>
			)}
		</aside>
	);
}
