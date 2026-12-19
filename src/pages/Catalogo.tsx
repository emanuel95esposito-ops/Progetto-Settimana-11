import { useEffect, useState } from 'react';
import { cercaBrani, albumArtista } from '../api';
import type { Artist, AlbumPreferito } from '../types/deezer';
import Carosello from '../components/Carosello';
import CardArtista from '../components/CardArtista';
import CardAlbum from '../components/CardAlbum';
import IntestazioneCatalogo from '../components/IntestazioneCatalogo';
import { SkeletonBrani } from '../components/Skeleton';

type Tipo = 'artisti' | 'album';
interface Riga { titolo: string; artisti: Artist[]; album: AlbumPreferito[] }
const GENERI = ['Rock', 'Pop', 'Hip Hop'];
const distinti = (artisti: Artist[]) => [...new Map(artisti.map(a => [a.id, a])).values()];

export default function Catalogo({ tipo }: { tipo: Tipo }) {
	const [esito, setEsito] = useState<{ tipo: Tipo; righe: Riga[]; errore: string | null } | null>(null);
	useEffect(() => {
		const controller = new AbortController();
		const carica = async () => {
			try {
				const risultati = await Promise.all(GENERI.map(g => cercaBrani(g, controller.signal)));
				const gruppi = risultati.map(brani => distinti(brani.map(b => b.artist)));
				let righe: Riga[];
				if (tipo === 'artisti') {
					righe = gruppi.map((artisti, i) => ({ titolo: GENERI[i], artisti, album: [] }));
				} else {
					// Ogni genere conserva la propria riga, con le discografie dei
					// primi due artisti trovati: date e tipo restano quelli dell'API.
					righe = await Promise.all(gruppi.map(async (artisti, i) => {
						const cataloghi = await Promise.all(artisti.slice(0, 2).map(async artista => {
							try {
								const dischi = await albumArtista(artista.id, controller.signal);
								return dischi.map(a => ({ ...a, artist: artista }));
							} catch (errore) {
								if (controller.signal.aborted) throw errore;
								return [];
							}
						}));
						// Alterna le copertine degli artisti nella stessa riga, senza doppioni.
						const album: AlbumPreferito[] = [];
						const massimo = Math.max(0, ...cataloghi.map(c => c.length));
						for (let posizione = 0; posizione < massimo; posizione++) {
							for (const catalogo of cataloghi) {
								const disco = catalogo[posizione];
								if (disco && !album.some(a => a.id === disco.id)) album.push(disco);
							}
						}
						return { titolo: GENERI[i], artisti: [], album };
					}));
				}
				if (!controller.signal.aborted) setEsito({ tipo, righe, errore: null });
			} catch (errore) {
				if (!controller.signal.aborted) setEsito({ tipo, righe: [], errore: (errore as Error).message });
			}
		};
		carica();
		return () => controller.abort();
	}, [tipo]);

	const caricato = esito?.tipo === tipo;
	const righe = caricato ? esito.righe.filter(r => r.artisti.length || r.album.length) : [];
	return (
		<>
			<IntestazioneCatalogo titolo={tipo === 'artisti' ? 'Artisti da scoprire' : 'Album da ascoltare'} />
			{!caricato && <SkeletonBrani scorrevole />}
			{caricato && esito.errore && <p role="alert">{esito.errore}</p>}
			{caricato && !esito.errore && !righe.length && <p>Nessun risultato disponibile. Riprova tra poco.</p>}
			{righe.map(r => (
				<section className="riga-brani" key={r.titolo}>
					<h2>{r.titolo}</h2>
					<Carosello chiave={r}>
						{tipo === 'artisti' ? r.artisti.map(a => <CardArtista key={a.id} artista={a} />) : r.album.map(a => <CardAlbum key={a.id} album={a} />)}
					</Carosello>
				</section>
			))}
		</>
	);
}
