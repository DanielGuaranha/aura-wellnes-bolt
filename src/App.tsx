import { RouterProvider, useRoute, navigateTo } from '@/lib/router';
import { LandingPage } from '@/pages/LandingPage';
import { TherapistListPage } from '@/pages/TherapistListPage';
import { TherapistDetailPage } from '@/pages/TherapistDetailPage';
import { ClientSignupPage } from '@/pages/ClientSignupPage';
import { ChatPage } from '@/pages/ChatPage';
import { AdminDashboardPage } from '@/pages/AdminDashboardPage';
import { TherapistFormPage } from '@/pages/TherapistFormPage';
import { ProPanelPage } from '@/pages/ProPanelPage';
import { LoginPage, useIsAdmin } from '@/pages/LoginPage';
import { Home, LayoutDashboard, MessageCircle, LogOut } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { ReactNode } from 'react';

function AdminGate({ children }: { children: ReactNode }) {
  const isAdmin = useIsAdmin();
  if (isAdmin === null) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center text-primary-600">
        <div className="h-8 w-8 rounded-full border-4 border-primary-200 border-t-primary-600 animate-spin" />
      </div>
    );
  }
  if (!isAdmin) return <LoginPage />;
  return <>{children}</>;
}

function AdminBar() {
  const isAdmin = useIsAdmin();
  if (!isAdmin) return null;
  return (
    <button
      onClick={async () => {
        await supabase.auth.signOut();
        navigateTo('/');
      }}
      className="fixed bottom-20 right-4 z-40 inline-flex items-center gap-2 rounded-full bg-white border border-neutral-200 shadow-lift px-4 py-2.5 text-xs font-semibold text-neutral-600 hover:bg-neutral-50 active:scale-95 transition"
    >
      <LogOut className="h-4 w-4" /> Sair do painel
    </button>
  );
}

function BottomNav() {
  const path = useRoute();
  const items: { to: string; label: string; icon: ReactNode }[] = [
    { to: '/', label: 'Início', icon: <Home className="h-5 w-5" /> },
    { to: '/painel-pro', label: 'Terapeuta', icon: <MessageCircle className="h-5 w-5" /> },
    { to: '/admin', label: 'Admin', icon: <LayoutDashboard className="h-5 w-5" /> },
  ];
  if (path.startsWith('/admin')) return null;
  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 bg-white/90 backdrop-blur border-t border-neutral-200">
      <div className="max-w-6xl mx-auto flex justify-around py-2">
        {items.map((i) => (
          <a
            key={i.to}
            href={`#${i.to}`}
            onClick={(e) => {
              e.preventDefault();
              navigateTo(i.to);
            }}
            className={`flex flex-col items-center gap-0.5 px-6 py-1 text-xs font-medium transition ${
              path === i.to ? 'text-primary-700' : 'text-neutral-400 hover:text-neutral-600'
            }`}
          >
            {i.icon}
            {i.label}
          </a>
        ))}
      </div>
    </nav>
  );
}

function Routes() {
  const path = useRoute();

  if (path === '/' || path === '') return <LandingPage />;
  if (path === '/terapeutas') return <TherapistListPage />;
  if (path.startsWith('/terapeutas/')) return <TherapistDetailPage />;
  if (path === '/cadastro') return <ClientSignupPage />;
  if (path === '/chat') return <ChatPage />;
  if (path === '/admin' || path.startsWith('/admin/')) {
    return (
      <AdminGate>
        {path === '/admin' && <AdminDashboardPage />}
        {path === '/admin/terapeutas/novo' && <TherapistFormPage />}
        {path.startsWith('/admin/terapeutas/') && path !== '/admin/terapeutas/novo' && (
          <TherapistFormPage key={path} />
        )}
      </AdminGate>
    );
  }
  if (path === '/painel-pro') return <ProPanelPage />;
  return <LandingPage />;
}

function App() {
  return (
    <RouterProvider>
      <div className="pb-20">
        <Routes />
        <BottomNav />
        <AdminBar />
      </div>
    </RouterProvider>
  );
}

export default App;
