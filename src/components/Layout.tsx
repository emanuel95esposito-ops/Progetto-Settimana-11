import { Outlet, useLocation } from 'react-router';
import Sidebar from './Sidebar';

export default function Layout() {
	// Il testo di un brano si legge a tutta pagina, come su Spotify: li' la
	// sidebar toglierebbe spazio alla sola cosa che si sta guardando. Si torna
	// indietro con la pillola Home dell'intestazione.
	const { pathname } = useLocation();
	const aTuttaPagina = pathname.startsWith('/brano/');

	return (
		<div className="layout">
			{!aTuttaPagina && <Sidebar />}
			<main className="contenuto">
				<Outlet />
			</main>
		</div>
	);
}
