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
			<div className="intestazione-pagina">
				<div>
					<h1>Preferiti</h1>
					<p className="sottotitolo">
						{numero} {numero === 1 ? 'brano' : 'brani'} · {formattaDurataTotale(durata)}
					</p>
				</div>
				<div className="azioni">
					<button
						type="button"
						className="bottone-verde"
						disabled={numero === 0}
						onClick={() => dispatch(playQueue({ brani: preferiti, indice: 0 }))}
					>
						Riproduci tutti
					</button>
					<button
						type="button"
						className="bottone-neutro"
						disabled={numero === 0}
						onClick={() => dispatch(svuota())}
					>
						Svuota
					</button>
				</div>
			</div>
			{numero === 0 && <p>Nessun preferito: premi il cuore su un brano per aggiungerlo.</p>}
			<div className="griglia-brani">
				{preferiti.map((brano, i) => (
					<TrackCard key={brano.id} brano={brano} brani={preferiti} indice={i} />
				))}
			</div>
		</>
	);
}
