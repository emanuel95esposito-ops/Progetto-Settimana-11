import { formattaDurata, formattaDurataTotale } from './formatta';

describe('formattaDurata', () => {
	it('formatta i secondi come m:ss', () => {
		expect(formattaDurata(205)).toBe('3:25');
	});

	it('mette lo zero davanti ai secondi sotto il dieci', () => {
		expect(formattaDurata(65)).toBe('1:05');
	});
});

describe('formattaDurataTotale', () => {
	it('scrive ore e minuti oltre l\'ora', () => {
		expect(formattaDurataTotale(3900)).toBe('1 h 5 min');
	});
});
