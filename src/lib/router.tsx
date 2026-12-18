import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

interface RouterState {
  pathname: string;
  search: string;
  hash: string;
}

interface RouterContextValue extends RouterState {
  navigate: (to: string, options?: { replace?: boolean }) => void;
  goToSection: (sectionId: string) => void;
}

const RouterContext = createContext<RouterContextValue | null>(null);

function normalizePath(raw: string): string {
  if (!raw || raw === '/') return '/';
  const collapsed = (raw.startsWith('/') ? raw : `/${raw}`).replace(/\/{2,}/g, '/');
  return collapsed.length > 1 ? collapsed.replace(/\/+$/, '') || '/' : '/';
}

function readLocation(): RouterState {
  const hash = window.location.hash || '';
  if (hash.startsWith('#/')) {
    const clean = hash.slice(1);
    const [pathPart, searchPart = ''] = clean.split('?');
    return {
      pathname: normalizePath(pathPart),
      search: searchPart ? `?${searchPart}` : '',
      hash: '',
    };
  }
  return {
    pathname: normalizePath(window.location.pathname),
    search: window.location.search || '',
    hash,
  };
}

export function RouterProvider({ children }: { children: React.ReactNode }) {
  const [loc, setLoc] = useState<RouterState>(() => readLocation());

  useEffect(() => {
    const onPop = () => setLoc(readLocation());
    window.addEventListener('popstate', onPop);
    window.addEventListener('hashchange', onPop);
    return () => {
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('hashchange', onPop);
    };
  }, []);

  const navigate = useCallback((to: string, options?: { replace?: boolean }) => {
    const [beforeHash, hashPart = ''] = to.split('#');
    const [pathPart, searchPart = ''] = beforeHash.split('?');
    const nextPath = normalizePath(pathPart || '/');
    const nextSearch = searchPart ? `?${searchPart}` : '';
    const nextHash = hashPart ? `#${hashPart}` : '';
    const fullUrl = `${nextPath}${nextSearch}${nextHash}`;

    if (options?.replace) {
      window.history.replaceState(null, '', fullUrl);
    } else {
      window.history.pushState(null, '', fullUrl);
    }
    setLoc({ pathname: nextPath, search: nextSearch, hash: nextHash });

    if (hashPart) {
      requestAnimationFrame(() => {
        const el = document.getElementById(hashPart);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, []);

  const goToSection = useCallback(
    (sectionId: string) => {
      const current = readLocation();
      if (current.pathname === '/') {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          window.history.replaceState(null, '', `/#${sectionId}`);
          return;
        }
      }
      navigate(`/#${sectionId}`);
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    },
    [navigate],
  );

  return (
    <RouterContext.Provider value={{ ...loc, navigate, goToSection }}>
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter(): RouterContextValue {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error('useRouter must be used inside RouterProvider');
  return ctx;
}

interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  to: string;
}

export function Link({ to, onClick, children, ...rest }: LinkProps) {
  const { navigate } = useRouter();
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onClick) onClick(e);
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.altKey ||
      e.ctrlKey ||
      e.shiftKey ||
      rest.target === '_blank'
    ) {
      return;
    }
    e.preventDefault();
    navigate(to);
  };
  return (
    <a href={to} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
