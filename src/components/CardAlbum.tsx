import { Link } from 'react-router';
import type { AlbumPreferito } from '../types/deezer';
import CuoreAlbum from './CuoreAlbum';
import { formattaDurataTotale } from './formatta';

export default function CardAlbum({ album }: { album: AlbumPreferito }) {
	const tipo = album.record_type === 'single' ? 'Singolo' : album.record_type === 'ep' ? 'EP' : 'Album';
	return <article className="track-card flex-shrink-0 rounded-3">
		<Link to={`/album/${album.id}`} className="track-copertina d-block">
			<img loading="lazy" className="d-block w-100 object-fit-cover rounded-2" src={album.cover_medium} alt={`Copertina di ${album.title}`} />
		</Link>
		<div className="track-testo">
			<h3 className="track-titolo mb-1 fs-6 fw-bold text-truncate"><Link to={`/album/${album.id}`}>{album.title}</Link></h3>
			<Link className="track-link d-block small text-truncate" to={`/artista/${encodeURIComponent(album.artist.name)}`}>{album.artist.name}</Link>
			<small className="track-link d-block text-truncate">{album.release_date?.slice(0,4)}{album.release_date ? ' · ' : ''}{tipo}</small>
			<div className="track-piede d-flex align-items-center justify-content-between mt-2 small gap-2">
				<span className="text-truncate">{album.nb_tracks !== undefined ? `${album.nb_tracks} brani` : 'Apri album'}{album.duration ? ` · ${formattaDurataTotale(album.duration)}` : ''}</span>
				<CuoreAlbum album={album} />
			</div>
		</div>
	</article>;
}
