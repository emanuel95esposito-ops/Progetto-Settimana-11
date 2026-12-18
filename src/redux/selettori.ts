import type { Artist, Track } from '../types/deezer';

// `recenti` e' lo stato di recentSlice: al massimo 10 brani, senza doppioni,
// il piu' recente in testa.
export const artistiRecenti = (recenti: Track[], massimo = 5): Artist[] => {
	const visti = new Set<number>();
	const artisti: Artist[] = [];
	for (const { artist } of recenti) {
		if (visti.has(artist.id)) continue;
		visti.add(artist.id);
		artisti.push(artist);
	}
	return artisti.slice(0, massimo);
};

// Gli ascolti non si possono contare: recentSlice toglie i doppioni, quindi
// ogni brano compare una volta sola. L'unico dato di popolarita' e' `rank`.
export const artistaDellaSettimana = (
	recenti: Track[]
): { artista: Artist; brano: Track } | null => {
	const perArtista = new Map<number, Track[]>();
	for (const brano of recenti) {
		const lista = perArtista.get(brano.artist.id) ?? [];
		lista.push(brano);
		perArtista.set(brano.artist.id, lista);
	}

	// Le Map conservano l'ordine di inserimento, quindi a parita' di brani
	// vince l'artista comparso prima: il confronto e' solo "strettamente piu'".
	let vincitori: Track[] | null = null;
	for (const lista of perArtista.values()) {
		if (!vincitori || lista.length > vincitori.length) vincitori = lista;
	}
	if (!vincitori) return null;

	const brano = vincitori.reduce((migliore, b) =>
		b.rank > migliore.rank ? b : migliore
	);
	return { artista: brano.artist, brano };
};
