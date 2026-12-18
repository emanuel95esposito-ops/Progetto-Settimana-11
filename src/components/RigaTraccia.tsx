import { FaHeart, FaPlay, FaRegHeart } from 'react-icons/fa';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { aggiungi, togli } from '../redux/likedSlice';
import { playQueue } from '../redux/playerSlice';
import type { Track } from '../types/deezer';
import { formattaDurata } from './formatta';

// Una riga della scaletta: numero, titolo, cuore e durata. In un album le
// tracce si leggono in fila, non in una griglia di card che ripeterebbe la
// stessa copertina per ogni brano.
export default function RigaTraccia({
	brano,
	brani,
	indice,
}: {
	brano: Track;
	brani: Track[];
	indice: number;
}) {
	const dispatch = useAppDispatch();
	const piace = useAppSelector((s) => s.liked.some((b) => b.id === brano.id));

	return (
		<li className="traccia d-flex align-items-center gap-2 gap-sm-3 px-2 px-sm-3 py-2 rounded">
			<span className="traccia-numero text-end flex-shrink-0">{indice + 1}</span>
			<button
				type="button"
				className="traccia-avvia btn btn-link p-0 text-white flex-shrink-0"
				onClick={() => dispatch(playQueue({ brani, indice }))}
				aria-label={`Riproduci ${brano.title}`}
			>
				<FaPlay />
			</button>
			<img
				className="d-none d-sm-block rounded object-fit-cover flex-shrink-0"
				src={brano.album.cover_medium}
				alt=""
				width={40}
				height={40}
			/>
			<span className="traccia-titolo flex-grow-1 text-truncate">{brano.title}</span>
			<button
				type="button"
				className={`track-cuore border-0 bg-transparent flex-shrink-0${piace ? ' attivo' : ''}`}
				onClick={() => dispatch(piace ? togli(brano.id) : aggiungi(brano))}
				aria-label={piace ? 'Togli dai preferiti' : 'Aggiungi ai preferiti'}
				aria-pressed={piace}
			>
				{piace ? <FaHeart /> : <FaRegHeart />}
			</button>
			<span className="traccia-durata text-end flex-shrink-0">
				{formattaDurata(brano.duration)}
			</span>
		</li>
	);
}
