import { createSlice } from '@reduxjs/toolkit';

interface UiState {
	pannelloAperto: boolean;
	sidebarCompatta: boolean;
}

// Aperto da 768 px in su, quando la coda ha spazio accanto al player. matchMedia puo' mancare (test, ambienti senza finestra).
const apertoDiDefault = () =>
	typeof window !== 'undefined' &&
	typeof window.matchMedia === 'function' &&
	window.matchMedia('(min-width: 768px)').matches;

// Non e' persistito: a ogni avvio dipende dalla larghezza dello schermo.
// Sta in Redux perche' footer e player devono leggerlo.
const uiSlice = createSlice({
	name: 'ui',
	initialState: (): UiState => ({ pannelloAperto: apertoDiDefault(), sidebarCompatta: false }),
	reducers: {
		alternaSidebar: (state) => { state.sidebarCompatta = !state.sidebarCompatta; },
		apriPannello: (state) => {
			state.pannelloAperto = true;
		},
		chiudiPannello: (state) => {
			state.pannelloAperto = false;
		},
		alternaPannello: (state) => {
			state.pannelloAperto = !state.pannelloAperto;
		},
	},
});

export const { apriPannello, chiudiPannello, alternaPannello, alternaSidebar } = uiSlice.actions;
export default uiSlice.reducer;
