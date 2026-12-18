import type { SearchResponse, Track } from './types/deezer';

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

// lrclib.net e' un archivio aperto di testi: nessuna chiave da gestire.
// Restituisce sia il testo liscio sia quello con il tempo di ogni verso.
export const cercaTesto = async (
	titolo: string,
	artista: string,
	signal?: AbortSignal
): Promise<Testo | null> => {
	const risposta = await fetch(
		`https://lrclib.net/api/search?track_name=${encodeURIComponent(
			titolo
		)}&artist_name=${encodeURIComponent(artista)}`,
		{ signal }
	);
	if (!risposta.ok) return null;

	const risultati = await risposta.json();
	if (!Array.isArray(risultati) || risultati.length === 0) return null;

	// Si preferisce il primo risultato che ha i tempi: l'archivio e' alimentato
	// dagli utenti e non tutte le versioni sono sincronizzate.
	const scelto = risultati.find((r) => r.syncedLyrics) ?? risultati[0];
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
// browser blocca la risposta (CORS); il riassunto invece lo manda gia' aperto.
// Il primo risultato della ricerca non e' per forza l'artista: se il titolo
// non coincide con il nome si restituisce null, meglio nessuna biografia che
// quella di un'altra pagina.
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

	const riassunto = await fetch(
		`https://it.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
			titolo
		)}`,
		{ signal }
	);
	if (!riassunto.ok) return null;

	const pagina = await riassunto.json();
	// Una pagina di disambiguazione elenca significati, non parla dell'artista.
	if (pagina.type !== 'standard' || !pagina.extract) return null;

	return {
		titolo: pagina.title,
		descrizione: pagina.description ?? null,
		estratto: pagina.extract,
		immagine: pagina.thumbnail?.source ?? null,
		url: pagina.content_urls.desktop.page,
	};
};
