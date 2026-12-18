import { BrowserRouter, Route, Routes } from 'react-router';
import Layout from './components/Layout';
import Player from './components/Player';
import Album from './pages/Album';
import Artist from './pages/Artist';
import Home from './pages/Home';
import Liked from './pages/Liked';
import NotFound from './pages/NotFound';
import SearchResults from './pages/SearchResults';

function App() {
	return (
		<BrowserRouter>
			{/* Lo spazio in fondo evita che il player, che e' fisso, copra
			    l'ultima riga di ogni pagina. */}
			<div style={{ paddingBottom: 96 }}>
				<Routes>
					<Route element={<Layout />}>
						<Route index element={<Home />} />
						<Route path="search" element={<SearchResults />} />
						<Route path="preferiti" element={<Liked />} />
						<Route path="artista/:nome" element={<Artist />} />
						<Route path="album/:id" element={<Album />} />
						<Route path="*" element={<NotFound />} />
					</Route>
				</Routes>
			</div>
			{/* Fuori dalle rotte: la musica non deve fermarsi cambiando pagina. */}
			<Player />
		</BrowserRouter>
	);
}

export default App;