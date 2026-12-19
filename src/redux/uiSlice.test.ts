import reducer, { alternaSidebar, alternaPannello, apriPannello, chiudiPannello } from './uiSlice';

describe('uiSlice', () => {
	afterEach(() => vi.unstubAllGlobals());

	it('senza matchMedia il pannello parte chiuso', () => {
		vi.stubGlobal('matchMedia', undefined);
		expect(reducer(undefined, { type: 'init' }).pannelloAperto).toBe(false);
	});

	it.each([375, 575, 576, 577, 767])('a %i px il pannello parte chiuso', (larghezza) => {
		vi.stubGlobal('matchMedia', (query: string) => ({
			matches: larghezza >= Number(query.match(/\d+/)?.[0]),
		}));
		expect(reducer(undefined, { type: 'init' }).pannelloAperto).toBe(false);
	});
	it('da 768 px in su il pannello parte aperto', () => {
		vi.stubGlobal('matchMedia', (query: string) => ({ matches: query === '(min-width: 768px)' }));
		expect(reducer(undefined, { type: 'init' }).pannelloAperto).toBe(true);
	});

	it('alternaPannello passa da chiuso ad aperto e torna chiuso', () => {
		const aperto = reducer({ pannelloAperto: false, sidebarCompatta: false }, alternaPannello());
		expect(aperto.pannelloAperto).toBe(true);
		expect(reducer(aperto, alternaPannello()).pannelloAperto).toBe(false);
	});

	it('apriPannello e chiudiPannello impostano il valore', () => {
		expect(reducer({ pannelloAperto: false, sidebarCompatta: false }, apriPannello()).pannelloAperto).toBe(true);
		expect(reducer({ pannelloAperto: true, sidebarCompatta: false }, chiudiPannello()).pannelloAperto).toBe(false);
	});
	it('la sidebar si comprime indipendentemente dalla coda', () => {
		const compatta = reducer({ pannelloAperto: true, sidebarCompatta: false }, alternaSidebar());
		expect(compatta).toEqual({ pannelloAperto: true, sidebarCompatta: true });
		expect(reducer(compatta, alternaPannello()).sidebarCompatta).toBe(true);
		expect(reducer(compatta, alternaSidebar()).sidebarCompatta).toBe(false);
	});

});
