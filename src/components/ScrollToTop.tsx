import { useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

function scrollWindowToTopImmediate() {
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
}

export function ScrollToTop() {
  const { pathname, search, hash } = useLocation();
  const navigationType = useNavigationType();
  const prevPathnameRef = useRef(pathname);

  useLayoutEffect(() => {
    const pathnameChanged = prevPathnameRef.current !== pathname;
    prevPathnameRef.current = pathname;

    // Keep smooth anchor navigation working after React commits the DOM
    if (hash) {
      const targetId = decodeURIComponent(hash.slice(1));
      const scrollToTarget = () => {
        const target = document.getElementById(targetId);
        if (!target) return false;
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return true;
      };

      if (!scrollToTarget()) {
        const timer = window.setTimeout(scrollToTarget, 150);
        return () => window.clearTimeout(timer);
      }
      return;
    }

    // Preserve browser Back/Forward scroll restoration when navigating history
    if (navigationType === 'POP') {
      return;
    }

    // Reset immediately to top on route pathname changes or push-based tab/search navigation
    if (pathnameChanged || navigationType === 'PUSH') {
      scrollWindowToTopImmediate();
    }
  }, [pathname, search, hash, navigationType]);

  return null;
}
