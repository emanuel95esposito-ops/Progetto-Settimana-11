// Secondo del brano da cui parte l'anteprima di trenta secondi di Deezer.
// L'API non lo dichiara: e' stato misurato trascrivendo diciotto anteprime e
// cercando le parole riconosciute nel testo sincronizzato di LRCLIB. In 15
// casi su 17 misurabili l'anteprima parte qui; le eccezioni esistono
// (Rolling in the Deep), per questo la garanzia va solo ai brani certificati.
export const INIZIO_ANTEPRIMA = 48;
const DURATA_ANTEPRIMA = 30;

// Sotto questa durata 48 + 30 supera la fine del brano: l'anteprima deve per
// forza partire prima, e non sappiamo dove. Meglio il testo fermo che fuori tempo.
export const anteprimaAllineabile = (durata: number) =>
	durata >= INIZIO_ANTEPRIMA + DURATA_ANTEPRIMA;

// Brani in cui la misura ha confermato l'inizio a 48 s con almeno tre frasi
// trascritte concordi: qui testo e audio camminano insieme. Sono gli id Deezer
// usati nella misura; un brano nuovo entra solo dopo averlo misurato.
// Il genere e' il primo dell'album su Deezer; Christmas Lights e' in un album
// senza genere e prende quello dell'altro album dei Coldplay.
export const GENERI_KARAOKE = ['Rock', 'Pop', 'Hip Hop'] as const;

export const BRANI_CERTIFICATI: { id: number; genere: (typeof GENERI_KARAOKE)[number] }[] = [
	{ id: 4092329741, genere: 'Rock' }, // Queen - Don't Stop Me Now
	{ id: 3128096, genere: 'Rock' }, // Coldplay - Yellow
	{ id: 7857354, genere: 'Rock' }, // Coldplay - Christmas Lights
	{ id: 116348464, genere: 'Rock' }, // The Beatles - Here Comes The Sun
	{ id: 116348340, genere: 'Rock' }, // The Beatles - Twist And Shout
	{ id: 4091937401, genere: 'Rock' }, // Queen - Bohemian Rhapsody
	{ id: 8086136, genere: 'Pop' }, // Adele - Someone Like You
	{ id: 4763165, genere: 'Pop' }, // Michael Jackson - Beat It
	{ id: 916424, genere: 'Hip Hop' }, // Eminem - Without Me
	{ id: 1109737, genere: 'Hip Hop' }, // Eminem - The Real Slim Shady
	{ id: 1109731, genere: 'Hip Hop' }, // Eminem - Lose Yourself
];

export const certificato = (id: number) => BRANI_CERTIFICATI.some((b) => b.id === id);
