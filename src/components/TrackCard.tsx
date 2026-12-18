import { Link } from 'react-router';
import { FaHeart, FaPlay, FaRegHeart } from 'react-icons/fa';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { aggiungi, togli } from '../redux/likedSlice';
import { playQueue } from '../redux/playerSlice';
import type { Track } from '../types/deezer';
import { formattaDurata } from './formatta';

interface Props {
	brano: Track;
	// La lista in cui il brano compare e la sua posizione: servono a playQueue
	// per costruire la coda, cosi' "successivo" scorre la riga che si sta guardando.
	brani: Track[];
	indice: number;
}

export default function TrackCard({ brano, brani, indice }: Props) {
	const dispatch = useAppDispatch();
	const piace = useAppSelector((s) => s.liked.some((b) => b.id === brano.id));

	return (
		<article className="track-card flex-shrink-0 rounded-3">
			<div className="track-copertina position-relative">
				<img
					className="d-block w-100 object-fit-cover rounded-2"
					src={brano.album.cover_medium} alt={`Copertina di ${brano.album.title}`}
				/>
				<button
					type="button"
					className="track-play position-absolute d-flex align-items-center justify-content-center border-0 rounded-circle"
					aria-label={`Riproduci ${brano.title}`}
					onClick={() => dispatch(playQueue({ brani, indice }))}
				>
					<FaPlay />
				</button>
			</div>
			<div className="track-testo">
			<h3 className="track-titolo mb-1 fs-6 fw-bold text-truncate">
				<Link to={`/brano/${brano.id}`}>{brano.title}</Link>
			</h3>
			<Link
				className="track-link d-block small text-truncate"
				to={`/artista/${encodeURIComponent(brano.artist.name)}`}
			>
				{brano.artist.name}
			</Link>
			<Link
				className="track-link d-block small text-truncate"
				to={`/album/${brano.album.id}`}
			>
				{brano.album.title}
			</Link>
			<div className="track-piede d-flex align-items-center justify-content-between mt-2 small">
				<span>{formattaDurata(brano.duration)}</span>
				<button
					type="button"
					className={`track-cuore border-0 bg-transparent${piace ? ' attivo' : ''}`}
					aria-label={piace ? 'Togli dai preferiti' : 'Aggiungi ai preferiti'}
					aria-pressed={piace}
					onClick={() => dispatch(piace ? togli(brano.id) : aggiungi(brano))}
				>
					{piace ? <FaHeart /> : <FaRegHeart />}
				</button>
			</div>
			</div>
		</article>
	);
}
