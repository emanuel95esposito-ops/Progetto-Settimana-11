import { useState } from 'react';
import { Outlet, useLocation } from 'react-router';
import Footer from './Footer';
import PannelloCoda from './PannelloCoda';
import Player from './Player';
import Sidebar from './Sidebar';

export default function Layout() {
	// Il testo di un brano si legge a tutta pagina, come su Spotify: li' la
	// sidebar toglierebbe spazio alla sola cosa che si sta guardando. Si torna
	// indietro con la pillola Home dell'intestazione.
	const { pathname } = useLocation();
	const aTuttaPagina = pathname.startsWith('/brano/');
	// Lo stato sta qui perche' lo usano in due: il bottone nel player e il
	// pannello, che da 936px affianca il contenuto e ne cambia la larghezza.
	const [codaAperta, setCodaAperta] = useState(false);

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
					<Footer />
				</main>
				{codaAperta && <PannelloCoda onChiudi={() => setCodaAperta(false)} />}
			</div>
			{/* Il player sta qui e non in App perche' Layout e' la rotta padre di
			    tutte le pagine: resta montato quando si cambia pagina e la musica non
			    si ferma. Viene dopo il pannello nel DOM, cosi' lo copre e il bottone
			    della coda resta raggiungibile anche con il pannello aperto. */}
			<Player
				codaAperta={codaAperta}
				onToggleCoda={() => setCodaAperta(!codaAperta)}
			/>
		</>
	);
}
