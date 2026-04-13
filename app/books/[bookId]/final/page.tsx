'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { booksApi, chaptersApi } from '../../../lib/api';
import StatusBadge from '../../../components/StatusBadge';
import LoadingSpinner from '../../../components/LoadingSpinner';
import MarkdownOutline from '../../../components/MarkdownOutline';
import type { Book, Chapter, FinalReviewStatus } from '../../../types';

type OverviewTone = 'blue' | 'green' | 'purple' | 'yellow' | 'gray';

export default function FinalPage() {
  const { bookId } = useParams<{ bookId: string }>();

  const [book, setBook] = useState<Book | null>(null);
  const [selectedChapterId, setSelectedChapterId] = useState<string | null>(null);
  const [selectedChapter, setSelectedChapter] = useState<Chapter | null>(null);
  const [chapterLoading, setChapterLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [finalNotes, setFinalNotes] = useState('');
  const [finalStatus, setFinalStatus] = useState<FinalReviewStatus>('no_notes_needed');

  const fetchBook = useCallback(async () => {
    try {
      const data = await booksApi.get(bookId);
      setBook(data);
      if (data.final_review_notes) setFinalNotes(data.final_review_notes);
      if (data.final_review_notes_status) setFinalStatus(data.final_review_notes_status);

      if (data.chapters.length > 0) {
        const currentSelectionExists = data.chapters.some((chapter) => chapter.id === selectedChapterId);
        if (!selectedChapterId || !currentSelectionExists) {
          setSelectedChapterId(data.chapters[0].id);
        }
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to load book');
    } finally {
      setLoading(false);
    }
  }, [bookId, selectedChapterId]);

  const fetchSelectedChapter = useCallback(async (chapterId: string) => {
    setChapterLoading(true);
    try {
      const chapter = await chaptersApi.get(chapterId);
      setSelectedChapter(chapter);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to load chapter');
    } finally {
      setChapterLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBook();
    const intervalId = setInterval(fetchBook, 5000);
    return () => clearInterval(intervalId);
  }, [fetchBook]);

  useEffect(() => {
    if (!selectedChapterId) {
      setSelectedChapter(null);
      return;
    }
    fetchSelectedChapter(selectedChapterId);
  }, [selectedChapterId, fetchSelectedChapter]);

  const handleCompile = async () => {
    setActionLoading(true);
    try {
      await booksApi.compile({
        book_id: bookId,
        final_review_notes: finalNotes,
        final_review_notes_status: finalStatus,
      });
      toast.success('Compilation started.');
      fetchBook();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Compilation failed');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading output overview..." />;
  if (!book) return <p className="text-sm text-red-600">Book not found.</p>;

  const approvedCount = book.chapters.filter((chapter) => chapter.is_approved).length;
  const allApproved = book.chapters.length > 0 && approvedCount === book.chapters.length;
  const isCompiling = book.book_output_status === 'compiling';
  const isCompleted = book.book_output_status === 'completed';

  const statusCards: Array<{ label: string; value: string; tone: OverviewTone }> = [
    {
      label: 'Outline Status',
      value: book.outline ? 'Available' : 'Pending',
      tone: book.outline ? 'green' : 'yellow',
    },
    {
      label: 'Chapter Progress',
      value: `${approvedCount}/${book.chapters.length}`,
      tone: approvedCount === book.chapters.length && book.chapters.length > 0 ? 'green' : 'blue',
    },
    {
      label: 'Compilation',
      value: isCompleted ? 'Completed' : isCompiling ? 'Processing' : 'Waiting',
      tone: isCompleted ? 'green' : isCompiling ? 'purple' : 'gray',
    },
    {
      label: 'Output File',
      value: book.output_file_url ? 'Ready' : 'Not Ready',
      tone: book.output_file_url ? 'green' : 'gray',
    },
  ];

  return (
    <div className="space-y-6">
      <nav className="flex items-center gap-2 text-sm text-gray-400 flex-wrap">
        <Link href="/" className="hover:text-gray-600">Dashboard</Link>
        <span>/</span>
        <Link href="/books" className="hover:text-gray-600">Books</Link>
        <span>/</span>
        <Link href={`/books/${bookId}/outline`} className="hover:text-gray-600 truncate max-w-xs">{book.title}</Link>
        <span>/</span>
        <span className="text-gray-700">Output Overview</span>
      </nav>

      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{book.title}</h1>
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <StatusBadge status={book.book_output_status} />
            <StatusBadge status={book.status_outline_notes} />
            <span className="text-xs text-gray-500">
              {approvedCount}/{book.chapters.length} chapters approved
            </span>
          </div>
        </div>

        {isCompleted && book.output_file_url && (
          <a
            href={book.output_file_url}
            download
            className="inline-flex items-center rounded-xl bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 transition-colors"
          >
            Download Compiled Book
          </a>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {statusCards.map((card) => (
          <OverviewCard key={card.label} label={card.label} value={card.value} tone={card.tone} />
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <section className="xl:col-span-2 bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-gray-400">Generated Outline</p>
              <h2 className="text-lg font-semibold text-gray-900 mt-1">Outline Viewer</h2>
            </div>
            <StatusBadge status={book.book_output_status} />
          </div>

          {book.outline ? (
            <MarkdownOutline content={book.outline} />
          ) : (
            <p className="text-sm text-gray-400">Outline is not available yet.</p>
          )}
        </section>

        <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-gray-400">Final Output Status</p>
            <h2 className="text-lg font-semibold text-gray-900 mt-1">Compilation Control</h2>
          </div>

          {isCompleted ? (
            <div className="rounded-xl border border-green-200 bg-green-50 p-4">
              <p className="text-sm font-semibold text-green-800">Compiled book is ready.</p>
              <p className="text-sm text-green-700 mt-1">
                The final document has been generated and is available for download.
              </p>
            </div>
          ) : isCompiling ? (
            <div className="rounded-xl border border-purple-200 bg-purple-50 p-4">
              <p className="text-sm font-semibold text-purple-800">Compilation in progress.</p>
              <p className="text-sm text-purple-700 mt-1">
                The backend is building the final document now.
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
              <p className="text-sm font-semibold text-gray-800">Compilation has not started.</p>
              <p className="text-sm text-gray-600 mt-1">
                Review chapter approval and submit the final compilation request below.
              </p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Final Review Status</label>
            <select
              value={finalStatus}
              onChange={(event) => setFinalStatus(event.target.value as FinalReviewStatus)}
              className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="no_notes_needed">No notes needed</option>
              <option value="yes">Notes provided</option>
              <option value="no">Not ready</option>
            </select>
          </div>

          {finalStatus !== 'no' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Final Review Notes</label>
              <textarea
                value={finalNotes}
                onChange={(event) => setFinalNotes(event.target.value)}
                rows={4}
                placeholder="Optional final review guidance."
                className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>
          )}

          {!allApproved && (
            <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-3 text-sm text-yellow-800">
              All chapters must be approved before compilation can start.
            </div>
          )}

          <button
            onClick={handleCompile}
            disabled={actionLoading || isCompiling || finalStatus === 'no' || !allApproved}
            className="w-full rounded-xl bg-purple-600 text-white py-2.5 text-sm font-semibold hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {actionLoading || isCompiling ? 'Compiling...' : 'Compile Final Book'}
          </button>
        </section>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <section className="xl:col-span-1 bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
          <div className="mb-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-gray-400">Chapter Summaries</p>
            <h2 className="text-lg font-semibold text-gray-900 mt-1">Chapter List</h2>
          </div>

          {book.chapters.length === 0 ? (
            <p className="text-sm text-gray-400">No chapters generated yet.</p>
          ) : (
            <div className="space-y-3">
              {book.chapters.map((chapter) => {
                const selected = chapter.id === selectedChapterId;
                return (
                  <button
                    key={chapter.id}
                    onClick={() => setSelectedChapterId(chapter.id)}
                    className={`w-full text-left rounded-xl border px-4 py-3 transition-colors ${
                      selected
                        ? 'border-blue-300 bg-blue-50'
                        : 'border-gray-200 hover:border-blue-200 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-gray-900">
                        Chapter {chapter.chapter_number}: {chapter.title || `Chapter ${chapter.chapter_number}`}
                      </p>
                      <StatusBadge status={chapter.status} />
                    </div>
                    <p className="text-sm text-gray-600 mt-2 whitespace-pre-wrap">
                      {chapter.summary || 'Summary not available yet.'}
                    </p>
                    <div className="mt-3">
                      <Link
                        href={`/books/${bookId}/chapters/${chapter.id}`}
                        className="text-sm font-medium text-blue-600 hover:text-blue-800"
                        onClick={(event) => event.stopPropagation()}
                      >
                        Open full chapter view
                      </Link>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        <section className="xl:col-span-2 bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
          <div className="mb-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-gray-400">Chapter Content</p>
            <h2 className="text-lg font-semibold text-gray-900 mt-1">
              {selectedChapter
                ? `Chapter ${selectedChapter.chapter_number}: ${selectedChapter.title}`
                : 'Select a chapter'}
            </h2>
          </div>

          {chapterLoading ? (
            <LoadingSpinner message="Loading chapter content..." />
          ) : selectedChapter ? (
            <div className="space-y-5">
              <div className="flex items-center gap-2 flex-wrap">
                <StatusBadge status={selectedChapter.status} />
                <StatusBadge status={selectedChapter.chapter_notes_status} />
              </div>

              <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2">Summary</p>
                <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                  {selectedChapter.summary || 'Summary not available.'}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2">Content</p>
                <div className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                  {selectedChapter.content || 'Content is not available yet.'}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-400">Select a chapter to inspect its summary and content.</p>
          )}
        </section>
      </div>
    </div>
  );
}

function OverviewCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: OverviewTone;
}) {
  const styles = {
    blue: 'bg-blue-50 border-blue-200 text-blue-800',
    green: 'bg-green-50 border-green-200 text-green-800',
    purple: 'bg-purple-50 border-purple-200 text-purple-800',
    yellow: 'bg-yellow-50 border-yellow-200 text-yellow-800',
    gray: 'bg-gray-50 border-gray-200 text-gray-800',
  };

  return (
    <div className={`rounded-2xl border px-4 py-4 ${styles[tone]}`}>
      <p className="text-xs uppercase tracking-wide opacity-70">{label}</p>
      <p className="text-lg font-semibold mt-2">{value}</p>
    </div>
  );
}
