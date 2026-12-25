import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

export default function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const first = useRef(true);

  useEffect(() => {
    // A hash means the visitor followed a nav sub-tab to a section anchor.
    // Wait a frame so the target section is mounted after a route change,
    // then let its `scroll-mt` clear the sticky header.
    if (hash) {
      const id = hash.slice(1);
      // Opening a link straight to a section: jump there, and again once the
      // photos have loaded. A smooth scroll gets cancelled while a page loads.
      const loading = first.current;
      const go = () => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: loading || 'travel' in document.documentElement.dataset ? 'instant' : 'smooth' });
        else window.scrollTo(0, 0);
      };
      const raf = requestAnimationFrame(go);
      const again = loading ? setTimeout(() => { go(); first.current = false; }, 350) : 0;
      if (loading) window.addEventListener('load', go, { once: true });
      return () => { cancelAnimationFrame(raf); clearTimeout(again); window.removeEventListener('load', go); };
    }
    first.current = false;
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}
