import { FaArrowLeft } from 'react-icons/fa';
import { useState } from 'react';
import type { CSSProperties, FormEvent } from 'react';
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';
import Modal from 'react-bootstrap/Modal';
import { accedi, messaggioAuth, registra } from './auth';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { apriAccesso, chiudiAccesso } from '../redux/authSlice';
import type { Track } from '../types/deezer';

// Non ha props: apertura e modalita' stanno nello store, perche' la modale
// si apre anche da sola (clic su un brano senza utente) e non solo dai
// bottoni della sidebar.
export default function ModaleAccesso() {
	const dispatch = useAppDispatch();
	const { accessoAperto, modalita, branoAccesso } = useAppSelector((s) => s.auth);
	const corrente = useAppSelector((s) => s.player.branoCorrente);
	// I bottoni della navigazione mantengono il contesto del player senza
	// trasformare l'accesso diretto nell'invito ad ascoltare.
	const contesto = branoAccesso ?? corrente;
	// Alla chiusura lo slice azzera branoAccesso subito: senza ricordare
	// l'ultimo, copertina e sfondo sparirebbero durante la dissolvenza.
	const [ultimo, setUltimo] = useState<Track | null>(null);
	if (accessoAperto && contesto !== ultimo) setUltimo(contesto);
	const brano = accessoAperto ? contesto : ultimo;
	const immagine = brano?.album.cover_medium || brano?.artist.picture_medium;
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [ripeti, setRipeti] = useState('');
	// Passo 1 = solo la scelta fra Iscriviti e Accedi; passo 2 = il modulo.
	const [scelto, setScelto] = useState(false);
	const [invio, setInvio] = useState(false);
	const [errore, setErrore] = useState<string | null>(null);

	const eAccesso = modalita === 'accedi';
	const titolo = eAccesso ? 'Accedi' : 'Registrati';
	// Aperta dai bottoni della sidebar (nessun brano) la scelta e' gia' fatta.
	const passoUno = branoAccesso !== null && !scelto;
	// Il controllo vale solo in registrazione: all'accesso la password si
	// scrive una volta sola. Il minimo di 6 caratteri e' quello di Firebase.
	const nonCoincidono = !eAccesso && ripeti !== '' && password !== ripeti;
	const incompleto = !eAccesso && password !== ripeti;

	const invia = async (e: FormEvent) => {
		e.preventDefault();
		if (incompleto) return;
		setInvio(true);
		setErrore(null);
		try {
			await (eAccesso ? accedi : registra)(email, password);
			// Nessuna chiusura qui: quando l'utente arriva nello store e' lo
			// slice a chiudere la modale.
		} catch (err) {
			setErrore(messaggioAuth(err));
		} finally {
			setInvio(false);
		}
	};

	// Dopo la chiusura si azzera tutto: la password non deve restare in memoria
	// nel form e un errore vecchio non deve ricomparire alla riapertura.
	const azzera = () => {
		setPassword('');
		setRipeti('');
		setErrore(null);
		setScelto(false);
		setUltimo(null);
	};

	const cambia = (nuova: 'accedi' | 'registrati') => {
		setErrore(null);
		setRipeti('');
		setScelto(true);
		dispatch(apriAccesso(nuova));
	};

	return (
		<Modal
			show={accessoAperto}
			onHide={() => dispatch(chiudiAccesso())}
			onExited={azzera}
			centered
			data-bs-theme="dark"
			// La variabile ereditata arriva a .modal-content, che applica lo
			// stesso sfondo sfocato della pagina del testo.
			style={
				immagine
					? ({ '--copertina': `url("${immagine}")` } as CSSProperties)
					: undefined
			}
			contentClassName={immagine ? 'modale-app modale-sfondo' : 'modale-app'}
		>
			<Modal.Header closeButton className="gap-3">
				{branoAccesso && scelto && (
					<button
						type="button"
						className="pillola border-0 rounded-circle p-2 d-inline-flex"
						aria-label="Torna alla scelta"
						disabled={invio}
						onClick={() => {
							setErrore(null);
							setRipeti('');
							setPassword('');
							setScelto(false);
						}}
					>
						<FaArrowLeft />
					</button>
				)}
				<Modal.Title>{passoUno ? 'Accedi o iscriviti' : titolo}</Modal.Title>
			</Modal.Header>
			<Modal.Body className="d-flex flex-column flex-sm-row gap-3">
				{brano && immagine && (
					<figure className="modale-brano d-flex flex-sm-column align-items-center gap-3 flex-shrink-0 mb-0">
						<img
							className="modale-copertina rounded-3 object-fit-cover flex-shrink-0"
							src={immagine}
							alt={brano.album.cover_medium ? `Copertina di ${brano.album.title}` : `Foto di ${brano.artist.name}`}
						/>
						<figcaption className="small text-sm-center">
							<strong className="d-block">{brano.title}</strong>
							<span>{brano.artist.name}</span>
						</figcaption>
					</figure>
				)}
				{passoUno ? (
					<div className="flex-grow-1 w-100">
						<p className="fw-bold mb-3">
							Per ascoltare «{branoAccesso?.title}» serve un account.
						</p>
						<div className="d-grid gap-2">
							<Button type="button" variant="success" className="rounded-pill fw-semibold" onClick={() => cambia('registrati')}>
								Iscriviti
							</Button>
							<Button type="button" variant="outline-light" className="rounded-pill fw-semibold" onClick={() => cambia('accedi')}>
								Accedi
							</Button>
						</div>
					</div>
				) : (
				<Form onSubmit={invia} className="flex-grow-1 w-100">
					{errore && (
						<Alert variant="danger" role="alert">
							{errore}
						</Alert>
					)}
					<Form.Group className="mb-3" controlId="accesso-email">
						<Form.Label>Email</Form.Label>
						<Form.Control
							type="email"
							autoComplete="email"
							value={email}
							onChange={(e) => setEmail(e.target.value)}
							required
						/>
					</Form.Group>
					<Form.Group className="mb-3" controlId="accesso-password">
						<Form.Label>Password</Form.Label>
						<Form.Control
							type="password"
							autoComplete={eAccesso ? 'current-password' : 'new-password'}
							value={password}
							onChange={(e) => setPassword(e.target.value)}
							minLength={eAccesso ? undefined : 6}
							required
						/>
						{!eAccesso && <Form.Text muted>Almeno 6 caratteri</Form.Text>}
					</Form.Group>
					{!eAccesso && (
						<Form.Group className="mb-3" controlId="accesso-ripeti">
							<Form.Label>Ripeti password</Form.Label>
							<Form.Control
								type="password"
								autoComplete="new-password"
								value={ripeti}
								onChange={(e) => setRipeti(e.target.value)}
								isInvalid={nonCoincidono}
								required
							/>
							<Form.Control.Feedback type="invalid">
								Le due password non coincidono.
							</Form.Control.Feedback>
						</Form.Group>
					)}
					<Button type="submit" variant="success" className="w-100 rounded-pill fw-semibold" disabled={invio || incompleto}>
						{titolo}
					</Button>
					{!branoAccesso && (
						<p className="small text-center mt-3 mb-0">
							{eAccesso ? 'Non hai un account? ' : 'Hai già un account? '}
							<button
								type="button"
								className="btn btn-link p-0 align-baseline small"
								onClick={() => cambia(eAccesso ? 'registrati' : 'accedi')}
							>
								{eAccesso ? 'Registrati' : 'Accedi'}
							</button>
						</p>
					)}
				</Form>
				)}
			</Modal.Body>
		</Modal>
	);
}
