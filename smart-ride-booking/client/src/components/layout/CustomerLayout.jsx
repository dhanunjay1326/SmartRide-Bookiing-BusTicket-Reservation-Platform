import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '../navbar/Navbar.jsx';
import Footer from '../footer/Footer.jsx';

export default function CustomerLayout() {
  const { pathname } = useLocation();
  const fullWidth = pathname === '/checkout' || pathname.includes('/seats') || pathname.includes('/booking/');
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <div className={fullWidth ? '' : ''}>
          <Outlet />
        </div>
      </main>
      <Footer />
    </div>
  );
}
