import { describe, expect, it } from 'vitest';
import { BRANI_CERTIFICATI, anteprimaAllineabile, certificato } from './offsetAnteprime';

describe('allineamento delle anteprime', () => {
	it('allinea solo i brani in cui 48 + 30 secondi stanno dentro la durata', () => {
		expect(anteprimaAllineabile(78)).toBe(true);
		expect(anteprimaAllineabile(77)).toBe(false);
	});

	it('certifica solo i brani misurati', () => {
		expect(certificato(916424)).toBe(true);
		expect(certificato(8086126)).toBe(false); // Rolling in the Deep: eccezione misurata
		expect(new Set(BRANI_CERTIFICATI.map((b) => b.id)).size).toBe(BRANI_CERTIFICATI.length);
	});
});
