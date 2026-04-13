// TypeScript types for the Automated Book Generation System

export type OutlineNotesStatus = 'yes' | 'no' | 'no_notes_needed';
export type FinalReviewStatus = 'yes' | 'no' | 'no_notes_needed';
export type BookOutputStatus =
  | 'pending'
  | 'outline_generating'
  | 'outline_ready'
  | 'outline_approved'
  | 'chapters_in_progress'
  | 'chapters_complete'
  | 'compiling'
  | 'completed'
  | 'paused'
  | 'failed';

export type ChapterNotesStatus = 'yes' | 'no' | 'no_notes_needed';
export type ChapterStatus = 'pending' | 'generating' | 'ready' | 'approved' | 'failed';

export interface ChapterListItem {
  id: string;
  chapter_number: number;
  title: string;
  summary: string;
  chapter_notes_status: ChapterNotesStatus;
  status: ChapterStatus;
  is_approved: boolean;
  created_at: string;
}

export interface Chapter extends ChapterListItem {
  book: string;
  content: string;
  summary: string;
  chapter_notes: string;
  updated_at: string;
}

export interface BookListItem {
  id: string;
  title: string;
  book_output_status: BookOutputStatus;
  status_outline_notes: OutlineNotesStatus;
  chapter_count: number;
  created_at: string;
  updated_at: string;
}

export interface Book extends BookListItem {
  notes_on_outline_before: string;
  outline: string;
  notes_on_outline_after: string;
  final_review_notes: string;
  final_review_notes_status: FinalReviewStatus;
  output_file_url: string | null;
  can_generate_chapters: boolean;
  outline_chapter_count: number;
  can_compile: boolean;
  chapters: ChapterListItem[];
}

// API request payloads
export interface CreateBookPayload {
  title: string;
  notes_on_outline_before: string;
}

export interface ManualCreateWorkflowResponse {
  input_state: InputWorkflowState;
  detail: string;
  book: Book;
}

export interface GenerateOutlinePayload {
  book_id: string;
}

export interface RegenerateOutlinePayload {
  book_id: string;
  notes_on_outline_after: string;
}

export interface ApproveOutlinePayload {
  book_id: string;
}

export interface GenerateChapterPayload {
  book_id: string;
  chapter_number: number;
  chapter_title?: string;
}

export interface RegenerateChapterPayload {
  chapter_id: string;
  chapter_notes: string;
}

export interface ApproveChapterPayload {
  chapter_id: string;
}

export interface CompileBookPayload {
  book_id: string;
  final_review_notes?: string;
  final_review_notes_status: FinalReviewStatus;
}

export interface UpdateBookPayload {
  status_outline_notes?: OutlineNotesStatus;
  notes_on_outline_after?: string;
  final_review_notes?: string;
  final_review_notes_status?: FinalReviewStatus;
}

export interface ApiResponse<T> {
  data: T;
  status: number;
}

export interface TaskResponse {
  detail: string;
  book_id?: string;
  chapter_id?: string;
  chapter_number?: number;
}

export type InputWorkflowState =
  | 'idle'
  | 'file_uploaded'
  | 'parsing'
  | 'validated'
  | 'processing_started'
  | 'waiting_for_outline'
  | 'waiting_for_chapters'
  | 'completed';

export interface ExcelUploadRow {
  row_number: number;
  title: string;
  notes_on_outline_before: string;
  optional_tags?: string;
}

export interface ExcelInvalidRow {
  row_number: number;
  values: ExcelUploadRow;
  errors: Record<string, string[]>;
}

export interface ExcelUploadPreview {
  input_state: InputWorkflowState;
  detail: string;
  file_name: string;
  total_rows: number;
  valid_rows_count: number;
  invalid_rows_count: number;
  valid_rows: ExcelUploadRow[];
  invalid_rows: ExcelInvalidRow[];
}

export interface ProcessExcelPayload {
  rows: ExcelUploadRow[];
}

export interface ProcessExcelResponse {
  input_state: InputWorkflowState;
  detail: string;
  created_count: number;
  created_books: BookListItem[];
}
