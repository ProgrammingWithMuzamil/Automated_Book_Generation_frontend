/**
 * api.ts - Business API layer
 * ----------------------------
 * Composes the three infrastructure files:
 *   axios.ts     → configured Axios instance (interceptors, auth)
 *   endpoints.ts → every URL constant
 *   http.ts      → generic get / post / patch / delete
 *
 * Each exported object (authApi, booksApi, chaptersApi, statsApi) maps
 * one-to-one with a backend resource. Callers never import axios directly.
 */

import axios, { type AxiosProgressEvent } from 'axios';
import { http } from './http';
import { ENDPOINTS, AUTH_ENDPOINTS } from './endpoints';
import { AUTH_BASE } from './axios';
import type {
  Book, BookListItem, Chapter,
  CreateBookPayload,
  ManualCreateWorkflowResponse,
  GenerateOutlinePayload, RegenerateOutlinePayload, ApproveOutlinePayload,
  GenerateChapterPayload, RegenerateChapterPayload, ApproveChapterPayload,
  CompileBookPayload, UpdateBookPayload, TaskResponse,
  ExcelUploadPreview, ProcessExcelPayload, ProcessExcelResponse,
} from '../types';

// ── Token helpers ─────────────────────────────────────────────────────────
const storage = {
  setTokens: (access: string, refresh: string) => {
    localStorage.setItem('access_token', access);
    localStorage.setItem('refresh_token', refresh);
  },
  clearTokens: () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  },
  hasToken: () =>
    typeof window !== 'undefined' && !!localStorage.getItem('access_token'),
};

// ── Auth API ──────────────────────────────────────────────────────────────
export const authApi = {
  /**
   * Sign in with username + password.
   * Stores tokens and returns the raw response (includes user info).
   */
  login: async (username: string, password: string) => {
    const data = await axios.post<{ access: string; refresh: string }>(
      `${AUTH_BASE}${AUTH_ENDPOINTS.LOGIN}`,
      { username, password },
    );
    storage.setTokens(data.data.access, data.data.refresh);
    return data.data;
  },

  /** Register new account - automatically logs the user in. */
  register: async (username: string, password: string, email: string) => {
    const data = await axios.post<{
      access: string;
      refresh: string;
      user: { id: number; username: string; email: string };
    }>(`${AUTH_BASE}${AUTH_ENDPOINTS.REGISTER}`, { username, password, email });
    storage.setTokens(data.data.access, data.data.refresh);
    return data.data;
  },

  /** Current authenticated user profile. */
  me: () => http.get<{ id: number; username: string; email: string; is_staff: boolean }>(
    ENDPOINTS.AUTH.ME,
  ),

  logout: () => storage.clearTokens(),
  isLoggedIn: () => storage.hasToken(),
};

// ── Stats API ─────────────────────────────────────────────────────────────
export const statsApi = {
  getDashboard: () =>
    http.get<{
      books: {
        total: number; completed: number; in_progress: number;
        pending: number; failed: number; paused: number;
      };
      chapters: { total: number; approved: number };
    }>(ENDPOINTS.STATS.DASHBOARD),
};

// ── Books API ─────────────────────────────────────────────────────────────
export const booksApi = {
  /** GET /api/books/ */
  list: () =>
    http.get<BookListItem[]>(ENDPOINTS.BOOKS.LIST),

  /** GET /api/books/:id/ */
  get: (id: string) =>
    http.get<Book>(ENDPOINTS.BOOKS.DETAIL(id)),

  /** POST /api/books/ */
  create: (payload: CreateBookPayload) =>
    http.post<Book>(ENDPOINTS.BOOKS.CREATE, payload),

  /** POST /api/books/create/ */
  createWorkflow: (payload: CreateBookPayload) =>
    http.post<ManualCreateWorkflowResponse>(ENDPOINTS.BOOKS.CREATE_WORKFLOW, payload),

  /** POST /api/books/upload-excel/ */
  uploadExcel: (
    file: File,
    onProgress?: (progress: number) => void,
  ) => {
    const formData = new FormData();
    formData.append('file', file);
    return http.post<ExcelUploadPreview>(
      ENDPOINTS.BOOKS.UPLOAD_EXCEL,
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (event: AxiosProgressEvent) => {
          if (!onProgress || !event.total) return;
          onProgress(Math.round((event.loaded / event.total) * 100));
        },
      },
    );
  },

  /** POST /api/books/process-excel/ */
  processExcel: (payload: ProcessExcelPayload) =>
    http.post<ProcessExcelResponse>(ENDPOINTS.BOOKS.PROCESS_EXCEL, payload),

  /** PATCH /api/books/:id/ */
  update: (id: string, payload: UpdateBookPayload) =>
    http.patch<Book>(ENDPOINTS.BOOKS.UPDATE(id), payload),

  /** POST /api/books/generate-outline/ */
  generateOutline: (payload: GenerateOutlinePayload) =>
    http.post<TaskResponse>(ENDPOINTS.BOOKS.GENERATE_OUTLINE, payload),

  /** POST /api/books/regenerate-outline/ */
  regenerateOutline: (payload: RegenerateOutlinePayload) =>
    http.post<TaskResponse>(ENDPOINTS.BOOKS.REGENERATE_OUTLINE, payload),

  /** POST /api/books/approve-outline/ */
  approveOutline: (payload: ApproveOutlinePayload) =>
    http.post<Book>(ENDPOINTS.BOOKS.APPROVE_OUTLINE, payload),

  /** POST /api/books/compile/ */
  compile: (payload: CompileBookPayload) =>
    http.post<TaskResponse>(ENDPOINTS.BOOKS.COMPILE, payload),
};

// ── Chapters API ──────────────────────────────────────────────────────────
export const chaptersApi = {
  /** GET /api/chapters/:id/ */
  get: (id: string) =>
    http.get<Chapter>(ENDPOINTS.CHAPTERS.DETAIL(id)),

  /** PATCH /api/chapters/:id/ */
  update: (
    id: string,
    payload: Partial<Pick<Chapter, 'chapter_notes' | 'chapter_notes_status' | 'title'>>,
  ) => http.patch<Chapter>(ENDPOINTS.CHAPTERS.UPDATE(id), payload),

  /** POST /api/chapters/generate/ */
  generate: (payload: GenerateChapterPayload) =>
    http.post<TaskResponse>(ENDPOINTS.CHAPTERS.GENERATE, payload),

  /** POST /api/chapters/regenerate/ */
  regenerate: (payload: RegenerateChapterPayload) =>
    http.post<TaskResponse>(ENDPOINTS.CHAPTERS.REGENERATE, payload),

  /** POST /api/chapters/approve/ */
  approve: (payload: ApproveChapterPayload) =>
    http.post<Chapter>(ENDPOINTS.CHAPTERS.APPROVE, payload),
};
