import { Suspense } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import ErrorBoundary from './ErrorBoundary';
import Nav from './Nav';
import Footer from './Footer';
import ScrollToTop from './ScrollToTop';
import Seo from './Seo';
import PageChange from './PageChange';
import Rise from './Rise';

export default function Layout() {
  const { pathname } = useLocation();
  return (
    <div className="relative text-on-background font-body-md min-h-screen flex flex-col">
      <Seo />
      <ScrollToTop />
      <a
        href="#main"
        className="skip-link bg-primary text-on-primary font-label-bold text-label-bold px-5 py-3 rounded-br-xl"
      >
        Skip to content
      </a>
      <Nav />
      <main id="main" tabIndex={-1} className="flex-grow">
        {/* Pages other than Home are lazy chunks (see App.tsx). The fallback is
            null on purpose: React Router wraps navigation in a transition, so
            the current page stays on screen until the next chunk is ready, and
            on first load the server-rendered HTML is already in place. */}
        {/* One broken page keeps its menu and footer. The boundary in App.tsx is for when this layout itself breaks. */}
        <ErrorBoundary at={pathname}>
          <Suspense fallback={null}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
      <PageChange />
      <Rise />
    </div>
  );
}
