import type { AlbumArtista, Artist, SearchResponse, Track } from './types/deezer';

const BASE = 'https://striveschool-api.herokuapp.com/api/deezer';

// Il signal arriva dal thunk: serve ad annullare la ricerca precedente quando
// ne parte una nuova, altrimenti una risposta lenta puo' arrivare dopo una
// veloce e sovrascrivere i risultati giusti con quelli vecchi.
export const cercaBrani = async (
	query: string,
	signal?: AbortSignal
): Promise<Track[]> => {
	const risposta = await fetch(
		`${BASE}/search?q=${encodeURIComponent(query)}`,
		{ signal }
	);
	if (!risposta.ok) {
		throw new Error(`Ricerca non riuscita (HTTP ${risposta.status})`);
	}
	const dati: SearchResponse = await risposta.json();
	return dati.data;
};

// Il brano singolo serve a far funzionare la pagina del testo anche quando la
// si apre da un link: al ricaricamento lo stato e' vuoto e non sapremmo di
// quale brano mostrare il testo.
export const cercaBrano = async (
	id: string,
	signal?: AbortSignal
): Promise<Track> => {
	const risposta = await fetch(`${BASE}/track/${id}`, { signal });
	if (!risposta.ok) {
		throw new Error(`Brano non trovato (HTTP ${risposta.status})`);
	}
	return await risposta.json();
};

export interface Testo {
	semplice: string | null;
	sincronizzato: string | null;
}

interface RisultatoLrclib {
	duration?: number;
	plainLyrics?: string | null;
	syncedLyrics?: string | null;
}

// Lo stesso brano ha piu' versioni nell'archivio (live, remaster) con durate
// diverse, e i tempi dei versi valgono solo per quella giusta: si sceglie la
// sincronizzata la cui durata e' piu' vicina a quella del brano Deezer.
export const scegliPerDurata = <T extends RisultatoLrclib>(
	risultati: T[],
	durata?: number
): T | undefined => {
	// L'archivio e' alimentato dagli utenti e non tutte le versioni sono sincronizzate.
	const sincronizzati = risultati.filter((r) => r.syncedLyrics);
	if (sincronizzati.length === 0) return risultati[0];
	if (durata === undefined) return sincronizzati[0];
	return sincronizzati.reduce((migliore, r) =>
		Math.abs((r.duration ?? Infinity) - durata) <
		Math.abs((migliore.duration ?? Infinity) - durata)
			? r
			: migliore
	);
};

// lrclib.net e' un archivio aperto di testi: nessuna chiave da gestire.
// Restituisce sia il testo liscio sia quello con il tempo di ogni verso.
// `durata` sta dopo `signal` per non rompere i chiamanti che non la passano.
export const cercaTesto = async (
	titolo: string,
	artista: string,
	signal?: AbortSignal,
	durata?: number
): Promise<Testo | null> => {
	const risposta = await fetch(
		`https://lrclib.net/api/search?track_name=${encodeURIComponent(
			titolo
		)}&artist_name=${encodeURIComponent(artista)}`,
		{ signal }
	);
	if (!risposta.ok) return null;

	const risultati: RisultatoLrclib[] = await risposta.json();
	if (!Array.isArray(risultati) || risultati.length === 0) return null;

	const scelto = scegliPerDurata(risultati, durata);
	if (!scelto) return null;
	return {
		semplice: scelto.plainLyrics ?? null,
		sincronizzato: scelto.syncedLyrics ?? null,
	};
};

export interface Verso {
	tempo: number;
	testo: string;
}

// I testi sincronizzati arrivano in formato LRC, un verso per riga:
// "[00:52.22] Work it". Qui diventano una lista di versi con il tempo in
// secondi, la stessa unita' in cui il player tiene il progresso.
export const leggiVersi = (sincronizzato: string): Verso[] =>
	sincronizzato
		.split('\n')
		.map((riga) => {
			const parti = riga.match(/^\[(\d+):(\d+(?:\.\d+)?)\]\s*(.*)$/);
			if (!parti) return null;
			return {
				tempo: Number(parti[1]) * 60 + Number(parti[2]),
				testo: parti[3],
			};
		})
		.filter((verso): verso is Verso => verso !== null);

export interface Biografia {
	titolo: string;
	descrizione: string | null;
	estratto: string;
	immagine: string | null;
	url: string;
}

interface PaginaWikipedia {
	title: string;
	extract?: string;
	description?: string;
	thumbnail?: { source: string };
	pageprops?: { disambiguation?: string };
}

