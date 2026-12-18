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
		<article className="track-card">
			<div className="track-copertina">
				<img src={brano.album.cover_medium} alt={`Copertina di ${brano.album.title}`} />
				<button
					type="button"
					className="track-play"
					aria-label={`Riproduci ${brano.title}`}
					onClick={() => dispatch(playQueue({ brani, indice }))}
				>
					<FaPlay />
				</button>
			</div>
			<h3 className="track-titolo">{brano.title}</h3>
			<Link
				className="track-link"
				to={`/artista/${encodeURIComponent(brano.artist.name)}`}
			>
				{brano.artist.name}
			</Link>
			<Link className="track-link" to={`/album/${brano.album.id}`}>
				{brano.album.title}
			</Link>
			<div className="track-piede">
				<span>{formattaDurata(brano.duration)}</span>
				<button
					type="button"
					className={piace ? 'track-cuore attivo' : 'track-cuore'}
					aria-label={piace ? 'Togli dai preferiti' : 'Aggiungi ai preferiti'}
					aria-pressed={piace}
					onClick={() => dispatch(piace ? togli(brano.id) : aggiungi(brano))}
				>
					{piace ? <FaHeart /> : <FaRegHeart />}
				</button>
			</div>
		</article>
	);
}
