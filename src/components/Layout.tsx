import { useState } from 'react';
import { Outlet, useLocation } from 'react-router';
import ModaleAccesso from '../auth/ModaleAccesso';
import Footer from './Footer';
import PannelloCoda from './PannelloCoda';
import Player from './Player';
import Sidebar from './Sidebar';

export default function Layout() {
	// Il testo di un brano si legge a tutta pagina, come su Spotify: li' la
	// sidebar, il pannello della coda e il footer toglierebbero attenzione alla
	// sola cosa che si sta guardando. Si torna indietro con la pillola Home
	// dell'intestazione.
	const { pathname } = useLocation();
	const aTuttaPagina = pathname.startsWith('/brano/');
	// Lo stato sta qui e non nel pannello perche' il pannello si smonta sulla
	// pagina del brano: tornando indietro deve riaprirsi come lo si era lasciato.
	// Aperta all'avvio dove c'e' posto per affiancarla al contenuto; sotto i
	// 936px, dove lo coprirebbe, parte chiusa.
	const [codaAperta, setCodaAperta] = useState(
		() => window.matchMedia?.('(min-width: 936px)').matches ?? false
	);

	return (
		<>
			<div className="layout">
				{!aTuttaPagina && <Sidebar />}
				{/* Colonna: il footer scorre col contenuto e, con mt-auto, sta in fondo
				    alla finestra anche quando la pagina e' corta. Il padding in basso di
				    .contenuto lo tiene sopra il player fisso. */}
				<main className="contenuto d-flex flex-column">
					<div className="flex-grow-1">
						<Outlet />
					</div>
					{!aTuttaPagina && <Footer />}
				</main>
				{!aTuttaPagina && (
					<PannelloCoda
						aperto={codaAperta}
						onToggle={() => setCodaAperta(!codaAperta)}
					/>
				)}
			</div>
			{/* Il player sta qui e non in App perche' Layout e' la rotta padre di
			    tutte le pagine: resta montato quando si cambia pagina e la musica non
			    si ferma. Viene dopo il pannello nel DOM, cosi' ne copre il fondo. */}
			<Player />
			{/* Fuori dal controllo della pagina brano: il blocco al clic su un brano
			    senza utente puo' aprirla da qualunque pagina. */}
			<ModaleAccesso />
		</>
	);
}
