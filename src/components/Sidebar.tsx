import { LuPanelLeftClose, LuPanelLeftOpen } from 'react-icons/lu';
import { FaSignInAlt, FaUserPlus } from 'react-icons/fa';
import { alternaSidebar } from '../redux/uiSlice';
import RiprendiAscolto from './RiprendiAscolto';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { NavLink, useNavigate } from 'react-router';
import { FaBars, FaTimes, FaHeart, FaHome, FaMicrophoneAlt, FaSearch, FaSpotify } from 'react-icons/fa';
import UtenteCollegato from '../auth/UtenteCollegato';
import { apriAccesso } from '../redux/authSlice';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { artistiRecenti } from '../redux/selettori';

const classeLink =
	"d-flex align-items-center py-2 rounded fw-semibold text-decoration-none";

export default function Sidebar() {
	const [aperto, setAperto] = useState(false);
	const pulsante = useRef<HTMLButtonElement>(null);
	const ricerca = useRef<HTMLInputElement>(null);
	const focalizzaRicerca = useRef(false);
	const compatta = useAppSelector((s) => s.ui.sidebarCompatta);
	useEffect(() => {
		if (!compatta && focalizzaRicerca.current) {
			ricerca.current?.focus();
			focalizzaRicerca.current = false;
		}
	}, [compatta]);
	const navigate = useNavigate();
	const [testo, setTesto] = useState('');
	const recenti = useAppSelector((s) => s.recent);
	const artisti = artistiRecenti(recenti, 5);
	const dispatch = useAppDispatch();
	const utente = useAppSelector((s) => s.auth.utente);

	const cerca = (e: FormEvent) => {
		e.preventDefault();
		const q = testo.trim();
		if (!q) return;
		setAperto(false);
		navigate(`/search?q=${encodeURIComponent(q)}`);
	};

	return (
		<aside
			id="navigazione-principale"
			className={compatta ? 'sidebar sidebar-compatta d-flex' : 'sidebar d-flex'}
			onKeyDown={(e) => {
				if (aperto && e.key === 'Escape') {
					setAperto(false);
					pulsante.current?.focus();
				}
			}}
		>
			<div className="sidebar-testa">
				<div className="sidebar-marchio d-flex align-items-center gap-2">
				<NavLink
					to="/"
					onClick={() => setAperto(false)}
					aria-label="Spotify"
					className="sidebar-logo d-flex align-items-center gap-2 fw-bold text-decoration-none"
				>
					<FaSpotify aria-hidden="true" /> <span className="sidebar-logo-testo">Spotify</span>
				</NavLink>
				<button type="button" className="sidebar-comprimi btn btn-dark rounded-circle p-0 align-items-center justify-content-center"
					onClick={() => dispatch(alternaSidebar())} aria-expanded={!compatta} aria-controls="navigazione-principale"
					aria-label={compatta ? 'Espandi barra laterale' : 'Comprimi barra laterale'} title={compatta ? 'Espandi barra laterale' : 'Comprimi barra laterale'}>
					{compatta ? <LuPanelLeftOpen /> : <LuPanelLeftClose />}
				</button>
				</div>
				<button type="button" className="sidebar-cerca-compatta btn btn-dark rounded-circle p-2" aria-label="Apri ricerca" title="Cerca"
					onClick={() => { focalizzaRicerca.current = true; dispatch(alternaSidebar()); }}><FaSearch /></button>
				<form
					className="sidebar-ricerca align-items-center gap-2 rounded-pill"
					onSubmit={cerca} 				role="search"
				>
					<FaSearch aria-hidden="true" />
					<input
						ref={ricerca}
						type="search"
						className="border-0 bg-transparent"
						value={testo}
						onChange={(e) => setTesto(e.target.value)}
						placeholder="Cerca un brano"
						aria-label="Cerca un brano"
					/>
				</form>
				<button
					ref={pulsante}
					type="button"
					className="sidebar-toggle btn btn-dark rounded-circle d-md-none d-flex align-items-center justify-content-center p-0"
					aria-label={aperto ? 'Chiudi menu' : 'Apri menu'}
					aria-expanded={aperto}
					aria-controls="menu-principale"
					onClick={() => setAperto(!aperto)}
				>
					{aperto ? <FaTimes /> : <FaBars />}
				</button>
			</div>
			<div
				id="menu-principale"
				className={aperto ? 'sidebar-menu aperto' : 'sidebar-menu'}
				onClick={(e) => {
					if (e.target instanceof Element && e.target.closest('a,button')) setAperto(false);
				}}
			>
				<nav className="sidebar-nav d-flex gap-1">
					<NavLink to="/" end className={classeLink} aria-label="Home" title="Home">
						<FaHome aria-hidden="true" /> <span className="sidebar-etichetta">Home</span>
					</NavLink>
					<NavLink to="/preferiti" className={classeLink} aria-label="Preferiti" title="Preferiti">
						<FaHeart aria-hidden="true" /> <span className="sidebar-etichetta">Preferiti</span>
					</NavLink>
					<NavLink to="/karaoke" className={classeLink} aria-label="Karaoke" title="Karaoke">
						<FaMicrophoneAlt aria-hidden="true" /> <span className="sidebar-etichetta">Karaoke</span>
					</NavLink>
				</nav>
				{artisti.length > 0 && (
					<section className="sidebar-artisti flex-column gap-1">
						<h2 className="sidebar-titolo sidebar-etichetta small fw-bold m-0">Artisti recenti</h2>
						<nav className="sidebar-nav d-flex flex-column gap-1">
							{artisti.map((artista) => (
								<NavLink
									key={artista.id}
									to={`/artista/${encodeURIComponent(artista.name)}`}
									className={classeLink}
									aria-label={artista.name} title={artista.name}
								>
									{artista.picture_medium ? (
										<img
											className="sidebar-avatar rounded-circle object-fit-cover flex-shrink-0"
											src={artista.picture_medium}
											alt=""
										/>
									) : (
										<span className="sidebar-avatar flex-shrink-0" />
									)}
									<span className="sidebar-etichetta text-truncate">{artista.name}</span>
								</NavLink>
							))}
						</nav>
					</section>
				)}
				<RiprendiAscolto />
				<div className="sidebar-accesso d-flex gap-2">
					{utente ? (
						<UtenteCollegato />
					) : (
						<>
							<button
								type="button"
								className="btn btn-light btn-sm rounded-pill fw-semibold px-2"
								aria-label="Accedi" title="Accedi"
								onClick={() => dispatch(apriAccesso('accedi'))}
							>
								<FaSignInAlt className="sidebar-accesso-icona" aria-hidden="true" /><span className="sidebar-etichetta">Accedi</span>
							</button>
							<button
								type="button"
								className="btn btn-outline-light btn-sm rounded-pill fw-semibold px-2"
								aria-label="Registrati" title="Registrati"
								onClick={() => dispatch(apriAccesso('registrati'))}
							>
								<FaUserPlus className="sidebar-accesso-icona" aria-hidden="true" /><span className="sidebar-etichetta">Registrati</span>
							</button>
						</>
					)}
				</div>
			</div>
		</aside>
	);
}
