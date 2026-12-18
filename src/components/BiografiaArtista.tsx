import { useEffect, useState } from 'react';
import { cercaBiografia } from '../api';
import type { Biografia } from '../api';

interface Props {
	nome: string;
}

export default function BiografiaArtista({ nome }: Props) {
	// L'esito porta con se' il nome a cui appartiene: se non coincide con quello
	// ricevuto si e' ancora in caricamento, senza azzerare lo stato nell'effetto.
	const [esito, setEsito] = useState<{
		nome: string;
		biografia: Biografia | null;
	} | null>(null);

	useEffect(() => {
		const controller = new AbortController();
		cercaBiografia(nome, controller.signal)
			.then((biografia) => setEsito({ nome, biografia }))
			.catch((e: Error) => {
				// Un errore di rete vale come "nessuna biografia": la sezione e'
				// accessoria e non deve mostrare messaggi.
				if (e.name !== 'AbortError') setEsito({ nome, biografia: null });
			});
		return () => controller.abort();
	}, [nome]);

	if (esito?.nome !== nome) {
		return (
			<div
				className="biografia biografia-con-foto mb-4 placeholder-glow"
				role="status"
				aria-label="Caricamento"
			>
				<span className="placeholder d-block w-100 h-100 rounded-3" />
			</div>
		);
	}

	const { biografia } = esito;
	if (!biografia) return null;

	return (
		<section
			className={`biografia position-relative overflow-hidden rounded-3 mb-4${
				biografia.immagine ? ' biografia-con-foto' : ''
			}`}
		>
			{biografia.immagine && (
				<>
					<img
						className="position-absolute top-0 start-0 w-100 h-100 object-fit-cover"
						src={biografia.immagine}
						alt={`Foto di ${biografia.titolo}`}
					/>
					<div className="biografia-sfuma position-absolute top-0 start-0 w-100 h-100" />
				</>
			)}
			<div className="biografia-testo position-relative h-100 d-flex flex-column px-3">
				{biografia.descrizione && (
					<p className="biografia-secondario text-truncate mb-2">
						{biografia.descrizione}
					</p>
				)}
				<p className="biografia-estratto mb-2">{biografia.estratto}</p>
				<small className="biografia-secondario mt-auto pb-2">
					<a href={biografia.url} target="_blank" rel="noreferrer">
						Da Wikipedia, CC BY-SA
					</a>
				</small>
			</div>
		</section>
	);
}
