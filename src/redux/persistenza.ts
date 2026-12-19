import type { EvidenzaState } from './evidenzaSlice';
import type { AlbumPreferito, Artist, Track } from '../types/deezer';

const CHIAVE = 'spotify-redux';

// Si salvano solo preferiti (brani, artisti e album), recenti e scelta settimanale: coda, player e ricerca sono stato di
// sessione e ripartire da quelli vecchi darebbe un player "fantasma".
interface StatoSalvato {
	evidenza: EvidenzaState;
	liked: Track[];
	recent: Track[];
	artistiPreferiti: Artist[];
	albumPreferiti: AlbumPreferito[];
}

// Il try/catch serve perche' localStorage puo' mancare o lanciare errori
// (navigazione privata, quota piena, JSON corrotto): l'app deve partire lo stesso.
export const loadState = (): StatoSalvato | undefined => {
	try {
		const grezzo = localStorage.getItem(CHIAVE);
		if (!grezzo) return undefined;
		const dati = JSON.parse(grezzo);
		return {
			evidenza: typeof dati.evidenza?.settimana === 'string' && dati.evidenza?.brano?.artist?.id && dati.evidenza?.brano?.album?.cover_medium
				? dati.evidenza : { settimana: '', brano: null },
			albumPreferiti: Array.isArray(dati.albumPreferiti) ? dati.albumPreferiti : [],
			liked: Array.isArray(dati.liked) ? dati.liked : [],
			recent: Array.isArray(dati.recent) ? dati.recent : [],
			// I salvataggi fatti prima degli artisti preferiti non hanno la chiave.
			artistiPreferiti: Array.isArray(dati.artistiPreferiti)
				? dati.artistiPreferiti
				: [],
		};
	} catch {
		return undefined;
	}
};

export const saveState = (stato: StatoSalvato) => {
	try {
		const { liked, recent, artistiPreferiti, albumPreferiti, evidenza } = stato;
		localStorage.setItem(
			CHIAVE,
			JSON.stringify({ liked, recent, artistiPreferiti, albumPreferiti, evidenza })
		);
	} catch {
		// Salvataggio non riuscito: si continua senza persistenza.
	}
};
