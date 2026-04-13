'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { FiBook, FiList, FiCheck, FiRefreshCw, FiArrowLeft } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { chaptersApi } from '../../../../lib/api';
import StatusBadge from '../../../../components/StatusBadge';
import LoadingSpinner from '../../../../components/LoadingSpinner';
import type { Chapter } from '../../../../types';

export default function ChapterDetailPage() {
  const { bookId, chapterId } = useParams<{ bookId: string; chapterId: string }>();

  const [chapter, setChapter] = useState<Chapter | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [notes, setNotes] = useState('');
  const [tab, setTab] = useState<'content' | 'summary'>('content');

  const fetchChapter = useCallback(async () => {
    try {
      const data = await chaptersApi.get(chapterId);
      setChapter(data);
      if (data.chapter_notes && !notes) setNotes(data.chapter_notes);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load chapter');
    } finally {
      setLoading(false);
    }
  }, [chapterId, notes]);

  useEffect(() => {
    fetchChapter();
    const iv = setInterval(() => {
      chaptersApi.get(chapterId).then(c => {
        setChapter(c);
        if (c.status !== 'generating') clearInterval(iv);
      }).catch(() => {});
    }, 5000);
    return () => clearInterval(iv);
  }, [fetchChapter, chapterId]);

  const run = async (fn: () => Promise<void>, successMsg: string) => {
    setActionLoading(true);
    try {
      await fn();
      await fetchChapter();
      toast.success(successMsg);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Action failed');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading chapter…" />;
  if (!chapter) return <p className="text-red-600 text-sm">Chapter not found.</p>;

  const isGenerating = chapter.status === 'generating';
  const isApproved = chapter.is_approved;

  return (
    <div className="space-y-5 max-w-7xl">
      <nav className="flex items-center gap-2 text-sm text-gray-400 flex-wrap">
        <Link href="/" className="hover:text-gray-600">Dashboard</Link>
        <span>/</span>
        <Link href="/books" className="hover:text-gray-600">Books</Link>
        <span>/</span>
        <Link href={`/books/${bookId}/outline`} className="hover:text-gray-600">Book</Link>
        <span>/</span>
        <Link href={`/books/${bookId}/chapters`} className="hover:text-gray-600">Chapters</Link>
        <span>/</span>
        <span className="text-gray-700">Chapter {chapter.chapter_number}</span>
      </nav>

      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-0.5">Chapter {chapter.chapter_number}</p>
          <h1 className="text-xl font-bold text-gray-900">{chapter.title}</h1>
          <div className="flex items-center gap-2 mt-1.5">
            <StatusBadge status={chapter.status} />
            {chapter.chapter_notes_status !== 'no' && <StatusBadge status={chapter.chapter_notes_status} />}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col">
          <div className="flex border-b border-gray-200 px-1">
            {(['content', 'summary'] as const).map((t) => (
              <button key={t} onClick={() => setTab(t)}
                className={`px-4 py-3 text-sm font-medium transition-colors flex items-center gap-2 ${tab === t ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}>
                {t === 'content' ? <><FiBook size={16} />Content</> : <><FiList size={16} />Summary</>}
              </button>
            ))}
          </div>
          <div className="flex-1 p-6 min-h-96">
            {isGenerating ? (
              <LoadingSpinner message="Generating chapter… This may take a minute." />
            ) : tab === 'content' ? (
              chapter.content
                ? <div className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{chapter.content}</div>
                : <p className="text-gray-400 text-sm text-center py-10">No content yet.</p>
            ) : (
              chapter.summary
                ? <p className="text-sm text-gray-600 leading-relaxed">{chapter.summary}</p>
                : <p className="text-gray-400 text-sm text-center py-10">No summary yet.</p>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-3">
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Review</h2>

            {isApproved ? (
              <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-center">
                <p className="text-sm font-semibold text-green-700 flex items-center justify-center gap-2"><FiCheck size={16} />Chapter Approved</p>
              </div>
            ) : (
              chapter.status === 'ready' && (
                <button onClick={() => run(
                  () => chaptersApi.approve({ chapter_id: chapterId }).then(() => {}),
                  'Chapter approved!'
                )} disabled={actionLoading}
                  className="w-full py-2.5 bg-green-600 text-white text-sm font-semibold rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2">
                  <FiCheck size={16} />
                  Approve Chapter
                </button>
              )
            )}

            {!isApproved && (
              <>
                <hr className="border-gray-100" />
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Editor Notes</label>
                  <textarea value={notes} onChange={(e) => setNotes(e.target.value)}
                    placeholder="What needs to change in this chapter?" rows={5}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
                </div>
                <button onClick={() => run(
                  () => chaptersApi.regenerate({ chapter_id: chapterId, chapter_notes: notes }).then(() => {}),
                  'Regeneration started!'
                )} disabled={actionLoading || isGenerating || !notes.trim()}
                  className="w-full py-2.5 bg-orange-500 text-white text-sm font-semibold rounded-lg hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2">
                  <FiRefreshCw size={16} />
                  Regenerate with Notes
                </button>
              </>
            )}
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
            <Link href={`/books/${bookId}/chapters`}
              className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800 font-medium">
              <FiArrowLeft size={16} />
              All Chapters
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
