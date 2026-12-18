// Stessa forma di TrackCard (stesse classi del riquadro, della copertina e
// delle righe di testo), cosi' la pagina non salta quando arrivano i dati.
export function SkeletonCard() {
	return (
		<div className="track-card flex-shrink-0 rounded-3 placeholder-glow" aria-hidden="true">
			<div className="track-copertina">
				<span className="placeholder d-block w-100 rounded-2" />
			</div>
			<div className="track-testo">
				<span className="placeholder d-block col-9 mb-1" />
				<span className="placeholder d-block col-6" />
			</div>
		</div>
	);
}

const NUMERO_CARD = 8;

// `scorrevole` imita la riga di Home, senza frecce; altrimenti e' la griglia.
export function SkeletonBrani({ scorrevole = false }: { scorrevole?: boolean }) {
	const classe = scorrevole
		? 'riga-scorrevole d-flex gap-3 overflow-x-auto'
		: 'griglia-brani d-flex flex-wrap gap-3';
	return (
		<div className={classe} role="status" aria-label="Caricamento">
			{Array.from({ length: NUMERO_CARD }, (_, i) => (
				<SkeletonCard key={i} />
			))}
		</div>
	);
}
