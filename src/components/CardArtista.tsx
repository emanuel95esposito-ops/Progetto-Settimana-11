import { Link } from 'react-router';
import { FaHeart } from 'react-icons/fa';
import { useAppDispatch } from '../redux/hooks';
import { togliArtista } from '../redux/artistiPreferitiSlice';
import type { Artist } from '../types/deezer';

// Stessa card dei brani (.track-card) con la foto tonda al posto della
// copertina: in Preferiti i due elenchi si leggono come uno solo. Qui
// l'artista e' per forza tra i preferiti, quindi il cuore e' sempre acceso e
// serve solo a toglierlo.
export default function CardArtista({ artista }: { artista: Artist }) {
	const dispatch = useAppDispatch();

	return (
		<article className="track-card flex-shrink-0 rounded-3">
			<div className="track-copertina">
				{artista.picture_medium ? (
					<img
						className="d-block w-100 object-fit-cover rounded-circle"
						src={artista.picture_medium}
						alt={`Foto di ${artista.name}`}
					/>
				) : (
					<span className="placeholder d-block w-100 rounded-circle" />
				)}
			</div>
			<div className="d-flex align-items-center justify-content-between gap-2">
				<h3 className="track-titolo mb-0 fs-6 fw-bold text-truncate">
					<Link to={`/artista/${encodeURIComponent(artista.name)}`}>{artista.name}</Link>
				</h3>
				<button
					type="button"
					className="track-cuore attivo border-0 bg-transparent flex-shrink-0"
					aria-label={`Togli ${artista.name} dagli artisti preferiti`}
					onClick={() => dispatch(togliArtista(artista.id))}
				>
					<FaHeart />
				</button>
			</div>
			<small className="track-piede">Artista</small>
		</article>
	);
}
