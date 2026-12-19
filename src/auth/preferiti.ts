import { doc, getDoc, setDoc } from 'firebase/firestore';
import type { AlbumPreferito, Artist, Track } from '../types/deezer';
import { db } from './firebase';

export interface Preferiti {
	brani: Track[];
	artisti: Artist[];
	album: AlbumPreferito[];
}

// Unione senza doppioni per id, con i locali per primi: dopo la fusione
// l'ordine in cui l'utente li ha messi su questo dispositivo non cambia.
export const fondiPreferiti = <T extends { id: number }>(
	locali: T[],
	remoti: T[]
): T[] => {
	const visti = new Set(locali.map((elemento) => elemento.id));
	return [...locali, ...remoti.filter((elemento) => !visti.has(elemento.id))];
};

// Un documento per utente, con id uguale all'uid: le regole di Firestore
// lasciano leggere e scrivere solo a chi ha quell'uid.
const documento = (uid: string) => {
	if (!db) throw new Error('Firestore non e\' configurato.');
	return doc(db, 'utenti', uid);
};

export const leggiPreferiti = async (uid: string): Promise<Preferiti> => {
	const istantanea = await getDoc(documento(uid));
	const dati = istantanea.data();
	return {
		album: Array.isArray(dati?.album) ? dati.album : [],
		brani: Array.isArray(dati?.brani) ? dati.brani : [],
		artisti: Array.isArray(dati?.artisti) ? dati.artisti : [],
	};
};

export const salvaPreferiti = async (uid: string, preferiti: Preferiti) => {
	// Firestore rifiuta i campi `undefined`: il passaggio da JSON li toglie.
	await setDoc(documento(uid), JSON.parse(JSON.stringify(preferiti)));
};
