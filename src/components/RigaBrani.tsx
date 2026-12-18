import { useEffect, useRef, useState } from 'react';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import type { Track } from '../types/deezer';
import TrackCard from './TrackCard';

interface Props {
	// Serve alle card della home per scorrere fino alla riga del genere.
	id?: string;
	titolo: string;
	brani: Track[];
}

const classeFreccia =
	'freccia position-absolute top-50 translate-middle-y rounded-circle border-0 p-2 d-none d-md-flex align-items-center justify-content-center';

export default function RigaBrani({ id, titolo, brani }: Props) {
	const rigaRef = useRef<HTMLDivElement>(null);
	const [puoiSinistra, setPuoiSinistra] = useState(false);
	const [puoiDestra, setPuoiDestra] = useState(false);

	// Una riga non scorribile non mostra nessuna freccia: entrambe le
	// condizioni sono false perche' scrollWidth coincide con clientWidth.
	const aggiornaFrecce = () => {
		const riga = rigaRef.current;
		if (!riga) return;
		setPuoiSinistra(riga.scrollLeft > 0);
		setPuoiDestra(riga.scrollLeft < riga.scrollWidth - riga.clientWidth - 1);
	};

	// Al montaggio e a ogni ridimensionamento (l'osservatore scatta anche alla
	// prima osservazione) si ricalcola se la riga e' scorribile.
	useEffect(() => {
		const riga = rigaRef.current;
		if (!riga) return;
		const osservatore = new ResizeObserver(aggiornaFrecce);
		osservatore.observe(riga);
		return () => osservatore.disconnect();
	}, [brani]);

	// verso: -1 indietro, 1 avanti. Si scorre dell'80% della larghezza visibile,
	// cosi' una card resta in vista come riferimento.
	const scorri = (verso: -1 | 1) => {
		const riga = rigaRef.current;
		if (!riga) return;
		riga.scrollBy({ left: verso * riga.clientWidth * 0.8, behavior: 'smooth' });
	};

	return (
		<section id={id} className="riga-brani">
			<h2>{titolo}</h2>
			<div className="riga-contenitore position-relative">
				<div
					ref={rigaRef}
					className="riga-scorrevole d-flex gap-3 overflow-x-auto"
					onScroll={aggiornaFrecce}
				>
					{brani.map((brano, i) => (
						<TrackCard key={brano.id} brano={brano} brani={brani} indice={i} />
					))}
				</div>
				{puoiSinistra && (
					<div className="riga-sfuma sinistra position-absolute top-0 start-0 h-100" aria-hidden="true" />
				)}
				{puoiDestra && (
					<div className="riga-sfuma destra position-absolute top-0 end-0 h-100" aria-hidden="true" />
				)}
				{puoiSinistra && (
					<button
						type="button"
						className={`${classeFreccia} start-0`}
						aria-label="Scorri a sinistra"
						onClick={() => scorri(-1)}
					>
						<FaChevronLeft />
					</button>
				)}
				{puoiDestra && (
					<button
						type="button"
						className={`${classeFreccia} end-0`}
						aria-label="Scorri a destra"
						onClick={() => scorri(1)}
					>
						<FaChevronRight />
					</button>
				)}
			</div>
		</section>
	);
}
