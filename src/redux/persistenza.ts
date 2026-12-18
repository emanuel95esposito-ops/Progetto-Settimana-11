import type { Track } from '../types/deezer';

const CHIAVE = 'spotify-redux';

// Si salvano solo preferiti e recenti: coda, player e ricerca sono stato di
// sessione e ripartire da quelli vecchi darebbe un player "fantasma".
interface StatoSalvato {
	liked: Track[];
	recent: Track[];
}

// Il try/catch serve perche' localStorage puo' mancare o lanciare errori
// (navigazione privata, quota piena, JSON corrotto): l'app deve partire lo stesso.
export const loadState = (): StatoSalvato | undefined => {
	try {
		const grezzo = localStorage.getItem(CHIAVE);
		if (!grezzo) return undefined;
		const dati = JSON.parse(grezzo);
		return {
			liked: Array.isArray(dati.liked) ? dati.liked : [],
			recent: Array.isArray(dati.recent) ? dati.recent : [],
		};
	} catch {
		return undefined;
	}
};

export const saveState = (stato: StatoSalvato) => {
	try {
		const { liked, recent } = stato;
		localStorage.setItem(CHIAVE, JSON.stringify({ liked, recent }));
	} catch {
		// Salvataggio non riuscito: si continua senza persistenza.
	}
};
