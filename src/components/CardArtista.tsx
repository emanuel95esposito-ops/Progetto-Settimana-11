import { Link } from 'react-router';
import { FaHeart, FaRegHeart } from 'react-icons/fa';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { togliArtista, aggiungiArtista } from '../redux/artistiPreferitiSlice';
import type { Artist } from '../types/deezer';

// Foto e azione condivise fra catalogo e Preferiti.
export default function CardArtista({ artista }: { artista: Artist }) {
	const dispatch = useAppDispatch();
	const piace = useAppSelector(s => s.artistiPreferiti.some(a => a.id === artista.id));

	return (
		<article className="track-card flex-shrink-0 rounded-3">
			<div className="track-copertina">
				{artista.picture_medium ? (
					<img loading="lazy"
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
					className={`track-cuore border-0 bg-transparent flex-shrink-0${piace ? ' attivo' : ''}`}
					aria-label={`${piace ? 'Togli' : 'Aggiungi'} ${artista.name} ${piace ? 'dagli' : 'agli'} artisti preferiti`}
					aria-pressed={piace}
					onClick={() => dispatch(piace ? togliArtista(artista.id) : aggiungiArtista(artista))}
				>
					{piace ? <FaHeart /> : <FaRegHeart />}
				</button>
			</div>
			<small className="track-piede">Artista</small>
		</article>
	);
}
