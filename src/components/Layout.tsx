import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router';
import ModaleAccesso from '../auth/ModaleAccesso';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { confermaArtistaSettimana, settimanaCorrente } from '../redux/evidenzaSlice';
import { artistaDellaSettimana } from '../redux/selettori';
import { alternaPannello } from '../redux/uiSlice';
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
	// Lo stato e' in Redux (non nel pannello, che si smonta sulla pagina del
	// brano) perche' lo leggono anche footer e player.
	const dispatch = useAppDispatch();
	const sidebarCompatta = useAppSelector((s) => s.ui.sidebarCompatta);
	const codaAperta = useAppSelector((s) => s.ui.pannelloAperto);
	const recenti = useAppSelector((s) => s.recent);
	const evidenza = useAppSelector((s) => s.evidenza);
	const settimana = settimanaCorrente();
	useEffect(() => {
		if (evidenza.brano && evidenza.settimana === settimana) return;
		const scelta = artistaDellaSettimana(recenti);
		if (scelta) dispatch(confermaArtistaSettimana({ settimana, brano: scelta.brano }));
	}, [recenti, evidenza, settimana, dispatch]);

	return (
		<>
			<div className={aTuttaPagina ? 'layout layout-brano' : sidebarCompatta ? 'layout sidebar-ridotta' : 'layout'}>
				{!aTuttaPagina && <Sidebar />}
				{/* Colonna: il footer scorre col contenuto e, con mt-auto, sta in fondo
				    alla finestra anche quando la pagina e' corta. Il pb-4 sul contenuto e' l'unico
				    spazio fra l'ultima card e la riga del footer, per ogni pagina. Il padding in basso di
				    .contenuto lo tiene sopra il player fisso. */}
				<main className="contenuto d-flex flex-column">
					<div className={aTuttaPagina ? 'contenuto-pagina d-flex flex-column flex-grow-1' : 'flex-grow-1 pb-4'}>
						<Outlet />
					</div>
					{!aTuttaPagina && <Footer />}
				</main>
				{!aTuttaPagina && (
					<PannelloCoda
						aperto={codaAperta}
						onToggle={() => dispatch(alternaPannello())}
					/>
				)}
			</div>
			{/* Il player sta qui e non in App perche' Layout e' la rotta padre di
			    tutte le pagine: resta montato quando si cambia pagina e la musica non
			    si ferma. */}
			<Player />
			{/* Fuori dal controllo della pagina brano: il blocco al clic su un brano
			    senza utente puo' aprirla da qualunque pagina. */}
			<ModaleAccesso />
		</>
	);
}
