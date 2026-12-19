import { aggiungi, togli } from '../redux/likedSlice';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { FaCheckCircle, FaCompactDisc, FaHome, FaMicrophoneAlt, FaHeart, FaRegHeart } from 'react-icons/fa';
import { Link, useNavigate, useParams } from 'react-router';
import { cercaBrano, cercaTesto, leggiVersi } from '../api';
import type { Verso } from '../api';
import type { Track } from '../types/deezer';
import { INIZIO_ANTEPRIMA, anteprimaAllineabile, certificato } from '../dati/offsetAnteprime';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { playQueue } from '../redux/playerSlice';
import type { RootState } from '../redux/store';

export default function Brano() {
	const { id = '' } = useParams();
	const [brano, setBrano] = useState<Track | null>(null);
	const piace = useAppSelector((stato) => stato.liked.some((b) => b.id === brano?.id));
	const [versi, setVersi] = useState<Verso[]>([]);
	const [testoSemplice, setTestoSemplice] = useState<string | null>(null);
	const [caricamento, setCaricamento] = useState(true);
	const [errore, setErrore] = useState<string | null>(null);

	const branoInAscolto = useAppSelector((stato) => stato.player.branoCorrente);
	const progresso = useAppSelector((stato) => stato.player.progresso);
	const navigate = useNavigate();
	const dispatch = useAppDispatch();

	// Quando il player cambia brano, la pagina lo segue: ma solo se stava
	// mostrando proprio il brano che suonava. Altrimenti aprire il testo di una
	// canzone mentre ne suona un'altra butterebbe via dalla pagina appena
	// aperta. Il confronto e' con l'id di prima, tenuto in un ref perche'
	// serve ricordarlo fra un render e l'altro senza provocarne di nuovi.
	const idInAscoltoPrima = useRef<string | null>(null);

	useEffect(() => {
		const idOra = branoInAscolto ? String(branoInAscolto.id) : null;
		if (idInAscoltoPrima.current === id && idOra !== null && idOra !== id) {
			// replace: il brano appena finito non resta nella cronologia, cosi'
			// il tasto indietro non ci riporta su una pagina superata.
			navigate(`/brano/${idOra}`, { replace: true });
		}
		idInAscoltoPrima.current = idOra;
	}, [branoInAscolto, id, navigate]);

	useEffect(() => {
		// Un solo controllore per le due chiamate in fila: cambiando brano prima
		// che finiscano, si annullano insieme.
		const controllore = new AbortController();

		const carica = async () => {
			try {
				const trovato = await cercaBrano(id, controllore.signal);
				setBrano(trovato);

				// Il player segue la pagina appena aperta, senza partire. Lo stato si
				// legge al momento e non con un selettore: con il selettore fra le
				// dipendenze, un cambio di brano dal player rimetterebbe qui quello
				// della pagina prima che la pagina faccia in tempo a seguirlo.
				// Se e' gia' lui non si tocca, per non interrompere l'ascolto.
				dispatch((inoltra, leggiStato: () => RootState) => {
					if (leggiStato().player.branoCorrente?.id !== trovato.id) {
						inoltra(playQueue({ brani: [trovato], indice: 0, avvia: false }));
					}
				});

				const testo = await cercaTesto(
					trovato.title,
					trovato.artist.name,
					controllore.signal,
					trovato.duration
				);
				if (testo?.sincronizzato) {
					setVersi(leggiVersi(testo.sincronizzato));
				} else {
					setTestoSemplice(testo?.semplice ?? null);
				}
			} catch (errorePreso) {
				if (!controllore.signal.aborted) {
					setErrore((errorePreso as Error).message);
				}
			} finally {
				if (!controllore.signal.aborted) setCaricamento(false);
			}
		};

		carica();
		return () => controllore.abort();
	}, [id, dispatch]);

	// L'anteprima di Deezer e' un estratto di trenta secondi che parte quasi
	// sempre a INIZIO_ANTEPRIMA: il testo la segue da li', tranne nei brani
	// troppo corti perche' quel punto sia possibile.
	const offset =
		brano && anteprimaAllineabile(brano.duration) ? INIZIO_ANTEPRIMA : undefined;
	const sincronizzato =
		offset !== undefined &&
		branoInAscolto !== null &&
		String(branoInAscolto.id) === id;

	// Il verso corrente e' l'ultimo il cui tempo e' gia' passato, dove il tempo
	// nel brano e' il punto da cui parte l'anteprima piu' quanto ne e' stato
	// riprodotto.
	const indiceCorrente = useMemo(() => {
		if (!sincronizzato || offset === undefined) return -1;
		const tempoNelBrano = offset + progresso;
		let trovato = -1;
		for (const [posizione, verso] of versi.entries()) {
			if (verso.tempo > tempoNelBrano) break;
			trovato = posizione;
		}
		return trovato;
	}, [sincronizzato, offset, progresso, versi]);

	const versoRef = useRef<HTMLParagraphElement>(null);
	const boxRef = useRef<HTMLDivElement>(null);
	const [sceltaAMano, setSceltaAMano] = useState(0);

	// Senza audio da seguire, e' lo scorrimento a dire quale verso e' quello
	// giusto: si accende il piu' vicino al centro del riquadro. Le righe hanno
	// altezze diverse, percio' la posizione si misura sul DOM invece di
	// ricavarla dal conto dei pixel scorsi.
	const aggiornaDalloScorrimento = () => {
		const box = boxRef.current;
		if (!box) return;
		const centro = box.getBoundingClientRect().top + box.clientHeight / 2;
		let piuVicino = 0;
		let minima = Infinity;
		box.querySelectorAll('.verso').forEach((riga, posizione) => {
			const misura = riga.getBoundingClientRect();
			const distanza = Math.abs(misura.top + misura.height / 2 - centro);
			if (distanza < minima) {
				minima = distanza;
				piuVicino = posizione;
			}
		});
		setSceltaAMano(piuVicino);
	};

	// Quando l'audio puo' essere seguito comanda lui, altrimenti lo scorrimento.
	const indiceAcceso = sincronizzato ? indiceCorrente : sceltaAMano;

	// Si sposta il riquadro, non la riga: scrollIntoView fa scorrere ogni
	// antenato che possa scorrere, e la pagina del brano, da quando ha lo
	// sfondo dietro al contenuto, rientra fra questi. Il risultato era
	// l'intestazione che se ne saliva a ogni clic su un verso.
	const centraVerso = (riga: HTMLElement) => {
		const box = boxRef.current;
		if (!box) return;
		const misuraRiga = riga.getBoundingClientRect();
		const misuraBox = box.getBoundingClientRect();
		box.scrollTo({
			top:
				box.scrollTop +
				(misuraRiga.top - misuraBox.top) -
				(misuraBox.height - misuraRiga.height) / 2,
			behavior: 'smooth',
		});
	};

	useEffect(() => {
		if (!sincronizzato || indiceCorrente < 0) return;
		if (versoRef.current) centraVerso(versoRef.current);
		// centraVerso legge solo dei ref: non serve fra le dipendenze.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [sincronizzato, indiceCorrente]);

	if (caricamento) return <p className="p-4">Carico il brano…</p>;
	if (errore || !brano) {
		return <p className="p-4">{errore ?? 'Brano non trovato.'}</p>;
	}

	return (
		<article
			className="p-3 p-md-4 pagina-brano d-flex flex-column"
			style={
				{
					'--copertina': `url("${brano.album.cover_medium}")`,
				} as CSSProperties
			}
		>
			<header className="brano-intestazione text-center mb-3">
				<h1 className="brano-titolo h3">{brano.title}</h1>
				<img
					className="brano-copertina rounded-3"
					src={brano.album.cover_medium}
					alt={`Copertina di ${brano.album.title}`}
				/>
				<nav className="d-flex flex-wrap justify-content-center gap-2">
					<Link to="/" className="pillola d-inline-flex align-items-center gap-2 rounded-pill px-3 py-1 text-decoration-none">
						<FaHome aria-hidden="true" /> Home
					</Link>
					<Link
						to={`/artista/${encodeURIComponent(brano.artist.name)}`}
						className="pillola d-inline-flex align-items-center gap-2 rounded-pill px-3 py-1 text-decoration-none"
					>
						<FaMicrophoneAlt aria-hidden="true" /> {brano.artist.name}
					</Link>
					<Link
						to={`/album/${brano.album.id}`}
						className="pillola d-inline-flex align-items-center gap-2 rounded-pill px-3 py-1 text-decoration-none"
					>
						<FaCompactDisc aria-hidden="true" /> {brano.album.title}
					</Link>
					<button
						type="button"
						className={`pillola track-cuore d-inline-flex align-items-center gap-2 rounded-pill border-0 px-3 py-1${piace ? ' attivo' : ''}`}
						aria-label={piace ? 'Togli dai preferiti' : 'Aggiungi ai preferiti'}
						aria-pressed={piace}
						onClick={() => dispatch(piace ? togli(brano.id) : aggiungi(brano))}
					>
						{piace ? <FaHeart aria-hidden="true" /> : <FaRegHeart aria-hidden="true" />}
						{piace ? 'Salvato' : 'Preferiti'}
					</button>
				</nav>
			</header>

			{versi.length > 0 ? (
				<>
					{offset !== undefined && certificato(brano.id) && (
						<p className="text-center mb-2">
							<span className="badge-fedelta d-inline-flex align-items-center gap-2 rounded-pill px-3 py-1 fw-bold small">
								<FaCheckCircle aria-hidden="true" /> Testo e audio sincronizzati: verificato
							</span>
						</p>
					)}
					{!sincronizzato && (
						<p className="avviso-sincronia">
							{offset === undefined
								? 'Scorri il testo: la riga al centro si accende.'
								: 'Avvia il brano per far seguire il testo all’anteprima.'}
						</p>
					)}

					<div
						className="testo"
						ref={boxRef}
						onScroll={aggiornaDalloScorrimento}
					>
						{versi.map((verso, posizione) => (
							<p
								key={verso.tempo}
								ref={posizione === indiceAcceso ? versoRef : null}
								className={`verso${
									posizione === indiceAcceso ? ' corrente' : ''
								}`}
								onClick={(evento) => centraVerso(evento.currentTarget)}
							>
								{verso.testo || '♪'}
							</p>
						))}
					</div>
				</>
			) : testoSemplice ? (
				<div className="testo" style={{ whiteSpace: 'pre-line' }}>
					{testoSemplice}
				</div>
			) : (
				<p style={{ color: 'var(--text-secondary)' }}>
					Per questo brano non è disponibile il testo.
				</p>
			)}
		</article>
	);
}
