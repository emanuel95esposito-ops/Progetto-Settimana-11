import { useState } from 'react';
import type { FormEvent } from 'react';
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';
import Modal from 'react-bootstrap/Modal';
import { accedi, messaggioAuth, registra } from './auth';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { apriAccesso, chiudiAccesso } from '../redux/authSlice';

// Non ha props: apertura e modalita' stanno nello store, perche' la modale
// si apre anche da sola (clic su un brano senza utente) e non solo dai
// bottoni della sidebar.
export default function ModaleAccesso() {
	const dispatch = useAppDispatch();
	const { accessoAperto, modalita } = useAppSelector((s) => s.auth);
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [ripeti, setRipeti] = useState('');
	const [invio, setInvio] = useState(false);
	const [errore, setErrore] = useState<string | null>(null);

	const eAccesso = modalita === 'accedi';
	const titolo = eAccesso ? 'Accedi' : 'Registrati';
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
	};

	return (
		<Modal
			show={accessoAperto}
			onHide={() => dispatch(chiudiAccesso())}
			onExited={azzera}
			centered
			data-bs-theme="dark"
		>
			<Modal.Header closeButton>
				<Modal.Title>{titolo}</Modal.Title>
			</Modal.Header>
			<Modal.Body>
				<Form onSubmit={invia}>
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
					<Button type="submit" variant="success" className="w-100" disabled={invio || incompleto}>
						{titolo}
					</Button>
					<p className="small text-center mt-3 mb-0">
						{eAccesso ? 'Non hai un account? ' : 'Hai già un account? '}
						<button
							type="button"
							className="btn btn-link p-0 align-baseline small"
							onClick={() => {
								setErrore(null);
								setRipeti('');
								dispatch(apriAccesso(eAccesso ? 'registrati' : 'accedi'));
							}}
						>
							{eAccesso ? 'Registrati' : 'Accedi'}
						</button>
					</p>
				</Form>
			</Modal.Body>
		</Modal>
	);
}
