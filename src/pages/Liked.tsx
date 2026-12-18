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
						Svuota
					</button>
				</div>
			</div>
			{numero === 0 && <p>Nessun preferito: premi il cuore su un brano per aggiungerlo.</p>}
			<div className="griglia-brani d-flex flex-wrap gap-3">
				{preferiti.map((brano, i) => (
					<TrackCard key={brano.id} brano={brano} brani={preferiti} indice={i} />
				))}
			</div>
		</>
	);
}
