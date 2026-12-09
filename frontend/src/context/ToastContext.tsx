'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

const ToastContext = createContext<((message: string) => void) | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState('');
  const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const showToast = useCallback((text: string) => {
    setMessage(text);
    clearTimeout(timeout.current);
    timeout.current = setTimeout(() => setMessage(''), 4000);
  }, []);

  useEffect(() => () => clearTimeout(timeout.current), []);

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      <div className="toast" role="status" aria-live="polite">{message}</div>
    </ToastContext.Provider>
  );
}

export function useToast(): (message: string) => void {
  const showToast = useContext(ToastContext);
  if (!showToast) throw new Error('useToast requires ToastProvider.');
  return showToast;
}
