import type { Track } from '../types/deezer';
import TrackCard from './TrackCard';

interface Props {
	titolo: string;
	brani: Track[];
}

export default function RigaBrani({ titolo, brani }: Props) {
	return (
		<section className="riga-brani">
			<h2>{titolo}</h2>
			<div className="riga-scorrevole d-flex gap-3 overflow-x-auto">
				{brani.map((brano, i) => (
					<TrackCard key={brano.id} brano={brano} brani={brani} indice={i} />
				))}
			</div>
		</section>
	);
}
