import Catalogo from './pages/Catalogo';
import { BrowserRouter, Route, Routes } from 'react-router';
import Layout from './components/Layout';
import Album from './pages/Album';
import Brano from './pages/Brano';
import Artist from './pages/Artist';
import Home from './pages/Home';
import Karaoke from './pages/Karaoke';
import Liked from './pages/Liked';
import NotFound from './pages/NotFound';
import SearchResults from './pages/SearchResults';

function App() {
	return (
		// Su GitHub Pages il sito sta sotto /Progetto-Settimana-11/: BASE_URL lo
		// riceve dalla build (--base), in sviluppo vale "/".
		<BrowserRouter basename={import.meta.env.BASE_URL}>
			<Routes>
				<Route element={<Layout />}>
					<Route index element={<Home />} />
					<Route path="artisti" element={<Catalogo tipo="artisti" />} />
					<Route path="album" element={<Catalogo tipo="album" />} />
					<Route path="search" element={<SearchResults />} />
					<Route path="preferiti" element={<Liked />} />
					<Route path="karaoke" element={<Karaoke />} />
					<Route path="artista/:nome" element={<Artist />} />
					<Route path="album/:id" element={<Album />} />
					<Route path="brano/:id" element={<Brano />} />
					<Route path="*" element={<NotFound />} />
				</Route>
			</Routes>
		</BrowserRouter>
	);
}

export default App;