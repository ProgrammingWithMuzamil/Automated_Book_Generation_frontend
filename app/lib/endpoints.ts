/**
 * FILE 2 - endpoints.ts
 * ----------------------
 * Single source of truth for every API URL in the application.
 *
 * Rules:
 *   • Static paths are plain strings.
 *   • Dynamic paths are arrow functions that accept an ID and return a string.
 *   • Never hard-code a URL anywhere else - always import from here.
 *
 * Usage:
 *   import { ENDPOINTS } from '@/lib/endpoints';
 *   http.get(ENDPOINTS.BOOKS.DETAIL(id))
 *   http.post(ENDPOINTS.AUTH.LOGIN, payload)
 */

export const ENDPOINTS = {

  // ── Authentication ───────────────────────────────────────────────────────
  AUTH: {
    LOGIN:             '/auth/login/',
    REGISTER:          '/auth/register/',
    REFRESH:           '/auth/refresh/',
    ME:                '/auth/me/',
    FORGOT_PASSWORD:   '/auth/forgot-password/',
    VERIFY_CODE:       '/auth/verify-reset-code/',
    RESET_PASSWORD:    '/auth/reset-password/',
  },

  // ── Books ────────────────────────────────────────────────────────────────
  BOOKS: {
    LIST:              '/books/',
    CREATE:            '/books/',
    CREATE_WORKFLOW:   '/books/create/',
    UPLOAD_EXCEL:      '/books/upload-excel/',
    PROCESS_EXCEL:     '/books/process-excel/',
    DETAIL:            (id: string) => `/books/${id}/`,
    UPDATE:            (id: string) => `/books/${id}/`,

    // Outline actions
    GENERATE_OUTLINE:  '/books/generate-outline/',
    REGENERATE_OUTLINE:'/books/regenerate-outline/',
    APPROVE_OUTLINE:   '/books/approve-outline/',

    // Compile
    COMPILE:           '/books/compile/',
  },

  // ── Chapters ─────────────────────────────────────────────────────────────
  CHAPTERS: {
    DETAIL:            (id: string) => `/chapters/${id}/`,
    UPDATE:            (id: string) => `/chapters/${id}/`,
    GENERATE:          '/chapters/generate/',
    REGENERATE:        '/chapters/regenerate/',
    APPROVE:           '/chapters/approve/',
  },

  // ── Dashboard ────────────────────────────────────────────────────────────
  STATS: {
    DASHBOARD:         '/stats/',
  },

} as const;

// ── AUTH endpoints that bypass the base URL (use AUTH_BASE directly) ───────
// These are used in axios.ts and auth-context.tsx for token operations
export const AUTH_ENDPOINTS = {
  LOGIN:           '/api/auth/login/',
  REGISTER:        '/api/auth/register/',
  REFRESH:         '/api/auth/refresh/',
  FORGOT_PASSWORD: '/api/auth/forgot-password/',
  VERIFY_CODE:     '/api/auth/verify-reset-code/',
  RESET_PASSWORD:  '/api/auth/reset-password/',
} as const;
