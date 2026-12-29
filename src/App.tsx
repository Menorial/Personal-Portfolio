import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom';
import NavBar from './components/NavBar';
import HomePage from './pages/HomePage';
import WorksPage from './pages/WorksPage';
import WorkDetailPage from './pages/WorkDetailPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import NotFoundPage from './pages/NotFoundPage';

function Layout() {
  const { pathname } = useLocation();
  return (
    <>
      <NavBar />
      <div key={pathname} className={pathname === '/' ? undefined : 'page-enter'}>
        <Outlet />
      </div>
      <ScrollRestoration />
    </>
  );
}

export const routes = [{
  path: '/',
  element: <Layout />,
  children: [
    { index: true, element: <HomePage /> },
    { path: 'work', element: <WorksPage /> },
    { path: 'work/:id', element: <WorkDetailPage /> },
    { path: 'about', element: <AboutPage /> },
    { path: 'contact', element: <ContactPage /> },
    { path: '*', element: <NotFoundPage /> },
  ],
}];
