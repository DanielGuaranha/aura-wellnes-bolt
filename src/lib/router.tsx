import { type ReactNode, createContext, useContext, useEffect, useState } from 'react';

// Roteador mínimo sem dependências externas: navegação por hash,
// compatível com celular e hospedagem estática.

interface RouterCtx {
  path: string;
  navigate: (to: string) => void;
}

const Ctx = createContext<RouterCtx>({ path: '/', navigate: () => {} });

function currentPath(): string {
  const h = window.location.hash.replace(/^#/, '');
  return h === '' ? '/' : h;
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [path, setPath] = useState(currentPath);

  useEffect(() => {
    const onHash = () => {
      setPath(currentPath());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigate = (to: string) => {
    if (to === currentPath()) return;
    window.location.hash = to;
  };

  return <Ctx.Provider value={{ path, navigate }}>{children}</Ctx.Provider>;
}

export function useRouter() {
  return useContext(Ctx);
}

export function useRoute(): string {
  return useContext(Ctx).path;
}

export function navigateTo(to: string) {
  window.location.hash = to;
}

export function useParams(): Record<string, string> {
  const path = useRoute();
  const parts = path.split('/').filter(Boolean);
  return { id: parts[1] ?? '' };
}

interface LinkProps {
  to: string;
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}

export function Link({ to, children, className, onClick }: LinkProps) {
  return (
    <a
      href={`#${to}`}
      className={className}
      onClick={(e) => {
        e.preventDefault();
        navigateTo(to);
        onClick?.();
      }}
    >
      {children}
    </a>
  );
}
