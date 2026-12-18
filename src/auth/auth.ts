import {
	createUserWithEmailAndPassword,
	onAuthStateChanged,
	signInWithEmailAndPassword,
	signOut,
} from 'firebase/auth';
import type { Utente } from '../redux/authSlice';
import { auth } from './firebase';

const NON_CONFIGURATO = new Error(
	'Accesso non disponibile: il servizio non e\' configurato.'
);

// Firebase restituisce un oggetto pieno di campi che all'app non servono.
const normalizza = (utente: { uid: string; email: string | null }): Utente => ({
	uid: utente.uid,
	email: utente.email,
});

export const registra = async (email: string, password: string) => {
	if (!auth) throw NON_CONFIGURATO;
	const credenziali = await createUserWithEmailAndPassword(auth, email, password);
	return normalizza(credenziali.user);
};

export const accedi = async (email: string, password: string) => {
	if (!auth) throw NON_CONFIGURATO;
	const credenziali = await signInWithEmailAndPassword(auth, email, password);
	return normalizza(credenziali.user);
};

export const esci = async () => {
	if (!auth) throw NON_CONFIGURATO;
	await signOut(auth);
};

// Firebase avvisa subito, anche al caricamento della pagina, con l'utente
// della sessione salvata o con null. Senza Firebase non c'e' sessione da
// aspettare: si risponde null subito, cosi' l'app non resta in attesa.
// Restituisce la funzione per smettere di ascoltare.
export const osservaUtente = (callback: (utente: Utente | null) => void) => {
	if (!auth) {
		callback(null);
		return () => {};
	}
	return onAuthStateChanged(auth, (utente) =>
		callback(utente ? normalizza(utente) : null)
	);
};

// Il motivo del rifiuto e' in `code`: qui diventa una frase per l'utente.
// 'invalid-credential' copre sia email inesistente sia password sbagliata, ed
// e' voluto: dire quale delle due e' errata aiuta chi prova a indovinare.
const MESSAGGI: Record<string, string> = {
	'auth/invalid-credential': 'Email o password non corretti.',
	'auth/invalid-email': 'L\'indirizzo email non e\' valido.',
	'auth/email-already-in-use': 'Questa email ha gia\' un account. Prova ad accedere.',
	'auth/weak-password': 'La password deve avere almeno sei caratteri.',
	'auth/too-many-requests': 'Troppi tentativi. Riprova fra qualche minuto.',
	'auth/network-request-failed':
		'Impossibile contattare il servizio di accesso. Controlla la connessione.',
};

export const messaggioAuth = (errore: unknown): string => {
	if (errore === NON_CONFIGURATO) return NON_CONFIGURATO.message;
	const codice =
		typeof errore === 'object' && errore !== null && 'code' in errore
			? String(errore.code)
			: '';
	return MESSAGGI[codice] ?? 'Accesso non riuscito. Riprova tra poco.';
};
