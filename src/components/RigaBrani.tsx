import { useRef } from 'react';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import type { Track } from '../types/deezer';
import TrackCard from './TrackCard';

interface Props {
	titolo: string;
	brani: Track[];
}

const classeFreccia =
	'freccia position-absolute top-50 translate-middle-y rounded-circle border-0 p-2 d-none d-md-flex align-items-center justify-content-center';

export default function RigaBrani({ titolo, brani }: Props) {
	const rigaRef = useRef<HTMLDivElement>(null);

	// verso: -1 indietro, 1 avanti. Si scorre dell'80% della larghezza visibile,
	// cosi' una card resta in vista come riferimento.
	const scorri = (verso: -1 | 1) => {
		const riga = rigaRef.current;
		if (!riga) return;
		riga.scrollBy({ left: verso * riga.clientWidth * 0.8, behavior: 'smooth' });
	};

	return (
		<section className="riga-brani">
			<h2>{titolo}</h2>
			<div className="riga-contenitore position-relative">
				<div ref={rigaRef} className="riga-scorrevole d-flex gap-3 overflow-x-auto">
					{brani.map((brano, i) => (
						<TrackCard key={brano.id} brano={brano} brani={brani} indice={i} />
					))}
				</div>
				<button
					type="button"
					className={`${classeFreccia} start-0`}
					aria-label="Scorri a sinistra"
					onClick={() => scorri(-1)}
				>
					<FaChevronLeft />
				</button>
				<button
					type="button"
					className={`${classeFreccia} end-0`}
					aria-label="Scorri a destra"
					onClick={() => scorri(1)}
				>
					<FaChevronRight />
				</button>
			</div>
		</section>
	);
}
