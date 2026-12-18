// Secondo del brano in cui comincia l'anteprima di trenta secondi di Deezer.
// L'API non lo dichiara e non e' lo stesso per tutti i brani, quindi e' stato
// ricavato trascrivendo ogni anteprima e cercando le parole riconosciute
// dentro il testo sincronizzato: il verso che combacia porta con se' il tempo.
// Lo genera strumenti/trova-offset.py; a mano non si tocca.
export const OFFSET_ANTEPRIME: Record<string, number> = {};
