import { Link } from 'react-router';

export default function NotFound() {
	return (
		<>
			<h1>Pagina non trovata</h1>
			<p>
				L'indirizzo non esiste. <Link to="/">Torna alla home</Link>
			</p>
		</>
	);
}
