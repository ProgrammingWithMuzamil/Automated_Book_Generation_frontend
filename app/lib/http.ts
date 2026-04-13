/**
 * FILE 3 - http.ts
 * ----------------
 * Generic, typed HTTP methods built on top of the configured Axios instance.
 *
 * All methods:
 *   • Are fully typed with TypeScript generics
 *   • Unwrap the Axios response so callers receive the data directly
 *   • Propagate errors from the interceptor (already normalised)
 *
 * Usage:
 *   import { http } from '@/lib/http';
 *   import { ENDPOINTS } from '@/lib/endpoints';
 *
 *   const book  = await http.get<Book>(ENDPOINTS.BOOKS.DETAIL(id));
 *   const book  = await http.post<Book>(ENDPOINTS.BOOKS.CREATE, payload);
 *   const book  = await http.patch<Book>(ENDPOINTS.BOOKS.UPDATE(id), payload);
 *   await        http.delete(ENDPOINTS.BOOKS.DETAIL(id));
 */

import { AxiosRequestConfig } from 'axios';
import axiosInstance from './axios';

// ---------------------------------------------------------------------------
// GET
// ---------------------------------------------------------------------------
async function get<T = unknown>(
  url: string,
  config?: AxiosRequestConfig,
): Promise<T> {
  const response = await axiosInstance.get<T>(url, config);
  return response.data;
}

// ---------------------------------------------------------------------------
// POST
// ---------------------------------------------------------------------------
async function post<T = unknown>(
  url: string,
  data?: unknown,
  config?: AxiosRequestConfig,
): Promise<T> {
  const response = await axiosInstance.post<T>(url, data, config);
  return response.data;
}

// ---------------------------------------------------------------------------
// PUT  (full replacement)
// ---------------------------------------------------------------------------
async function put<T = unknown>(
  url: string,
  data?: unknown,
  config?: AxiosRequestConfig,
): Promise<T> {
  const response = await axiosInstance.put<T>(url, data, config);
  return response.data;
}

// ---------------------------------------------------------------------------
// PATCH  (partial update)
// ---------------------------------------------------------------------------
async function patch<T = unknown>(
  url: string,
  data?: unknown,
  config?: AxiosRequestConfig,
): Promise<T> {
  const response = await axiosInstance.patch<T>(url, data, config);
  return response.data;
}

// ---------------------------------------------------------------------------
// DELETE
// ---------------------------------------------------------------------------
async function del<T = unknown>(
  url: string,
  config?: AxiosRequestConfig,
): Promise<T> {
  const response = await axiosInstance.delete<T>(url, config);
  return response.data;
}

// ---------------------------------------------------------------------------
// Named export object - import as `http`
// ---------------------------------------------------------------------------
export const http = {
  get,
  post,
  put,
  patch,
  delete: del,
} as const;
