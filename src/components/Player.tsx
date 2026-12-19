import { aggiungi, togli } from '../redux/likedSlice';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import {
	FaBackward,
	FaForward,
	FaHeart,
	FaRegHeart,
	FaPause,
	FaPlay,
	FaRandom,
	FaRedo,
} from 'react-icons/fa';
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

// Quanta parte della barra e' piena, in percentuale. Con durata 0 (brano non
// ancora caricato) il rapporto non esiste: la barra resta vuota.
const riempimento = (valore: number, massimo: number) =>
	massimo > 0 ? Math.min(100, (valore / massimo) * 100) : 0;

const Player = () => {
	const audioRef = useRef<HTMLAudioElement>(null);
	// Il player sta accanto alla sidebar, ma dove la sidebar non c'e' parte
	// dal bordo: il Player vive fuori dalle rotte e la deve leggere da se'.
	const aTuttaPagina = useLocation().pathname.startsWith('/brano/');
	// L'anteprima di Deezer dura 30 secondi, non quanto il brano intero:
	// la durata vera arriva dal file audio, non da track.duration.
	const [durata, setDurata] = useState(30);
	const dispatch = useAppDispatch();
	const sidebarCompatta = useAppSelector((stato) => stato.ui.sidebarCompatta);
	const pannelloAperto = useAppSelector((stato) => stato.ui.pannelloAperto);
	const { branoCorrente, inRiproduzione, volume, progresso, ripeti, casuale } =
		useAppSelector((stato) => stato.player);
	const piace = useAppSelector((stato) => stato.liked.some((b) => b.id === branoCorrente?.id));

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
			className={`player position-fixed bottom-0${
				aTuttaPagina ? ' player-intero' : ''
			}${pannelloAperto && !aTuttaPagina ? ' player-con-pannello' : ''}${sidebarCompatta && !aTuttaPagina ? ' player-sidebar-ridotta' : ''}`}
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

			<div className="player-corpo d-grid align-items-center gap-3 px-3 py-2">
				<div className="player-identita d-flex align-items-center gap-2 overflow-hidden">
				{branoCorrente ? (
					<Link
						to={`/brano/${branoCorrente.id}`}
						className="player-brano d-flex align-items-center gap-2 overflow-hidden"
					>
						<img
							className="player-copertina rounded flex-shrink-0 object-fit-cover"
							src={branoCorrente.album.cover_medium}
							alt=""
							width={56}
							height={56}
						/>
						<div className="player-info overflow-hidden">
							<div className="text-truncate">{branoCorrente.title}</div>
							<small className="d-block text-truncate" style={{ color: 'var(--text-secondary)' }}>
								{branoCorrente.artist.name}
							</small>
						</div>
					</Link>
				) : (
					<div className="player-brano d-flex align-items-center gap-3 overflow-hidden">
						<div className="player-copertina-vuota" />
						<small className="player-info" style={{ color: 'var(--text-secondary)' }}>
							Nessun brano in riproduzione
						</small>
					</div>
				)}

					<button
						type="button"
						className={`player-preferiti track-cuore border-0 bg-transparent flex-shrink-0 p-0${piace ? ' attivo' : ''}`}
						aria-label={piace ? 'Togli il brano dai preferiti' : 'Aggiungi il brano ai preferiti'}
						aria-pressed={piace}
						disabled={!branoCorrente}
						onClick={() => branoCorrente && dispatch(piace ? togli(branoCorrente.id) : aggiungi(branoCorrente))}
					>
						{piace ? <FaHeart /> : <FaRegHeart />}
					</button>
				</div>

				<div className="player-controlli d-flex flex-column align-items-center gap-1">
					<div className="player-comandi d-flex align-items-center gap-1">
						<button
							type="button"
							className="player-extra btn btn-link p-0 align-items-center justify-content-center"
							style={{ color: casuale ? 'var(--accent)' : 'var(--text-secondary)' }}
							onClick={() => dispatch(alternaCasuale())}
							aria-label="Riproduzione casuale"
							disabled={!haBrano}
						>
							<FaRandom />
						</button>
						<button
							type="button"
							className="btn btn-link p-0 text-white d-flex align-items-center justify-content-center"
							onClick={() => dispatch(precedente())}
							aria-label="Brano precedente"
							disabled={!haBrano}
						>
							<FaBackward />
						</button>
						<button
							type="button"
							className="player-play btn rounded-circle d-flex align-items-center justify-content-center"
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
							className="btn btn-link p-0 text-white d-flex align-items-center justify-content-center"
							onClick={() => dispatch(successivo())}
							aria-label="Brano successivo"
							disabled={!haBrano}
						>
							<FaForward />
						</button>
						<button
							type="button"
							className="player-extra btn btn-link p-0 align-items-center justify-content-center"
							style={{ color: ripeti ? 'var(--accent)' : 'var(--text-secondary)' }}
							onClick={() => dispatch(alternaRipeti())}
							aria-label="Ripeti"
							disabled={!haBrano}
						>
							<FaRedo />
						</button>
					</div>

					<div className="player-progresso align-items-center gap-2 w-100">
						<small style={{ color: 'var(--text-secondary)' }}>
							{formattaDurata(Math.floor(progresso))}
						</small>
						<input
							type="range"
							className={`barra flex-grow-1${inRiproduzione ? ' suona' : ''}`}
							style={{ backgroundSize: `${riempimento(progresso, durata)}% 4px, 100% 4px` }}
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

				<div className="player-lato align-items-center justify-content-end">
					<input
						type="range"
						className="barra"
						style={{
							width: 110,
							backgroundSize: `${riempimento(volume, 1)}% 4px, 100% 4px`,
						}}
						min={0}
						max={1}
						step={0.05}
						value={volume}
						onChange={(e) => dispatch(impostaVolume(Number(e.target.value)))}
						aria-label="Volume"
					/>

				</div>
			</div>
		</footer>
	);
};

export default Player;