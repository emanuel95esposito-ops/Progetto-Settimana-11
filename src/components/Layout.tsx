import { Outlet } from 'react-router';
import Sidebar from './Sidebar';

export default function Layout() {
	return (
		<div className="layout">
			<Sidebar />
			<main className="contenuto">
				<Outlet />
			</main>
		</div>
	);
}
