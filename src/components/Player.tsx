import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import {
	FaBackward,
	FaForward,
	FaListUl,
	FaPause,
	FaPlay,
	FaRandom,
	FaRedo,
} from 'react-icons/fa';
import Offcanvas from 'react-bootstrap/Offcanvas';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import {
	aggiornaAnteprima,
	alternaCasuale,
	alternaRipeti,
	impostaProgresso,
	impostaVolume,
	pausa,
	riproduci,
} from '../redux/playerSlice';
import { precedente, successivo } from '../redux/queueSlice';
import { cercaBrano } from '../api';
import { formattaDurata } from './formatta';

const Player = () => {
	const audioRef = useRef<HTMLAudioElement>(null);
	// Il player sta accanto alla sidebar, ma dove la sidebar non c'e' parte
	// dal bordo: il Player vive fuori dalle rotte e la deve leggere da se'.
	const aTuttaPagina = useLocation().pathname.startsWith('/brano/');
	// L'anteprima di Deezer dura 30 secondi, non quanto il brano intero:
	// la durata vera arriva dal file audio, non da track.duration.
	const [durata, setDurata] = useState(30);
	const dispatch = useAppDispatch();
	const { branoCorrente, inRiproduzione, volume, progresso, ripeti, casuale } =
		useAppSelector((stato) => stato.player);
	const coda = useAppSelector((stato) => stato.queue);
	const [codaAperta, setCodaAperta] = useState(false);

	// L'elemento audio e' un oggetto del DOM con una vita sua: non puo' stare
	// nello stato. Questo effetto lo tiene allineato a Redux, che resta
	// l'unica fonte di verita' su cosa sta suonando.
	useEffect(() => {
		const audio = audioRef.current;
		if (!audio) return;
		if (inRiproduzione) {
			// play() restituisce una Promise che il browser rifiuta se l'utente
			// non ha ancora interagito con la pagina. Senza catch finirebbe in
			// console come errore non gestito.
			audio.play().catch(() => dispatch(pausa()));
		} else {
			audio.pause();
		}
	}, [inRiproduzione, branoCorrente, dispatch]);

	useEffect(() => {
		if (audioRef.current) audioRef.current.volume = volume;
	}, [volume]);

	// Scorciatoie: spazio = riproduci/pausa, frecce = precedente/successivo.
	// Il listener sta su document e si rinnova a ogni cambio di stato, cosi'
	// legge sempre il valore attuale di inRiproduzione.
	const haBrano = branoCorrente !== null;
	useEffect(() => {
		if (!haBrano) return;
		const gestisci = (e: KeyboardEvent) => {
			const bersaglio = e.target;
			// Scrivendo nella ricerca (o muovendo uno slider) i tasti sono dell'input.
			if (bersaglio instanceof HTMLInputElement || bersaglio instanceof HTMLTextAreaElement) return;
			if (e.ctrlKey || e.metaKey || e.altKey) return;
			if (e.code === 'Space') {
				// Su un bottone focalizzato lo spazio lo attiva gia' il browser:
				// gestirlo anche qui lo farebbe scattare due volte.
				if (bersaglio instanceof HTMLButtonElement) return;
				e.preventDefault();
				dispatch(inRiproduzione ? pausa() : riproduci());
			} else if (e.code === 'ArrowLeft') {
				dispatch(precedente());
			} else if (e.code === 'ArrowRight') {
				dispatch(successivo());
			}
		};
		document.addEventListener('keydown', gestisci);
		return () => document.removeEventListener('keydown', gestisci);
	}, [haBrano, inRiproduzione, dispatch]);

	// Un'anteprima scaduta fa fallire il caricamento: si richiede il brano
	// all'API, che risponde con un indirizzo nuovo. Una volta sola per brano,
	// altrimenti un errore vero manderebbe in giostra le richieste.
	const idGiaRiprovato = useRef<string | null>(null);
	const recuperaAnteprima = async () => {
		if (!branoCorrente) return;
		const id = String(branoCorrente.id);
		if (idGiaRiprovato.current === id) return;
		idGiaRiprovato.current = id;
		// Il fallimento ha gia' riportato lo stato in pausa: se si stava
		// tentando di suonare, con l'indirizzo nuovo si riprende da dove si
		// era rimasti.
		const dovevaSuonare = inRiproduzione;
		try {
			const fresco = await cercaBrano(id);
			if (fresco.preview) {
				dispatch(aggiornaAnteprima(fresco.preview));
				if (dovevaSuonare) dispatch(riproduci());
			}
		} catch {
			// Il brano resta senza anteprima: il player non ha altro da fare.
		}
	};

	const vaiA = (secondi: number) => {
		if (audioRef.current) audioRef.current.currentTime = secondi;
		dispatch(impostaProgresso(secondi));
	};

	return (
		<footer
			className={`player position-fixed bottom-0 d-flex align-items-center gap-3 px-3 py-2${
				aTuttaPagina ? ' player-intero' : ''
			}`}
		>
			<audio
				ref={audioRef}
				src={branoCorrente?.preview}
				onTimeUpdate={(e) =>
					dispatch(impostaProgresso(e.currentTarget.currentTime))
				}
				onLoadedMetadata={(e) => setDurata(e.currentTarget.duration)}
				onEnded={() => dispatch(successivo())}
				onError={recuperaAnteprima}
			/>

			{branoCorrente ? (
				<Link
					to={`/brano/${branoCorrente.id}`}
					className="player-brano d-flex align-items-center gap-3 flex-shrink-0"
				>
					<img
						src={branoCorrente.album.cover_medium}
						alt=""
						width={56}
						height={56}
					/>
					<div style={{ width: 180 }}>
						<div className="text-truncate">{branoCorrente.title}</div>
						<small style={{ color: 'var(--text-secondary)' }}>
							{branoCorrente.artist.name}
						</small>
					</div>
				</Link>
			) : (
				<div className="player-brano d-flex align-items-center gap-3 flex-shrink-0">
					<div className="player-copertina-vuota" />
					<small style={{ width: 180, color: 'var(--text-secondary)' }}>
						Nessun brano in riproduzione
					</small>
				</div>
			)}

			<div className="d-flex flex-column align-items-center flex-grow-1 gap-1">
				<div className="d-flex align-items-center gap-3">
					<button
						type="button"
						className="btn btn-link p-0 d-none d-lg-flex"
						style={{ color: casuale ? 'var(--accent)' : 'var(--text-secondary)' }}
						onClick={() => dispatch(alternaCasuale())}
						aria-label="Riproduzione casuale"
						disabled={!haBrano}
					>
						<FaRandom />
					</button>
					<button
						type="button"
						className="btn btn-link p-0 text-white d-none d-sm-flex"
						onClick={() => dispatch(precedente())}
						aria-label="Brano precedente"
						disabled={!haBrano}
					>
						<FaBackward />
					</button>
					<button
						type="button"
						className="btn rounded-circle d-flex align-items-center justify-content-center"
						style={{ backgroundColor: '#fff', width: 36, height: 36 }}
						onClick={() =>
							dispatch(inRiproduzione ? pausa() : riproduci())
						}
						aria-label={inRiproduzione ? 'Pausa' : 'Riproduci'}
						disabled={!haBrano}
					>
						{inRiproduzione ? <FaPause /> : <FaPlay />}
					</button>
					<button
						type="button"
						className="btn btn-link p-0 text-white d-none d-sm-flex"
						onClick={() => dispatch(successivo())}
						aria-label="Brano successivo"
						disabled={!haBrano}
					>
						<FaForward />
					</button>
					<button
						type="button"
						className="btn btn-link p-0 d-none d-lg-flex"
						style={{ color: ripeti ? 'var(--accent)' : 'var(--text-secondary)' }}
						onClick={() => dispatch(alternaRipeti())}
						aria-label="Ripeti"
						disabled={!haBrano}
					>
						<FaRedo />
					</button>
				</div>

				<div className="d-none d-md-flex align-items-center gap-2 w-100">
					<small style={{ color: 'var(--text-secondary)' }}>
						{formattaDurata(Math.floor(progresso))}
					</small>
					<input
						type="range"
						className="form-range"
						min={0}
						max={durata}
						step={0.1}
						value={progresso}
						onChange={(e) => vaiA(Number(e.target.value))}
						aria-label="Avanzamento"
					/>
					<small style={{ color: 'var(--text-secondary)' }}>
						{formattaDurata(haBrano ? Math.floor(durata) : 0)}
					</small>
				</div>
			</div>

			<div className="player-lato d-flex align-items-center justify-content-end gap-3">
				<input
					type="range"
					className="form-range flex-shrink-0 d-none d-xl-block"
					style={{ width: 110 }}
					min={0}
					max={1}
					step={0.05}
					value={volume}
					onChange={(e) => dispatch(impostaVolume(Number(e.target.value)))}
					aria-label="Volume"
				/>

				<button
					type="button"
					className="btn btn-link p-0 text-white"
					onClick={() => setCodaAperta(true)}
					aria-label="Mostra la coda"
				>
					<FaListUl />
				</button>
			</div>

			<Offcanvas
				show={codaAperta}
				onHide={() => setCodaAperta(false)}
				placement="end"
				className="coda"
			>
				<Offcanvas.Header closeButton closeVariant="white">
					<Offcanvas.Title>In coda</Offcanvas.Title>
				</Offcanvas.Header>
				<Offcanvas.Body>
					<ol className="list-group list-group-flush list-group-numbered">
						{coda.brani.map((brano, i) => (
							<li
								key={`${brano.id}-${i}`}
								className={`list-group-item${i === coda.indice ? ' corrente fw-bold' : ''}`}
								aria-current={i === coda.indice}
							>
								{brano.title} <small>{brano.artist.name}</small>
							</li>
						))}
					</ol>
				</Offcanvas.Body>
			</Offcanvas>
		</footer>
	);
};

export default Player;