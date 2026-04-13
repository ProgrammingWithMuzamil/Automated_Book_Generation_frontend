'use client';

import { useMemo, useState } from 'react';
import type { DragEvent, FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { booksApi } from '../../lib/api';
import StatusBadge from '../../components/StatusBadge';
import type {
  BookListItem,
  ExcelInvalidRow,
  ExcelUploadPreview,
  InputWorkflowState,
} from '../../types';

const WORKFLOW_STEPS: InputWorkflowState[] = [
  'idle',
  'file_uploaded',
  'parsing',
  'validated',
  'processing_started',
  'waiting_for_outline',
  'waiting_for_chapters',
  'completed',
];

const STATE_LABELS: Record<InputWorkflowState, string> = {
  idle: 'Idle',
  file_uploaded: 'File Uploaded',
  parsing: 'Parsing',
  validated: 'Validated',
  processing_started: 'Processing Started',
  waiting_for_outline: 'Waiting for Outline',
  waiting_for_chapters: 'Waiting for Chapters',
  completed: 'Completed',
};

const STATE_STYLES: Record<InputWorkflowState, string> = {
  idle: 'bg-gray-100 text-gray-700 border-gray-200',
  file_uploaded: 'bg-sky-100 text-sky-700 border-sky-200',
  parsing: 'bg-blue-100 text-blue-700 border-blue-200',
  validated: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  processing_started: 'bg-indigo-100 text-indigo-700 border-indigo-200',
  waiting_for_outline: 'bg-amber-100 text-amber-800 border-amber-200',
  waiting_for_chapters: 'bg-purple-100 text-purple-700 border-purple-200',
  completed: 'bg-green-100 text-green-700 border-green-200',
};

function formatRowErrors(row: ExcelInvalidRow) {
  return Object.entries(row.errors)
    .map(([field, messages]) => `${field}: ${messages.join(', ')}`)
    .join(' | ');
}

export default function NewBookPage() {
  const router = useRouter();

  const [workflowState, setWorkflowState] = useState<InputWorkflowState>('idle');

  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [manualLoading, setManualLoading] = useState(false);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [processLoading, setProcessLoading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [preview, setPreview] = useState<ExcelUploadPreview | null>(null);
  const [createdBooks, setCreatedBooks] = useState<BookListItem[]>([]);

  const canProcessPreview = (preview?.valid_rows.length ?? 0) > 0 && !processLoading;
  const validRowsCount = preview?.valid_rows_count ?? 0;
  const invalidRowsCount = preview?.invalid_rows_count ?? 0;

  const progressIndex = WORKFLOW_STEPS.indexOf(workflowState);
  const stateDescription = useMemo(() => {
    switch (workflowState) {
      case 'idle':
        return 'Choose manual entry or upload a spreadsheet to begin.';
      case 'file_uploaded':
        return 'The file is attached and ready to be parsed.';
      case 'parsing':
        return 'The backend is extracting rows and checking the spreadsheet format.';
      case 'validated':
        return 'Valid rows are ready for workflow processing.';
      case 'processing_started':
        return 'Book records are being created and the workflow is being triggered.';
      case 'waiting_for_outline':
        return 'Input has been accepted and outline generation is in progress.';
      case 'waiting_for_chapters':
        return 'Outline work is done and the system is waiting for chapter progression.';
      case 'completed':
        return 'The input workflow is complete and the final output is available.';
    }
  }, [workflowState]);

  const resetUploadState = () => {
    setPreview(null);
    setCreatedBooks([]);
    setUploadProgress(0);
  };

  const handleManualSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!title.trim() || !notes.trim()) {
      toast.error('Title and outline notes are required.');
      return;
    }

    setManualLoading(true);
    setWorkflowState('validated');

    try {
      setWorkflowState('processing_started');
      const response = await booksApi.createWorkflow({
        title: title.trim(),
        notes_on_outline_before: notes.trim(),
      });
      setWorkflowState(response.input_state);
      toast.success('Book created and outline generation started.');
      router.push(`/books/${response.book.id}/outline`);
    } catch (error) {
      setWorkflowState('idle');
      toast.error(error instanceof Error ? error.message : 'Failed to start workflow');
    } finally {
      setManualLoading(false);
    }
  };

  const handleFileSelection = (file: File | null) => {
    if (!file) return;

    const lowerName = file.name.toLowerCase();
    if (!lowerName.endsWith('.xlsx') && !lowerName.endsWith('.csv')) {
      toast.error('Unsupported file format. Use .xlsx or .csv.');
      return;
    }

    setSelectedFile(file);
    resetUploadState();
    setWorkflowState('file_uploaded');
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);
    handleFileSelection(event.dataTransfer.files?.[0] ?? null);
  };

  const handleUploadPreview = async () => {
    if (!selectedFile) {
      toast.error('Choose a spreadsheet first.');
      return;
    }

    setUploadLoading(true);
    setWorkflowState('parsing');

    try {
      const response = await booksApi.uploadExcel(selectedFile, setUploadProgress);
      setPreview(response);
      setWorkflowState(response.input_state);
      toast.success(
        `Parsed ${response.total_rows} row${response.total_rows === 1 ? '' : 's'}.`,
      );
    } catch (error) {
      setWorkflowState('file_uploaded');
      toast.error(error instanceof Error ? error.message : 'Failed to parse spreadsheet');
    } finally {
      setUploadLoading(false);
    }
  };

  const handleProcessExcel = async () => {
    if (!preview || preview.valid_rows.length === 0) {
      toast.error('There are no valid rows to process.');
      return;
    }

    setProcessLoading(true);
    setWorkflowState('processing_started');

    try {
      const response = await booksApi.processExcel({ rows: preview.valid_rows });
      setCreatedBooks(response.created_books);
      setWorkflowState(response.input_state);
      toast.success(`${response.created_count} workflow(s) started.`);
    } catch (error) {
      setWorkflowState('validated');
      toast.error(error instanceof Error ? error.message : 'Failed to process rows');
    } finally {
      setProcessLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 text-sm text-gray-400 mb-3">
          <Link href="/" className="hover:text-gray-600">Dashboard</Link>
          <span>/</span>
          <Link href="/books" className="hover:text-gray-600">Books</Link>
          <span>/</span>
          <span className="text-gray-700">New Workflow Input</span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Input Workflow</h1>
        <p className="text-sm text-gray-500 mt-1">
          Start a book with manual input or batch-create books from a spreadsheet.
        </p>
      </div>

      <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-4">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Input State</p>
            <h2 className="text-lg font-semibold text-gray-900 mt-1">{STATE_LABELS[workflowState]}</h2>
            <p className="text-sm text-gray-500 mt-1">{stateDescription}</p>
          </div>
          <span
            className={`inline-flex items-center px-3 py-1 rounded-full border text-sm font-medium ${STATE_STYLES[workflowState]}`}
          >
            {STATE_LABELS[workflowState]}
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-8 gap-2">
          {WORKFLOW_STEPS.map((step, index) => {
            const active = index === progressIndex;
            const complete = index < progressIndex;
            return (
              <div
                key={step}
                className={`rounded-xl border px-3 py-2 text-xs font-medium ${
                  complete
                    ? 'bg-green-50 border-green-200 text-green-700'
                    : active
                      ? 'bg-blue-50 border-blue-200 text-blue-700'
                      : 'bg-gray-50 border-gray-200 text-gray-400'
                }`}
              >
                {complete ? 'Done' : active ? 'Now' : 'Later'}: {STATE_LABELS[step]}
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
          <div className="mb-5">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Option A</p>
            <h2 className="text-lg font-semibold text-gray-900 mt-1">Manual Input</h2>
            <p className="text-sm text-gray-500 mt-1">
              Enter a title and initial outline notes, then the workflow starts automatically.
            </p>
          </div>

          <form onSubmit={handleManualSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="The Future of Responsible AI"
                className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Notes on Outline Before <span className="text-red-500">*</span>
              </label>
              <textarea
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                rows={8}
                placeholder="Describe the audience, tone, structure, and non-negotiable topics."
                className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                required
              />
            </div>

            <button
              type="submit"
              disabled={manualLoading}
              className="w-full rounded-xl bg-blue-600 text-white py-2.5 text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {manualLoading ? 'Starting Workflow...' : 'Create Book and Start Workflow'}
            </button>
          </form>
        </section>

        <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-4">
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Option B</p>
            <h2 className="text-lg font-semibold text-gray-900 mt-1">Spreadsheet Upload</h2>
            <p className="text-sm text-gray-500 mt-1">
              Upload a CSV or XLSX file with columns: <code>title</code>, <code>notes_on_outline_before</code>, and optional <code>optional_tags</code>.
            </p>
          </div>

          <label
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={`block rounded-2xl border-2 border-dashed p-6 text-center transition-colors cursor-pointer ${
              dragging
                ? 'border-blue-400 bg-blue-50'
                : 'border-gray-300 bg-gray-50 hover:border-blue-300 hover:bg-blue-50/50'
            }`}
          >
            <input
              type="file"
              accept=".xlsx,.csv"
              className="hidden"
              onChange={(event) => handleFileSelection(event.target.files?.[0] ?? null)}
            />
            <p className="text-sm font-medium text-gray-700">
              Drag and drop a spreadsheet here, or click to choose a file.
            </p>
            <p className="text-xs text-gray-500 mt-2">Supported formats: .xlsx and .csv</p>
          </label>

          {selectedFile && (
            <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
              <p className="text-sm font-medium text-gray-800">{selectedFile.name}</p>
              <p className="text-xs text-gray-500 mt-1">
                {(selectedFile.size / 1024).toFixed(1)} KB
              </p>
            </div>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleUploadPreview}
              disabled={!selectedFile || uploadLoading}
              className="flex-1 rounded-xl bg-slate-900 text-white py-2.5 text-sm font-semibold hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {uploadLoading ? 'Parsing File...' : 'Parse and Validate File'}
            </button>
            <button
              type="button"
              onClick={handleProcessExcel}
              disabled={!canProcessPreview}
              className="flex-1 rounded-xl bg-emerald-600 text-white py-2.5 text-sm font-semibold hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {processLoading ? 'Starting Workflows...' : 'Process Valid Rows'}
            </button>
          </div>

          {(uploadLoading || uploadProgress > 0) && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-gray-500">
                <span>Upload progress</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                <div
                  className="h-full bg-blue-500 transition-all"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {preview && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <MetricCard label="Total Rows" value={preview.total_rows} />
                <MetricCard label="Valid Rows" value={validRowsCount} accent="green" />
                <MetricCard label="Invalid Rows" value={invalidRowsCount} accent="red" />
              </div>

              {preview.valid_rows.length > 0 && (
                <div className="rounded-xl border border-green-200 bg-green-50 p-4">
                  <p className="text-sm font-semibold text-green-800">Valid rows ready for processing</p>
                  <div className="mt-3 space-y-2">
                    {preview.valid_rows.slice(0, 5).map((row) => (
                      <div key={row.row_number} className="flex items-start justify-between gap-3 text-sm">
                        <div>
                          <p className="font-medium text-green-900">Row {row.row_number}: {row.title}</p>
                          <p className="text-green-700 line-clamp-2">{row.notes_on_outline_before}</p>
                        </div>
                        {row.optional_tags && (
                          <span className="rounded-full bg-white px-2 py-1 text-xs text-green-700 border border-green-200">
                            {row.optional_tags}
                          </span>
                        )}
                      </div>
                    ))}
                    {preview.valid_rows.length > 5 && (
                      <p className="text-xs text-green-700">
                        {preview.valid_rows.length - 5} additional valid row(s) hidden.
                      </p>
                    )}
                  </div>
                </div>
              )}

              {preview.invalid_rows.length > 0 && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                  <p className="text-sm font-semibold text-red-800">Rejected rows</p>
                  <div className="mt-3 space-y-2">
                    {preview.invalid_rows.map((row) => (
                      <div key={row.row_number} className="rounded-lg border border-red-200 bg-white px-3 py-2">
                        <p className="text-sm font-medium text-red-900">Row {row.row_number}</p>
                        <p className="text-xs text-red-700 mt-1">{formatRowErrors(row)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {createdBooks.length > 0 && (
        <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Workflow Output</p>
              <h2 className="text-lg font-semibold text-gray-900 mt-1">Created Books</h2>
            </div>
            <span className="text-sm text-gray-500">{createdBooks.length} workflow(s) running</span>
          </div>

          <div className="space-y-3">
            {createdBooks.map((book) => (
              <div key={book.id} className="rounded-xl border border-gray-200 px-4 py-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-gray-900">{book.title}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    Outline workflow started. Chapters will remain at zero until later stages.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={book.book_output_status} />
                  <Link
                    href={`/books/${book.id}/outline`}
                    className="text-sm font-medium text-blue-600 hover:text-blue-800"
                  >
                    Open
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function MetricCard({
  label,
  value,
  accent = 'gray',
}: {
  label: string;
  value: number;
  accent?: 'gray' | 'green' | 'red';
}) {
  const styles = {
    gray: 'bg-gray-50 border-gray-200 text-gray-900',
    green: 'bg-green-50 border-green-200 text-green-800',
    red: 'bg-red-50 border-red-200 text-red-800',
  };

  return (
    <div className={`rounded-xl border px-4 py-3 ${styles[accent]}`}>
      <p className="text-xs uppercase tracking-wide opacity-70">{label}</p>
      <p className="text-2xl font-bold mt-1">{value}</p>
    </div>
  );
}
