import { useState } from 'react';
import type { FormEvent } from 'react';
import { NavLink, useNavigate } from 'react-router';
import { FaHeart, FaHome, FaSearch, FaSpotify } from 'react-icons/fa';

export default function Sidebar() {
	const navigate = useNavigate();
	const [testo, setTesto] = useState('');

	const cerca = (e: FormEvent) => {
		e.preventDefault();
		const q = testo.trim();
		if (!q) return;
		navigate(`/search?q=${encodeURIComponent(q)}`);
	};

	return (
		<aside className="sidebar">
			<NavLink to="/" className="sidebar-logo">
				<FaSpotify /> Spotify
			</NavLink>
			<form className="sidebar-ricerca" onSubmit={cerca} role="search">
				<FaSearch aria-hidden="true" />
				<input
					type="search"
					value={testo}
					onChange={(e) => setTesto(e.target.value)}
					placeholder="Cerca un brano"
					aria-label="Cerca un brano"
				/>
			</form>
			<nav className="sidebar-nav">
				<NavLink to="/" end>
					<FaHome /> Home
				</NavLink>
				<NavLink to="/liked">
					<FaHeart /> Preferiti
				</NavLink>
			</nav>
		</aside>
	);
}
