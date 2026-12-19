import { FaUser, FaSignOutAlt } from 'react-icons/fa';
import { useAppSelector } from '../redux/hooks';
import { esci } from './auth';

// Del nome si mostra solo la parte prima della @: l'indirizzo intero non
// compare mai in pagina.
const nomeDaEmail = (email: string | null) => email?.split('@')[0] || 'Account';

export default function UtenteCollegato() {
	const utente = useAppSelector((s) => s.auth.utente);
	if (!utente) return null;

	return (
		<div className="utente-collegato d-flex gap-2">
			<div className="utente-nome d-flex align-items-center gap-2 overflow-hidden py-2">
				<FaUser className="flex-shrink-0" aria-hidden="true" />
				<span className="sidebar-etichetta flex-shrink-0 fw-semibold">Utente:</span>
				<span className="sidebar-etichetta text-truncate fw-semibold" title={nomeDaEmail(utente.email)}>{nomeDaEmail(utente.email)}</span>
			</div>
			<button
				type="button"
				aria-label="Esci" title="Esci"
				className="utente-esci btn btn-outline-light rounded-pill fw-semibold flex-shrink-0"
				// Se l'uscita fallisce l'utente resta dentro e puo' riprovare.
				onClick={() => esci().catch(() => undefined)}
			>
				<FaSignOutAlt className="utente-esci-icona" aria-hidden="true" /><span className="sidebar-etichetta">Esci</span>
			</button>
		</div>
	);
}