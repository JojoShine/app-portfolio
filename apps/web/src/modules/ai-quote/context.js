import { createContext, useContext } from 'react';
import api from '../../shared/api/api';

export const QuoteContext = createContext(null);
export const useQuote = () => useContext(QuoteContext);
export function read(key, fallback) {
  const value = localStorage.getItem(key);
  return value ? JSON.parse(value) : fallback;
}
export function request(path, data) {
  const key = 'ai-quote.workspace';
  if (!localStorage.getItem(key)) localStorage.setItem(key, crypto.randomUUID());
  return api({
    method: data === undefined ? 'GET' : 'POST', url: '/ai-quote' + path, data,
    networkOnly: true, timeout: 68000, headers: { 'X-Quote-Space': localStorage.getItem(key) },
  });
}
