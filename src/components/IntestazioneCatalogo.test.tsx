import { render, screen, fireEvent, cleanup, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import IntestazioneCatalogo from './IntestazioneCatalogo';
afterEach(cleanup);
it('Brani e selezionato nella Home e cambia con la pagina del catalogo', () => {
	render(<MemoryRouter><IntestazioneCatalogo titolo="Musica" /></MemoryRouter>);
	const nav = within(screen.getByRole('navigation', { name: 'Esplora musica' }));
	expect(nav.getByRole('link', { name: 'Brani' })).toHaveAttribute('aria-current', 'page');
	fireEvent.click(nav.getByRole('link', { name: 'Artisti' }));
	expect(nav.getByRole('link', { name: 'Artisti' })).toHaveAttribute('aria-current', 'page');
	expect(nav.getByRole('link', { name: 'Brani' })).not.toHaveAttribute('aria-current');
	fireEvent.click(nav.getByRole('link', { name: 'Album' }));
	expect(nav.getByRole('link', { name: 'Album' })).toHaveAttribute('aria-current', 'page');
});
