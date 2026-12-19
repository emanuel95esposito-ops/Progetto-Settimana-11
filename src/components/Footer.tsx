import type { ReactNode } from 'react';
import {
	FaFacebookF,
	FaGithub,
	FaInstagram,
	FaTiktok,
	FaXTwitter,
	FaYoutube,
} from 'react-icons/fa6';

// Un solo punto per target e rel: ogni link esterno si apre in una scheda
// nuova senza passare il referrer.
function Esterno({ href, children }: { href: string; children: ReactNode }) {
	return (
		<a href={href} target="_blank" rel="noreferrer">
			{children}
		</a>
	);
}

// Profili ufficiali di Spotify e repository del progetto: nessun profilo
// personale.
const SOCIAL = [
	{
		nome: 'Repository GitHub del progetto',
		href: 'https://github.com/emanuel95esposito-ops/Progetto-Settimana-11',
		icona: <FaGithub />,
	},
	{ nome: 'Spotify su Instagram', href: 'https://www.instagram.com/spotify', icona: <FaInstagram /> },
	{ nome: 'Spotify su X', href: 'https://x.com/Spotify', icona: <FaXTwitter /> },
	{ nome: 'Spotify su Facebook', href: 'https://www.facebook.com/Spotify', icona: <FaFacebookF /> },
	{ nome: 'Spotify su YouTube', href: 'https://www.youtube.com/spotify', icona: <FaYoutube /> },
	{ nome: 'Spotify su TikTok', href: 'https://www.tiktok.com/@spotify', icona: <FaTiktok /> },
];

export default function Footer() {
	return (
		<footer className="footer-crediti mt-auto pt-3 small">
			<div className="footer-corpo d-grid">
				<div className="footer-social d-flex flex-wrap gap-2" aria-label="Social e repository">
					{SOCIAL.map(({ nome, href, icona }) => (
						<a
							key={href}
							className="social-sfera d-flex align-items-center justify-content-center rounded-circle"
							href={href}
							target="_blank"
							rel="noreferrer"
							aria-label={nome}
						>
							{icona}
						</a>
					))}
				</div>
				<div className="footer-dati d-flex flex-wrap column-gap-4 row-gap-1">
					<span>
						Dati musicali: <Esterno href="https://www.deezer.com">Deezer</Esterno>
					</span>
					<span>
						Biografie: <Esterno href="https://it.wikipedia.org">Wikipedia</Esterno>,{' '}
						<Esterno href="https://creativecommons.org/licenses/by-sa/4.0/deed.it">
							CC BY-SA
						</Esterno>
					</span>
					<span>
						Testi: <Esterno href="https://lrclib.net">LRCLIB</Esterno>
					</span>
				</div>
				<span className="footer-copy">© Emanuel Esposito - Spotify-Redux</span>
			</div>
		</footer>
	);
}
