'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { FiBook, FiCheckCircle, FiActivity, FiFileText, FiEdit, FiArrowRight } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { booksApi, statsApi } from './lib/api';
import { useAuth } from './lib/auth-context';
import { formatUtcDate } from './lib/date';
import StatusBadge from './components/StatusBadge';
import LoadingSpinner from './components/LoadingSpinner';
import type { BookListItem } from './types';

interface Stats {
  books: { total: number; completed: number; in_progress: number; pending: number; failed: number; paused: number };
  chapters: { total: number; approved: number };
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentBooks, setRecentBooks] = useState<BookListItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [s, books] = await Promise.all([statsApi.getDashboard(), booksApi.list()]);
      setStats(s);
      setRecentBooks(books.slice(0, 5));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const iv = setInterval(fetchData, 15000);
    return () => clearInterval(iv);
  }, [fetchData]);

  if (loading) return <LoadingSpinner message="Loading dashboard…" />;

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user?.username} 👋</h1>
        <p className="text-gray-500 text-sm mt-1">Here&apos;s an overview of your book generation activity.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={<FiBook size={24} />} label="Total Books"    value={stats?.books.total ?? 0}      color="blue" />
        <StatCard icon={<FiCheckCircle size={24} />} label="Completed"      value={stats?.books.completed ?? 0}  color="green" />
        <StatCard icon={<FiActivity size={24} />} label="In Progress"    value={stats?.books.in_progress ?? 0} color="yellow" />
        <StatCard icon={<FiFileText size={24} />} label="Total Chapters" value={stats?.chapters.total ?? 0}   color="purple" />
      </div>

      {/* Secondary stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MiniStat label="Pending"           value={stats?.books.pending ?? 0} />
        <MiniStat label="Paused"            value={stats?.books.paused ?? 0} />
        <MiniStat label="Failed"            value={stats?.books.failed ?? 0}  textRed />
        <MiniStat label="Chapters Approved" value={stats?.chapters.approved ?? 0} />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link href="/books/new"
          className="flex items-center gap-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl p-5 transition-colors shadow-sm">
          <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center text-white">
            <FiEdit size={24} />
          </div>
          <div>
            <p className="font-semibold text-base">Create New Book</p>
            <p className="text-blue-200 text-sm">Start a new AI-powered book</p>
          </div>
        </Link>
        <Link href="/books"
          className="flex items-center gap-4 bg-white border border-gray-200 hover:bg-gray-50 text-gray-800 rounded-xl p-5 transition-colors shadow-sm">
          <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center text-gray-600">
            <FiBook size={24} />
          </div>
          <div>
            <p className="font-semibold text-base">Browse All Books</p>
            <p className="text-gray-500 text-sm">View and manage your books</p>
          </div>
        </Link>
      </div>

      {/* Recent books */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Recent Books</h2>
          <Link href="/books" className="text-sm text-blue-600 hover:underline font-medium flex items-center gap-1">View all <FiArrowRight size={14} /></Link>
        </div>
        {recentBooks.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-4xl mb-3">📭</div>
            <p className="text-gray-500 text-sm mt-3">No books yet.</p>
            <Link href="/books/new" className="inline-block mt-3 text-sm text-blue-600 hover:underline">
              Create your first book <FiArrowRight size={14} className="inline" />
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {recentBooks.map((book) => (
              <div key={book.id} className="flex items-center justify-between px-5 py-3.5 hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0 text-blue-600">
                    <FiBook size={16} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{book.title}</p>
                    <p className="text-xs text-gray-400">
                      {formatUtcDate(book.created_at)}
                      {book.chapter_count > 0 && ` · ${book.chapter_count} chapters`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0 ml-4">
                  <StatusBadge status={book.book_output_status} />
                  <Link href={`/books/${book.id}/outline`} className="text-xs text-blue-600 hover:underline font-medium flex items-center gap-1">
                    Open <FiArrowRight size={12} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: number; color: 'blue' | 'green' | 'yellow' | 'purple' }) {
  const colors = { blue: 'bg-blue-50 border-blue-100 text-blue-700', green: 'bg-green-50 border-green-100 text-green-700', yellow: 'bg-yellow-50 border-yellow-100 text-yellow-700', purple: 'bg-purple-50 border-purple-100 text-purple-700' };
  return (
    <div className={`rounded-xl border p-5 ${colors[color]}`}>
      <div className="text-2xl mb-2">{icon}</div>
      <p className="text-3xl font-bold">{value}</p>
      <p className="text-sm font-medium mt-1 opacity-75">{label}</p>
    </div>
  );
}

function MiniStat({ label, value, textRed }: { label: string; value: number; textRed?: boolean }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 px-4 py-3 flex items-center justify-between shadow-sm">
      <span className="text-sm text-gray-500">{label}</span>
      <span className={`font-bold text-lg ${textRed && value > 0 ? 'text-red-500' : 'text-gray-900'}`}>{value}</span>
    </div>
  );
}
