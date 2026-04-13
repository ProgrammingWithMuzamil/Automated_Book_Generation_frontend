'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { FiArrowRight, FiZap, FiCheck, FiRefreshCw, FiFileText } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { booksApi } from '../../../lib/api';
import StatusBadge from '../../../components/StatusBadge';
import LoadingSpinner from '../../../components/LoadingSpinner';
import MarkdownOutline from '../../../components/MarkdownOutline';
import type { Book } from '../../../types';

export default function OutlinePage() {
  const { bookId } = useParams<{ bookId: string }>();
  const router = useRouter();

  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [afterNotes, setAfterNotes] = useState('');

  const fetchBook = useCallback(async () => {
    try {
      const data = await booksApi.get(bookId);
      setBook(data);
      if (data.notes_on_outline_after && !afterNotes) {
        setAfterNotes(data.notes_on_outline_after);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load book');
    } finally {
      setLoading(false);
    }
  }, [bookId, afterNotes]);

  useEffect(() => {
    fetchBook();
    const intervalId = setInterval(fetchBook, 5000);
    return () => clearInterval(intervalId);
  }, [fetchBook]);

  const run = async (fn: () => Promise<void>, successMsg?: string) => {
    setActionLoading(true);
    try {
      await fn();
      await fetchBook();
      if (successMsg) {
        toast.success(successMsg);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Action failed');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading book..." />;
  }

  if (!book) {
    return <p className="text-red-600 text-sm">Book not found.</p>;
  }

  const isGenerating = book.book_output_status === 'outline_generating';
  const hasOutline = !!book.outline;
  const isApproved = book.can_generate_chapters;

  return (
    <div className="space-y-5 max-w-7xl">
      <nav className="flex items-center gap-2 text-sm text-gray-400">
        <Link href="/" className="hover:text-gray-600">Dashboard</Link>
        <span>/</span>
        <Link href="/books" className="hover:text-gray-600">Books</Link>
        <span>/</span>
        <span className="text-gray-700 font-medium truncate max-w-xs">{book.title}</span>
        <span>/</span>
        <span className="text-gray-700">Outline</span>
      </nav>

      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900">{book.title}</h1>
          <div className="flex items-center gap-2 mt-1.5">
            <StatusBadge status={book.book_output_status} />
            <StatusBadge status={book.status_outline_notes} />
          </div>
        </div>
        {isApproved && (
          <Link
            href={`/books/${bookId}/chapters`}
            className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
          >
            Chapters <FiArrowRight size={16} />
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">Initial Notes</h2>
            <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
              {book.notes_on_outline_before}
            </p>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Generated Outline</h2>
              {isApproved && (
                <span className="text-xs text-green-600 font-semibold bg-green-50 px-2 py-1 rounded-full">
                  Approved
                </span>
              )}
            </div>

            {hasOutline ? (
              <MarkdownOutline content={book.outline} />
            ) : isGenerating ? (
              <LoadingSpinner message="Generating outline... Please wait." />
            ) : (
              <div className="text-center py-10 text-gray-400">
                <div className="text-3xl mb-2">
                  <FiFileText size={32} className="mx-auto" />
                </div>
                <p className="text-sm">No outline yet. Click Generate to start.</p>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-3">
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Actions</h2>

            {!hasOutline ? (
              <button
                onClick={() => run(() => booksApi.generateOutline({ book_id: bookId }).then(() => {}), 'Outline generation started!')}
                disabled={actionLoading || isGenerating}
                className="w-full py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
              >
                <FiZap size={16} />
                {actionLoading ? 'Starting...' : 'Generate Outline'}
              </button>
            ) : (
              <>
                {!isApproved && (
                  <button
                    onClick={() => run(() => booksApi.approveOutline({ book_id: bookId }).then(() => {}), 'Outline approved!')}
                    disabled={actionLoading}
                    className="w-full py-2.5 bg-green-600 text-white text-sm font-semibold rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
                  >
                    <FiCheck size={16} />
                    {actionLoading ? '...' : 'Approve Outline'}
                  </button>
                )}

                {isApproved && (
                  <button
                    onClick={() => router.push(`/books/${bookId}/chapters`)}
                    className="w-full py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                  >
                    Start Generating Chapters <FiArrowRight size={16} />
                  </button>
                )}

                {!isApproved && (
                  <>
                    <hr className="border-gray-100" />
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">
                        Editor Notes (for regeneration)
                      </label>
                      <textarea
                        value={afterNotes}
                        onChange={(e) => setAfterNotes(e.target.value)}
                        placeholder="What should change in the outline?"
                        rows={4}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                      />
                    </div>
                    <button
                      onClick={() => run(
                        () => booksApi.regenerateOutline({ book_id: bookId, notes_on_outline_after: afterNotes }).then(() => {}),
                        'Outline regeneration started!',
                      )}
                      disabled={actionLoading || isGenerating || !afterNotes.trim()}
                      className="w-full py-2.5 bg-orange-500 text-white text-sm font-semibold rounded-lg hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                    >
                      <FiRefreshCw size={16} />
                      {actionLoading ? '...' : 'Regenerate with Notes'}
                    </button>
                  </>
                )}
              </>
            )}
          </div>

          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
            <p className="text-xs font-semibold text-blue-700 uppercase tracking-wide mb-2">Workflow</p>
            <ol className="text-xs text-blue-700 space-y-1.5">
              {[
                { done: hasOutline, text: 'Generate outline' },
                { done: isApproved, text: 'Review and approve' },
                { done: false, text: 'Generate chapters' },
              ].map((step, index) => (
                <li key={index} className={`flex items-center gap-2 ${step.done ? 'opacity-50' : ''}`}>
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                      step.done ? 'bg-green-500 text-white' : 'bg-blue-200 text-blue-700'
                    }`}
                  >
                    {step.done ? 'OK' : index + 1}
                  </span>
                  <span className={step.done ? 'line-through' : ''}>{step.text}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
