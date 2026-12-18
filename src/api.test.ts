import { ordinaPerData, scegliPerDurata, titoloCombacia } from './api';
import type { AlbumArtista } from './types/deezer';

describe('titoloCombacia', () => {
	it('accetta un titolo uguale al nome', () => {
		expect(titoloCombacia('Queen', 'Queen')).toBe(true);
	});

	it('ignora la parte fra parentesi', () => {
		expect(titoloCombacia('Nirvana (gruppo musicale)', 'Nirvana')).toBe(true);
	});

	it('ignora le maiuscole', () => {
		expect(titoloCombacia('Naughty by Nature', 'Naughty By Nature')).toBe(true);
	});

	it('rifiuta una pagina di un altro argomento', () => {
		expect(titoloCombacia('Museo nazionale di Praga', 'Muzeum')).toBe(false);
	});

	it('rifiuta un album che contiene il nome dell\'artista', () => {
		expect(titoloCombacia('Emotions (Don Pero)', 'Don Pero')).toBe(false);
	});
});

const album = (id: number, release_date: string): AlbumArtista => ({
	id,
	title: `Album ${id}`,
	link: `https://esempio.test/album/${id}`,
	cover_medium: `https://esempio.test/copertina/${id}.jpg`,
	cover_big: `https://esempio.test/copertina/${id}-big.jpg`,
	cover_xl: `https://esempio.test/copertina/${id}-xl.jpg`,
	genre_id: 152,
	fans: 0,
	release_date,
	record_type: 'album',
	tracklist: `https://esempio.test/album/${id}/tracks`,
	explicit_lyrics: false,
});

describe('ordinaPerData', () => {
	it('mette per primo l\'album piu\' recente', () => {
		const ordinati = ordinaPerData([
			album(1, '2001-05-01'),
			album(2, '2020-03-10'),
			album(3, '1995-11-20'),
		]);
		expect(ordinati.map((a) => a.release_date)).toEqual([
			'2020-03-10',
			'2001-05-01',
			'1995-11-20',
		]);
	});
});

describe('scegliPerDurata', () => {
	const sincronizzato = (duration: number) => ({
		duration,
		syncedLyrics: '[00:01.00] verso',
	});

	it('sceglie la versione sincronizzata con la durata piu\' vicina', () => {
		const risultati = [sincronizzato(200), sincronizzato(245), sincronizzato(180)];
		expect(scegliPerDurata(risultati, 240)).toBe(risultati[1]);
	});

	it('senza durata prende la prima sincronizzata', () => {
		const risultati = [{ duration: 100 }, sincronizzato(245), sincronizzato(180)];
		expect(scegliPerDurata(risultati)).toBe(risultati[1]);
	});

	it('se nessuna e\' sincronizzata prende la prima', () => {
		const risultati = [{ duration: 100 }, { duration: 200 }];
		expect(scegliPerDurata(risultati, 200)).toBe(risultati[0]);
	});
});
