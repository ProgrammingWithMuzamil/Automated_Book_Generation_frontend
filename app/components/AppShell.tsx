'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '../lib/auth-context';
import Sidebar from './Sidebar';
import LoadingSpinner from './LoadingSpinner';

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const isPublicPage = pathname === '/login';

  useEffect(() => {
    if (!loading && !isAuthenticated && !isPublicPage) {
      router.replace('/login');
    }
  }, [loading, isAuthenticated, isPublicPage, router]);

  // Always render the login page unstyled
  if (isPublicPage) return <>{children}</>;

  // Show spinner while checking auth
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingSpinner size="lg" message="Loading…" />
      </div>
    );
  }

  // Not authenticated - redirect is in flight
  if (!isAuthenticated) return null;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      {/* Main content offset by sidebar width */}
      <div className="flex-1 ml-64 flex flex-col min-h-screen">
        {/* Top bar */}
        <header className="h-14 bg-white border-b border-gray-200 flex items-center px-6 flex-shrink-0 sticky top-0 z-10">
          <Breadcrumb />
        </header>
        <main className="flex-1 p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

function Breadcrumb() {
  const pathname = usePathname();
  const parts = pathname.split('/').filter(Boolean);

  const labels: Record<string, string> = {
    books: 'Books',
    outline: 'Outline',
    chapters: 'Chapters',
    final: 'Final',
  };

  if (parts.length === 0) return <span className="text-sm font-medium text-gray-900">Dashboard</span>;

  return (
    <nav className="flex items-center gap-2 text-sm">
      <span className="text-gray-400">BookGen</span>
      {parts.map((part, i) => {
        const isUUID = /^[0-9a-f-]{36}$/.test(part);
        const label = isUUID ? '…' : (labels[part] ?? part);
        const isLast = i === parts.length - 1;
        return (
          <span key={i} className="flex items-center gap-2">
            <span className="text-gray-300">/</span>
            <span className={isLast ? 'font-medium text-gray-900' : 'text-gray-500'}>
              {label}
            </span>
          </span>
        );
      })}
    </nav>
  );
}
