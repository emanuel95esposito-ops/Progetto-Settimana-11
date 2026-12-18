import { useState } from 'react';
import type { FormEvent } from 'react';
import { NavLink, useNavigate } from 'react-router';
import { FaHeart, FaHome, FaSearch, FaSpotify } from 'react-icons/fa';
import { esci } from '../auth/auth';
import { apriAccesso } from '../redux/authSlice';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { selezionaNumeroPreferiti } from '../redux/likedSlice';
import { artistiRecenti } from '../redux/selettori';

const classeLink =
	"d-flex align-items-center py-2 rounded fw-semibold text-decoration-none";

export default function Sidebar() {
	const navigate = useNavigate();
	const [testo, setTesto] = useState('');
	const quantiPreferiti = useAppSelector(selezionaNumeroPreferiti);
	const recenti = useAppSelector((s) => s.recent);
	const artisti = artistiRecenti(recenti, 5);
	const dispatch = useAppDispatch();
	const utente = useAppSelector((s) => s.auth.utente);

	const cerca = (e: FormEvent) => {
		e.preventDefault();
		const q = testo.trim();
		if (!q) return;
		navigate(`/search?q=${encodeURIComponent(q)}`);
	};

	return (
		<aside className="sidebar d-flex">
			<NavLink
				to="/"
				className="sidebar-logo d-flex align-items-center gap-2 fw-bold text-decoration-none"
			>
				<FaSpotify /> Spotify
			</NavLink>
			<form
				className="sidebar-ricerca d-flex align-items-center gap-2 rounded-pill"
				onSubmit={cerca} 				role="search"
			>
				<FaSearch aria-hidden="true" />
				<input
					type="search"
					className="border-0 bg-transparent"
					value={testo}
					onChange={(e) => setTesto(e.target.value)}
					placeholder="Cerca un brano"
					aria-label="Cerca un brano"
				/>
			</form>
			<nav className="sidebar-nav d-flex gap-1">
				<NavLink to="/" end className={classeLink}>
					<FaHome /> Home
				</NavLink>
				<NavLink to="/preferiti" className={classeLink}>
					<FaHeart /> Preferiti
					{quantiPreferiti > 0 && (
						<span className="sidebar-conteggio ms-auto rounded-pill px-2">
							{quantiPreferiti}
						</span>
					)}
				</NavLink>
			</nav>
			{artisti.length > 0 && (
				<section className="sidebar-artisti flex-column gap-1">
					<h2 className="sidebar-titolo small fw-bold m-0">Artisti recenti</h2>
					<nav className="sidebar-nav d-flex flex-column gap-1">
						{artisti.map((artista) => (
							<NavLink
								key={artista.id}
								to={`/artista/${encodeURIComponent(artista.name)}`}
								className={classeLink}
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
								<span className="text-truncate">{artista.name}</span>
							</NavLink>
						))}
					</nav>
				</section>
			)}
			<div className="sidebar-accesso d-flex gap-2 mt-auto">
				{utente ? (
					<button
						type="button"
						className="btn btn-outline-light btn-sm rounded-pill fw-semibold"
						// Se l'uscita fallisce l'utente resta dentro e puo' riprovare:
						// non c'e' niente da mostrare in piu'.
						onClick={() => esci().catch(() => undefined)}
					>
						Esci
					</button>
				) : (
					<>
						<button
							type="button"
							className="btn btn-light btn-sm rounded-pill fw-semibold"
							onClick={() => dispatch(apriAccesso('accedi'))}
						>
							Accedi
						</button>
						<button
							type="button"
							className="btn btn-outline-light btn-sm rounded-pill fw-semibold"
							onClick={() => dispatch(apriAccesso('registrati'))}
						>
							Registrati
						</button>
					</>
				)}
			</div>
		</aside>
	);
}
