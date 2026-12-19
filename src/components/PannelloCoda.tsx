import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { LuPanelRightClose, LuPanelRightOpen } from 'react-icons/lu';
import { cercaBiografia } from '../api';
import type { Biografia } from '../api';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { vaiA } from '../redux/queueSlice';
import type { Artist } from '../types/deezer';
import { FaMusic } from 'react-icons/fa';

// Quanti brani successivi si vedono prima di espandere l'elenco.
const PROSSIMI_VISIBILI = 4;

const linkArtista = (nome: string) => `/artista/${encodeURIComponent(nome)}`;

// Due righe di biografia: la pagina dell'artista ha gia' il testo intero.
// Se Wikipedia non ha la voce (o la richiesta fallisce) il blocco non c'e'.
function InfoArtista({ artista, copertina }: { artista: Artist; copertina: string }) {
	const nome = artista.name;
	const foto = artista.picture_medium || copertina;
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
			<div className="coda-sezione rounded-3 p-3 placeholder-glow" role="status" aria-label="Caricamento">
				<img className="coda-immagine w-100 object-fit-cover rounded-2 mb-3" src={foto} alt={`Foto di ${nome}`} />
				<span className="placeholder d-block col-5 mb-2" />
				<span className="placeholder d-block col-12 mb-1" />
				<span className="placeholder d-block col-9" />
			</div>
		);
	}
	if (!esito.bio) return null;

	return (
		<div className="coda-sezione rounded-3 p-3">
			<img className="coda-immagine w-100 object-fit-cover rounded-2 mb-3" src={foto || esito.bio.immagine || undefined} alt={`Foto di ${nome}`} />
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

interface Props {
	aperto: boolean;
	onToggle: () => void;
}

export default function PannelloCoda({ aperto, onToggle }: Props) {
	const dispatch = useAppDispatch();
	const corrente = useAppSelector((s) => s.player.branoCorrente);
	const { brani, indice } = useAppSelector((s) => s.queue);
	const scelto = useAppSelector((s) => s.evidenza.brano);
	const [espansa, setEspansa] = useState(false);

	// L'indice reale resta nella coppia, perche' vaiA lavora sulla coda intera
	// e non sulla fetta che si vede.
	const prossimi = brani
		.map((brano, i) => ({ brano, i }))
		.filter(({ i }) => i > indice);
	const visibili = espansa ? prossimi : prossimi.slice(0, PROSSIMI_VISIBILI);
	const settimana = scelto ? { artista: scelto.artist, brano: scelto } : null;

	// Chiuso, resta solo l'icona per riaprirlo, fissa in alto a destra: e' il
	// bordo dove il pannello comparira' e non occupa spazio nel layout.
	if (!aperto) {
		return (
			<button
				type="button"
				className="coda-apri position-fixed btn btn-dark p-0 rounded-circle d-flex align-items-center justify-content-center text-white"
				onClick={onToggle}
				aria-label="Apri la coda"
				aria-pressed={false}
			>
				<LuPanelRightOpen />
			</button>
		);
	}

	return (
		<aside className="pannello-coda d-flex flex-column gap-4 px-3 pt-4 overflow-y-auto">
			<header className="d-flex align-items-center gap-3">
				<button
					type="button"
					className="btn btn-link p-0 text-white"
					onClick={onToggle}
					aria-label="Chiudi la coda"
					aria-pressed={true}
				>
					<LuPanelRightClose />
				</button>
				<h2 className="h5 m-0">In coda</h2>
			</header>

			{corrente && (
				<section className="coda-sezione rounded-3 p-3">
					<h3 className="coda-titolo h6">In ascolto</h3>
					<div className="corrente d-flex flex-column gap-2">
						<img
							className="coda-immagine w-100 object-fit-cover rounded-2"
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

			<section className="coda-sezione rounded-3 p-3">
				<h3 className="coda-titolo h6">Prossimi in coda</h3>
				{prossimi.length === 0 ? (
					<div>
						{corrente || settimana ? (
							<img className="coda-immagine w-100 object-fit-cover rounded-2 mb-3" src={settimana?.artista.picture_medium || corrente?.album.cover_medium} alt="" />
						) : (
							<div className="coda-illustrazione d-flex align-items-center justify-content-center rounded-2 mb-3"><FaMusic role="img" aria-label="Coda vuota" /></div>
						)}
						<p className="coda-secondario small m-0">Nessun altro brano in coda.</p>
					</div>
				) : (
					<>
						<ol className="list-unstyled m-0 d-flex flex-column gap-1">
							{visibili.map(({ brano, i }) => (
								<li key={`${brano.id}-${i}`}>
									<button
										type="button"
										className="coda-traccia d-flex align-items-center gap-2 w-100 border-0 bg-transparent rounded-2 px-2 py-1 text-start"
										onClick={() => dispatch(vaiA(i))}
									>
										<img
											className="rounded object-fit-cover flex-shrink-0"
											src={brano.album.cover_medium}
											alt=""
											width={36}
											height={36}
										/>
										<span className="text-truncate">
											<span className="d-block text-truncate">{brano.title}</span>
											<small className="coda-secondario d-block text-truncate">
												{brano.artist.name}
											</small>
										</span>
									</button>
								</li>
							))}
						</ol>
						{prossimi.length > PROSSIMI_VISIBILI && (
							<button
								type="button"
								className="pillola d-inline-flex rounded-pill border-0 px-3 py-1 mt-2"
								onClick={() => setEspansa(!espansa)}
								aria-expanded={espansa}
							>
								{espansa ? 'Mostra meno' : `Mostra tutti (${prossimi.length})`}
							</button>
						)}
					</>
				)}
			</section>

			{corrente && <InfoArtista artista={corrente.artist} copertina={corrente.album.cover_medium} />}

			{settimana && (
				<section className="coda-sezione rounded-3 p-3">
					<h3 className="coda-titolo h6">Artista della settimana</h3>
					<img className="coda-immagine w-100 object-fit-cover rounded-2 mb-3" src={settimana.artista.picture_medium || settimana.brano.album.cover_medium} alt={`Foto di ${settimana.artista.name}`} />
					<Link to={linkArtista(settimana.artista.name)} className="fw-bold d-block">
						{settimana.artista.name}
					</Link>
					<small className="coda-secondario">{settimana.brano.title}</small>
				</section>
			)}
		</aside>
	);
}
