import { RouterProvider, useRoute, navigateTo } from '@/lib/router';
import { LandingPage } from '@/pages/LandingPage';
import { TherapistListPage } from '@/pages/TherapistListPage';
import { TherapistDetailPage } from '@/pages/TherapistDetailPage';
import { ClientSignupPage } from '@/pages/ClientSignupPage';
import { ChatPage } from '@/pages/ChatPage';
import { AdminDashboardPage } from '@/pages/AdminDashboardPage';
import { TherapistFormPage } from '@/pages/TherapistFormPage';
import { ProPanelPage } from '@/pages/ProPanelPage';
import { Home, LayoutDashboard, MessageCircle } from 'lucide-react';
import type { ReactNode } from 'react';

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
  if (path === '/admin') return <AdminDashboardPage />;
  if (path === '/admin/terapeutas/novo') return <TherapistFormPage />;
  if (path.startsWith('/admin/terapeutas/')) {
    const id = path.split('/')[3];
    return <TherapistFormPage key={id} />;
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
      </div>
    </RouterProvider>
  );
}

export default App;
