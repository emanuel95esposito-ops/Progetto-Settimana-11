// Durata in secondi -> m:ss (es. 205 -> "3:25").
export const formattaDurata = (secondi: number) => {
	const minuti = Math.floor(secondi / 60);
	const resto = String(secondi % 60).padStart(2, '0');
	return `${minuti}:${resto}`;
};