const normalizza = (testo: string) =>
	testo
		.replace(/\s*\([^)]*\)/g, '')
		.normalize('NFD')
		.replace(/\p{Diacritic}/gu, '')
		.toLowerCase()
		.trim();

// Uguaglianza e non "contiene": "Emotions (Don Pero)" e' un album che nomina
// l'artista, e con includes() verrebbe scambiato per la sua pagina. Si toglie
// solo la parte fra parentesi, che Wikipedia usa per disambiguare
// ("Nirvana (gruppo musicale)").
export const titoloCombacia = (titolo: string, nome: string): boolean =>
	normalizza(titolo) === normalizza(nome);

// Wikipedia in italiano: nessuna chiave. Serve origin=* perche' senza il
// browser blocca la risposta (CORS). Il primo risultato della ricerca non e'
// per forza l'artista: se il titolo non coincide con il nome si restituisce
// null, meglio nessuna biografia che quella di un'altra pagina.
// L'estratto lungo (l'introduzione intera) viene da prop=extracts; il riassunto
// REST ne dava solo un centinaio di caratteri. Immagine, descrizione breve e
// marcatore di disambiguazione si chiedono nella stessa chiamata.
export const cercaBiografia = async (
	nome: string,
	signal?: AbortSignal
): Promise<Biografia | null> => {
	const ricerca = await fetch(
		`https://it.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
			`${nome} musica`
		)}&srlimit=1&format=json&origin=*`,
		{ signal }
	);
	if (!ricerca.ok) return null;

	const trovati = await ricerca.json();
	const titolo: string | undefined = trovati?.query?.search?.[0]?.title;
	if (!titolo || !titoloCombacia(titolo, nome)) return null;

	const dettaglio = await fetch(
		`https://it.wikipedia.org/w/api.php?action=query&prop=extracts|pageimages|description|pageprops&exintro=1&explaintext=1&piprop=thumbnail&pithumbsize=330&ppprop=disambiguation&titles=${encodeURIComponent(
			titolo
		)}&format=json&origin=*`,
		{ signal }
	);
	if (!dettaglio.ok) return null;

	const dati = await dettaglio.json();
	const pagina = Object.values<PaginaWikipedia>(dati?.query?.pages ?? {})[0];
	// Una pagina di disambiguazione elenca significati, non parla dell'artista.
	if (!pagina || pagina.pageprops?.disambiguation !== undefined || !pagina.extract) {
		return null;
	}

	return {
		titolo: pagina.title,
		descrizione: pagina.description ?? null,
		estratto: pagina.extract,
		immagine: pagina.thumbnail?.source ?? null,
		url: `https://it.wikipedia.org/wiki/${encodeURIComponent(
			pagina.title.replace(/ /g, '_')
		)}`,
	};
};

// artist/<id>/top: il limite e' obbligatorio, senza il proxy risponde 400.
// I brani arrivano con l'artista ridotto a id e nome, senza foto: si completa
// con artist/<id> perche' qui siano dei Track veri e passino a playQueue.
export const topArtista = async (
	id: number,
	signal?: AbortSignal
): Promise<Track[]> => {
	const [top, anagrafica] = await Promise.all([
		fetch(`${BASE}/artist/${id}/top?limit=10`, { signal }),
		fetch(`${BASE}/artist/${id}`, { signal }),
	]);
	if (!top.ok || !anagrafica.ok) {
		throw new Error(
			`Brani dell'artista non trovati (HTTP ${top.ok ? anagrafica.status : top.status})`
		);
	}
	const brani: SearchResponse = await top.json();
	const artista: Artist = await anagrafica.json();
	return brani.data.map((brano) => ({ ...brano, artist: artista }));
};

// L'API non ordina gli album per data: si fa qui, dal piu' recente.
// release_date e' ISO (AAAA-MM-GG), quindi il confronto fra stringhe basta.
export const ordinaPerData = (album: AlbumArtista[]): AlbumArtista[] =>
	[...album].sort((a, b) => b.release_date.localeCompare(a.release_date));

export const albumArtista = async (
	id: number,
	signal?: AbortSignal
): Promise<AlbumArtista[]> => {
	const risposta = await fetch(`${BASE}/artist/${id}/albums`, { signal });
	if (!risposta.ok) {
		throw new Error(`Album non trovati (HTTP ${risposta.status})`);
	}
	const dati: { data: AlbumArtista[] } = await risposta.json();
	return ordinaPerData(dati.data);
};
