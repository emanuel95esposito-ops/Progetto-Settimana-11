import { useEffect, useMemo, useState } from 'react';
import { FaCheckCircle } from 'react-icons/fa';
import { cercaBrano } from '../api';
import Carosello from '../components/Carosello';
import TrackCard from '../components/TrackCard';
import { SkeletonBrani } from '../components/Skeleton';
import { BRANI_CERTIFICATI, GENERI_KARAOKE, INIZIO_ANTEPRIMA } from '../dati/offsetAnteprime';
import type { Track } from '../types/deezer';

// Il proxy rifiuta le raffiche di richieste (HTTP 429): il brano che non
// arriva al primo giro si richiede una volta, dopo una breve pausa.
const conRiprova = async (id: number, signal: AbortSignal) => {
	try {
		return await cercaBrano(String(id), signal);
	} catch (errore) {
		if (signal.aborted) throw errore;
		await new Promise((fatto) => setTimeout(fatto, 1500));
		return cercaBrano(String(id), signal);
	}
};

// I brani in cui testo e audio sono verificati, una riga per genere: la card
// porta alla pagina del brano, che li fa scorrere insieme e mostra il badge.
export default function Karaoke() {
	const [esito, setEsito] = useState<{ brani: { brano: Track; genere: string }[]; errore: string | null } | null>(null);

	useEffect(() => {
		const controller = new AbortController();
		const carica = async () => {
			// allSettled e non all: il proxy a volte rifiuta qualche richiesta
			// (HTTP 429) e un brano mancante non deve svuotare la pagina.
			const risposte = await Promise.allSettled(
				BRANI_CERTIFICATI.map(async ({ id, genere }) => ({
					brano: await conRiprova(id, controller.signal),
					genere,
				}))
			);
			if (controller.signal.aborted) return;
			const brani = risposte.flatMap((r) => (r.status === 'fulfilled' ? [r.value] : []));
			const rifiuto = risposte.find((r) => r.status === 'rejected');
			setEsito({
				brani,
				errore: brani.length === 0 && rifiuto ? String(rifiuto.reason?.message ?? rifiuto.reason) : null,
			});
		};
		carica();
		return () => controller.abort();
	}, []);

	// useMemo tiene le righe identiche fra un render e l'altro, perche' Carosello
	// ricalcola le frecce a ogni nuova `chiave`.
	const righe = useMemo(
		() =>
			GENERI_KARAOKE.map((genere) => ({
				genere,
				brani: (esito?.brani ?? []).filter((b) => b.genere === genere).map((b) => b.brano),
			})).filter((riga) => riga.brani.length > 0),
		[esito]
	);

	return (
		<>
			<div className="intestazione-pagina mb-4">
				<h1 className="m-0">Karaoke</h1>
				<p className="sottotitolo mt-1 mb-0 d-flex align-items-center gap-2">
					<FaCheckCircle aria-hidden="true" />
					Brani in cui il testo segue l’anteprima riga per riga, a partire dal secondo {INIZIO_ANTEPRIMA}.
				</p>
			</div>
			{!esito && <SkeletonBrani scorrevole />}
			{esito?.errore && <p role="alert">{esito.errore}</p>}
			{righe.map((riga) => (
				<section className="riga-brani" key={riga.genere}>
					<h2>{riga.genere}</h2>
					<Carosello chiave={riga.brani}>
						{riga.brani.map((brano, i) => (
							<TrackCard key={brano.id} brano={brano} brani={riga.brani} indice={i} />
						))}
					</Carosello>
				</section>
			))}
		</>
	);
}
