import type { ReactNode } from 'react';

// Un solo punto per target e rel: ogni link esterno si apre in una scheda
// nuova senza passare il referrer.
function Esterno({ href, children }: { href: string; children: ReactNode }) {
	return (
		<a href={href} target="_blank" rel="noreferrer">
			{children}
		</a>
	);
}

export default function Footer() {
	return (
		<footer className="footer-crediti d-flex flex-wrap column-gap-4 row-gap-2 mt-auto pt-3 small">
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
			<span>
				<Esterno href="https://github.com/emanuel95esposito-ops/Progetto-Settimana-11">
					Repository
				</Esterno>
			</span>
		</footer>
	);
}
