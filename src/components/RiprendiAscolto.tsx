import { Link } from 'react-router';
import { FaPlay, FaPause } from 'react-icons/fa';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { pausa, riproduci, playQueue } from '../redux/playerSlice';

export default function RiprendiAscolto() {
	const dispatch = useAppDispatch();
	const corrente = useAppSelector(s => s.player.branoCorrente);
	const suona = useAppSelector(s => s.player.inRiproduzione);
	const recente = useAppSelector(s => s.recent[0]);
	const brano = corrente ?? recente;
	if (!brano) return null;

	const alterna = () => {
		if (corrente) dispatch(suona ? pausa() : riproduci());
		else dispatch(playQueue({ brani: [brano], indice: 0 }));
	};

	return (
		<section className="sidebar-riprendi rounded-3">
			<h2 className="sidebar-etichetta h6 small fw-bold mb-2">Riprendi l'ascolto</h2>
			<div className="riprendi-info d-flex align-items-center gap-2 overflow-hidden">
				<img className="riprendi-copertina rounded-2 object-fit-cover flex-shrink-0" src={brano.album.cover_medium} alt="" width={40} height={40} />
				<Link className="sidebar-etichetta d-block small text-truncate text-reset text-decoration-none" to={`/brano/${brano.id}`}>
					<strong className="d-block text-truncate">{brano.title}</strong>
					<span className="d-block text-truncate">{brano.artist.name}</span>
				</Link>
			</div>
			<button type="button" className="riprendi-azione btn btn-light btn-sm w-100 d-flex align-items-center justify-content-center gap-2"
				onClick={alterna} aria-label={`${suona ? 'Metti in pausa' : 'Riprendi'} ${brano.title}`}>
				{suona ? <FaPause /> : <FaPlay />}<span className="sidebar-etichetta">{suona ? 'Pausa' : 'Riprendi'}</span>
			</button>
		</section>
	);
}
