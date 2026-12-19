import CardAlbum from '../components/CardAlbum';
import Carosello from '../components/Carosello';
import CardArtista from '../components/CardArtista';
import TrackCard from '../components/TrackCard';
import { formattaDurataTotale } from '../components/formatta';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import {
	selezionaDurataTotale,
	selezionaNumeroPreferiti,
	svuota,
} from '../redux/likedSlice';
import { playQueue } from '../redux/playerSlice';

export default function Liked() {
	const dispatch = useAppDispatch();
	const preferiti = useAppSelector((s) => s.liked);
	const artisti = useAppSelector((s) => s.artistiPreferiti);
	const album = useAppSelector((s) => s.albumPreferiti);
	const numero = useAppSelector(selezionaNumeroPreferiti);
	const durata = useAppSelector(selezionaDurataTotale);

	return (
		<>
			<div className="intestazione-pagina d-flex flex-wrap align-items-center justify-content-between mb-4">
				<div>
					<h1 className="m-0">Preferiti</h1>
					<p className="sottotitolo mt-1 mb-0">
						{numero} {numero === 1 ? 'brano' : 'brani'} · {formattaDurataTotale(durata)}
					</p>
				</div>
				<div className="azioni d-flex">
					<button
						type="button"
						className="bottone-verde py-2 px-4 border-0 rounded-pill fw-bold"
						disabled={numero === 0}
						onClick={() => dispatch(playQueue({ brani: preferiti, indice: 0 }))}
					>
						Riproduci tutti
					</button>
					<button
						type="button"
						className="bottone-neutro py-2 px-4 border-0 rounded-pill fw-bold"
						disabled={numero === 0}
						onClick={() => dispatch(svuota())}
					>
						Svuota brani
					</button>
				</div>
			</div>
			<section className="mb-4">
				<h2>Brani</h2>
				{numero === 0 && <p>Nessun preferito: premi il cuore su un brano per aggiungerlo.</p>}
				<Carosello chiave={preferiti}>
					{preferiti.map((brano, i) => (
						<TrackCard key={brano.id} brano={brano} brani={preferiti} indice={i} />
					))}
				</Carosello>
			</section>
			{/* Con la lista vuota la sezione resta, con una riga che dice come
			    riempirla: altrimenti non si scoprirebbe che gli artisti si possono
			    salvare. */}
			<section className="mb-4">
				<h2>Artisti</h2>
				{artisti.length === 0 && (
					<p className="artisti-vuoto">
						Nessun artista preferito: premi il cuore nella pagina di un artista.
					</p>
				)}
				<Carosello chiave={artisti}>
					{artisti.map((artista) => (
						<CardArtista key={artista.id} artista={artista} />
					))}
				</Carosello>
			</section>
			<section>
				<h2>Album</h2>
				{album.length === 0 && <p className="artisti-vuoto">Nessun album preferito: premi il cuore nella discografia o nella pagina di un album.</p>}
				<Carosello chiave={album}>{album.map(a => <CardAlbum key={a.id} album={a} />)}</Carosello>
			</section>
		</>
	);
}
