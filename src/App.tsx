import { BrowserRouter, Route, Routes } from 'react-router';
import Layout from './components/Layout';
import Player from './components/Player';
import Album from './pages/Album';
import Brano from './pages/Brano';
import Artist from './pages/Artist';
import Home from './pages/Home';
import Liked from './pages/Liked';
import NotFound from './pages/NotFound';
import SearchResults from './pages/SearchResults';

function App() {
	return (
		<BrowserRouter>
			<Routes>
				<Route element={<Layout />}>
					<Route index element={<Home />} />
					<Route path="search" element={<SearchResults />} />
					<Route path="preferiti" element={<Liked />} />
					<Route path="artista/:nome" element={<Artist />} />
					<Route path="album/:id" element={<Album />} />
					<Route path="brano/:id" element={<Brano />} />
					<Route path="*" element={<NotFound />} />
				</Route>
			</Routes>
			{/* Fuori dalle rotte: la musica non deve fermarsi cambiando pagina. */}
			<Player />
		</BrowserRouter>
	);
}

export default App;