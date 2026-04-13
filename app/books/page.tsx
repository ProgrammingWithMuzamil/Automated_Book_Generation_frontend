'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { FiPlus, FiDownload, FiBook } from 'react-icons/fi';
import { booksApi } from '../lib/api';
import { formatUtcDate } from '../lib/date';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import type { BookListItem, BookOutputStatus } from '../types';

const STATUS_FILTERS: { label: string; value: BookOutputStatus | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'In Progress', value: 'outline_generating' },
  { label: 'Completed', value: 'completed' },
  { label: 'Failed', value: 'failed' },
];

export default function BooksPage() {
  const [books, setBooks] = useState<BookListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<BookOutputStatus | 'all'>('all');
  const [search, setSearch] = useState('');

  const fetchBooks = useCallback(async () => {
    try {
      const data = await booksApi.list();
      setBooks(data);
    } catch { /* ignore */ }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    fetchBooks();
    const iv = setInterval(fetchBooks, 10000);
    return () => clearInterval(iv);
  }, [fetchBooks]);

  const filtered = books.filter((b) => {
    const matchSearch = b.title.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || b.book_output_status === filter;
    return matchSearch && matchFilter;
  });

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">All Books</h1>
          <p className="text-gray-500 text-sm mt-1">{books.length} book{books.length !== 1 ? 's' : ''} total</p>
        </div>
        <Link
          href="/books/new"
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
        >
          <FiPlus size={18} />
          New Book
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search books…"
          className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        />
        <div className="flex gap-2 flex-wrap">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                filter === f.value
                  ? 'bg-blue-600 text-white'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <LoadingSpinner message="Loading books…" />
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
          <div className="text-5xl mb-2">📭</div>
          <p className="text-gray-500 text-sm mt-3">No books found.</p>
          <Link href="/books/new" className="inline-block mt-3 text-sm text-blue-600 hover:underline">
            Create your first book →
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          {/* Table header */}
          <div className="grid grid-cols-12 gap-4 px-5 py-3 bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wide">
            <div className="col-span-5">Book</div>
            <div className="col-span-2 text-center">Chapters</div>
            <div className="col-span-3">Status</div>
            <div className="col-span-2 text-right">Actions</div>
          </div>

          {/* Rows */}
          <div className="divide-y divide-gray-100">
            {filtered.map((book) => (
              <BookRow key={book.id} book={book} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function BookRow({ book }: { book: BookListItem }) {
  const date = formatUtcDate(book.created_at);

  return (
    <div className="grid grid-cols-12 gap-4 px-5 py-4 hover:bg-gray-50 transition-colors items-center">
      {/* Title */}
      <div className="col-span-5 flex items-center gap-3 min-w-0">
        <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center text-base flex-shrink-0 text-blue-600">
          <FiBook size={18} />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-gray-900 truncate">{book.title}</p>
          <p className="text-xs text-gray-400">{date}</p>
        </div>
      </div>

      {/* Chapter count */}
      <div className="col-span-2 text-center">
        <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-gray-100 text-gray-700 text-xs font-bold">
          {book.chapter_count}
        </span>
      </div>

      {/* Status */}
      <div className="col-span-3">
        <StatusBadge status={book.book_output_status} />
      </div>

      {/* Actions */}
      <div className="col-span-2 flex justify-end gap-2">
        <Link
          href={`/books/${book.id}/outline`}
          className="px-3 py-1.5 text-xs font-medium text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors"
        >
          Open
        </Link>
        {book.book_output_status === 'completed' && (
          <Link
            href={`/books/${book.id}/final`}
            className="px-3 py-1.5 text-xs font-medium text-green-700 border border-green-200 rounded-lg hover:bg-green-50 transition-colors flex items-center gap-1"
          >
            <FiDownload size={14} />
            Download
          </Link>
        )}
      </div>
    </div>
  );
}
