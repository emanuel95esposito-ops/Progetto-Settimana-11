import { NavLink } from 'react-router';
import { FaMusic, FaMicrophoneAlt, FaCompactDisc } from 'react-icons/fa';

export default function IntestazioneCatalogo({ titolo }: { titolo: string }) {
	return (
		<header className="home-intestazione d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
			<h1 className="h2 fw-bold m-0">{titolo}</h1>
			<nav className="catalogo-nav d-flex flex-wrap gap-2" aria-label="Esplora musica">
				<NavLink to="/" end className="pillola d-inline-flex align-items-center gap-2 rounded-pill px-3 py-2 text-decoration-none"><FaMusic aria-hidden="true" />Brani</NavLink>
				<NavLink to="/artisti" end className="pillola d-inline-flex align-items-center gap-2 rounded-pill px-3 py-2 text-decoration-none"><FaMicrophoneAlt aria-hidden="true" />Artisti</NavLink>
				<NavLink to="/album" end className="pillola d-inline-flex align-items-center gap-2 rounded-pill px-3 py-2 text-decoration-none"><FaCompactDisc aria-hidden="true" />Album</NavLink>
			</nav>
		</header>
	);
}
