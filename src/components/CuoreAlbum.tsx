import { FaHeart, FaRegHeart } from 'react-icons/fa';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { aggiungiAlbum, togliAlbum } from '../redux/albumPreferitiSlice';
import type { AlbumPreferito } from '../types/deezer';

export default function CuoreAlbum({ album }: { album: AlbumPreferito }) {
	const dispatch = useAppDispatch();
	const piace = useAppSelector((s) => s.albumPreferiti.some((a) => a.id === album.id));
	const alterna = () => {
		if (piace) {
			dispatch(togliAlbum(album.id));
			return;
		}
		// Il dettaglio porta anche tutte le tracce: nei preferiti bastano i
		// metadati della card, per non riempire localStorage di copie dei brani.
		const { id, title, cover_medium, tracklist, artist, release_date, record_type, nb_tracks, duration } = album;
		dispatch(aggiungiAlbum({ id, title, cover_medium, tracklist, artist, release_date, record_type, nb_tracks, duration }));
	};

	return (
		<button
			type="button"
			className={`track-cuore border-0 bg-transparent${piace ? ' attivo' : ''}`}
			aria-label={piace ? 'Togli dagli album preferiti' : 'Aggiungi agli album preferiti'}
			aria-pressed={piace}
			onClick={alterna}
		>
			{piace ? <FaHeart /> : <FaRegHeart />}
		</button>
	);
}
