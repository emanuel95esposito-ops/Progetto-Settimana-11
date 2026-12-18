import { titoloCombacia } from './api';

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
