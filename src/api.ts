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