import type { Track } from '../types/deezer';
import Carosello from './Carosello';
import TrackCard from './TrackCard';

interface Props {
	// Serve alle card della home per scorrere fino alla riga del genere.
	id?: string;
	titolo: string;
	brani: Track[];
}

export default function RigaBrani({ id, titolo, brani }: Props) {
	return (
		<section id={id} className="riga-brani">
			<h2>{titolo}</h2>
			<Carosello chiave={brani}>
				{brani.map((brano, i) => (
					<TrackCard key={brano.id} brano={brano} brani={brani} indice={i} />
				))}
			</Carosello>
		</section>
	);
}
