import { fondiPreferiti } from './preferiti';

const el = (id: number) => ({ id });

describe('fondiPreferiti', () => {
	it('unisce senza doppioni, i locali per primi', () => {
		expect(fondiPreferiti([el(1), el(2)], [el(2), el(3)])).toEqual([el(1), el(2), el(3)]);
	});

	it('con i locali vuoti prende i remoti', () => {
		expect(fondiPreferiti([], [el(3)])).toEqual([el(3)]);
	});

	it('con i remoti vuoti tiene i locali', () => {
		expect(fondiPreferiti([el(1)], [])).toEqual([el(1)]);
	});
});
