'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { FiArrowRight, FiZap, FiFileText, FiCheck } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { booksApi, chaptersApi } from '../../../lib/api';
import StatusBadge from '../../../components/StatusBadge';
import LoadingSpinner from '../../../components/LoadingSpinner';
import type { Book, ChapterListItem } from '../../../types';

export default function ChaptersPage() {
  const { bookId } = useParams<{ bookId: string }>();
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [chapterNumber, setChapterNumber] = useState(1);
  const [chapterTitle, setChapterTitle] = useState('');

  const fetchBook = useCallback(async () => {
    try {
      const data = await booksApi.get(bookId);
      setBook(data);
      if (data.chapters.length > 0) setChapterNumber(data.chapters.length + 1);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load book');
    } finally {
      setLoading(false);
    }
  }, [bookId]);

  useEffect(() => {
    fetchBook();
    const iv = setInterval(fetchBook, 8000);
    return () => clearInterval(iv);
  }, [fetchBook]);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      await chaptersApi.generate({
        book_id: bookId,
        chapter_number: chapterNumber,
        chapter_title: chapterTitle || `Chapter ${chapterNumber}`,
      });
      toast.success(`Chapter ${chapterNumber} generation started!`);
      setChapterTitle('');
      setTimeout(fetchBook, 2000);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to generate chapter');
    } finally {
      setGenerating(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading…" />;
  if (!book) return <p className="text-red-600 text-sm">Book not found.</p>;

  const outlineChapterCount = book.outline_chapter_count ?? 0;
  const allApproved = book.chapters.length > 0 && book.chapters.every(c => c.is_approved);
  const chapterNumberInvalid = outlineChapterCount > 0 && chapterNumber > outlineChapterCount;
  const canGenerate = book.can_generate_chapters && !generating && !chapterNumberInvalid;

  return (
    <div className="space-y-5 max-w-7xl">
      <nav className="flex items-center gap-2 text-sm text-gray-400">
        <Link href="/" className="hover:text-gray-600">Dashboard</Link>
        <span>/</span>
        <Link href="/books" className="hover:text-gray-600">Books</Link>
        <span>/</span>
        <Link href={`/books/${bookId}/outline`} className="hover:text-gray-600 truncate max-w-xs">{book.title}</Link>
        <span>/</span>
        <span className="text-gray-700">Chapters</span>
      </nav>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">{book.title}</h1>
          <div className="flex gap-2 mt-1.5">
            <StatusBadge status={book.book_output_status} />
            <span className="text-xs text-gray-400 self-center">{book.chapters.length} chapters</span>
          </div>
        </div>
        {allApproved && (
          <Link href={`/books/${bookId}/final`}
            className="px-4 py-2 bg-purple-600 text-white text-sm font-medium rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2">
            Compile Book <FiArrowRight size={16} />
          </Link>
        )}
      </div>

      {!book.can_generate_chapters && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg px-4 py-3 text-sm text-yellow-800">
          Outline must be approved first.{' '}
          <Link href={`/books/${bookId}/outline`} className="underline font-medium">Go to Outline →</Link>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 space-y-3">
          {book.chapters.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-10 text-center">
              <div className="text-4xl mb-3"><FiFileText size={40} className="mx-auto text-gray-400" /></div>
              <p className="text-gray-500 text-sm">No chapters yet. Generate your first chapter.</p>
            </div>
          ) : (
            book.chapters.map((ch) => (
              <ChapterCard key={ch.id} chapter={ch} bookId={bookId} onRefresh={fetchBook} />
            ))
          )}
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">Generate Chapter</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Chapter Number</label>
                <input type="number" min={1} max={outlineChapterCount || undefined} value={chapterNumber} onChange={(e) => setChapterNumber(+e.target.value)}
                  disabled={!book.can_generate_chapters}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50" />
                {outlineChapterCount > 0 && (
                  <p className="text-xs text-gray-500 mt-1">
                    Outline suggests {outlineChapterCount} chapter{outlineChapterCount !== 1 ? 's' : ''}.
                  </p>
                )}
                {chapterNumberInvalid && (
                  <p className="text-xs text-red-600 mt-1">
                    Chapter number must be between 1 and {outlineChapterCount}.
                  </p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Title (optional)</label>
                <input type="text" value={chapterTitle} onChange={(e) => setChapterTitle(e.target.value)}
                  placeholder={`Chapter ${chapterNumber}`} disabled={!book.can_generate_chapters}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50" />
              </div>
              <button onClick={handleGenerate} disabled={!canGenerate}
                className="w-full py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2">
                <FiZap size={16} />
                {generating ? 'Generating…' : 'Generate Chapter'}
              </button>
              {outlineChapterCount > 0 && book.chapters.length >= outlineChapterCount && (
                <p className="text-xs text-gray-500 mt-2">
                  All outline chapters are already generated. Approve or review existing chapters before creating more.
                </p>
              )}
            </div>
          </div>

          {book.chapters.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">Progress</h3>
              <div className="space-y-2 mb-3">
                {book.chapters.map((ch) => (
                  <div key={ch.id} className="flex items-center justify-between text-xs">
                    <span className="text-gray-600 truncate mr-2">Ch.{ch.chapter_number} – {ch.title || '…'}</span>
                    <StatusBadge status={ch.status} />
                  </div>
                ))}
              </div>
              <div className="flex justify-between text-xs text-gray-400 mb-1">
                <span>Approved</span>
                <span>{book.chapters.filter(c => c.is_approved).length}/{book.chapters.length}</span>
              </div>
              <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-green-500 rounded-full transition-all"
                  style={{ width: `${(book.chapters.filter(c => c.is_approved).length / book.chapters.length) * 100}%` }} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ChapterCard({ chapter, bookId, onRefresh }: { chapter: ChapterListItem; bookId: string; onRefresh: () => void }) {
  const [approving, setApproving] = useState(false);

  const handleApprove = async () => {
    setApproving(true);
    try {
      await chaptersApi.approve({ chapter_id: chapter.id });
      toast.success(`Chapter ${chapter.chapter_number} approved!`);
      onRefresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to approve');
    } finally {
      setApproving(false);
    }
  };

  return (
    <div className={`bg-white rounded-xl border shadow-sm p-4 transition-all ${chapter.is_approved ? 'border-green-200 bg-green-50/30' : 'border-gray-200'}`}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-sm font-bold flex-shrink-0 ${chapter.is_approved ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
            {chapter.is_approved ? <FiCheck size={16} /> : chapter.chapter_number}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-900 truncate">
              {chapter.title || `Chapter ${chapter.chapter_number}`}
            </p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <StatusBadge status={chapter.status} />
              {chapter.chapter_notes_status !== 'no' && <StatusBadge status={chapter.chapter_notes_status} />}
            </div>
          </div>
        </div>
        <div className="flex gap-2 flex-shrink-0">
          <Link href={`/books/${bookId}/chapters/${chapter.id}`}
            className="px-3 py-1.5 text-xs font-medium text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors">
            Review
          </Link>
          {chapter.status === 'ready' && !chapter.is_approved && (
            <button onClick={handleApprove} disabled={approving}
              className="px-3 py-1.5 text-xs font-medium text-green-700 border border-green-200 rounded-lg hover:bg-green-50 disabled:opacity-50 transition-colors">
              {approving ? '…' : 'Approve'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
