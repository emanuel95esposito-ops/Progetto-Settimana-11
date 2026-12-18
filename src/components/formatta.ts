// Durata in secondi -> m:ss (es. 205 -> "3:25").
export const formattaDurata = (secondi: number) => {
	const minuti = Math.floor(secondi / 60);
	const resto = String(secondi % 60).padStart(2, '0');
	return `${minuti}:${resto}`;
};

// Durata complessiva per i preferiti: "1 h 5 min" oltre l'ora, "12 min" sotto.
export const formattaDurataTotale = (secondi: number) => {
	const ore = Math.floor(secondi / 3600);
	const minuti = Math.floor((secondi % 3600) / 60);
	return ore > 0 ? `${ore} h ${minuti} min` : `${minuti} min`;
};
