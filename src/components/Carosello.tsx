import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';

const classeFreccia =
	'freccia position-absolute top-50 translate-middle-y rounded-circle border-0 p-2 d-flex align-items-center justify-content-center';

// Riga che scorre in orizzontale con sfumature e frecce ai bordi, solo dove
// c'e' altro da vedere. Sta in un componente a parte perche' la usano sia le
// righe della home sia gli elenchi dei Preferiti: gli effetti devono restare
// identici. `chiave` serve a ricalcolare lo scorrimento quando il contenuto cambia.
export default function Carosello({
	children,
	chiave,
}: {
	children: ReactNode;
	chiave: unknown;
}) {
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
	}, [chiave]);

	// verso: -1 indietro, 1 avanti. Si scorre dell'80% della larghezza visibile,
	// cosi' una card resta in vista come riferimento.
	const scorri = (verso: -1 | 1) => {
		const riga = rigaRef.current;
		if (!riga) return;
		riga.scrollBy({ left: verso * riga.clientWidth * 0.8, behavior: 'smooth' });
	};

	return (
		<div className="riga-contenitore position-relative">
			<div
				ref={rigaRef}
				className="riga-scorrevole d-flex gap-3 overflow-x-auto"
				onScroll={aggiornaFrecce}
			>
				{children}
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
	);
}
