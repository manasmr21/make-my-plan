'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

type ToastMessage = string | { title: string; message: string };
type ShowToast = (message: ToastMessage) => void;

const ToastContext = createContext<ShowToast | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<ToastMessage>('');
  const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const showToast = useCallback<ShowToast>((next) => {
    setMessage(next);
    clearTimeout(timeout.current);
    timeout.current = setTimeout(() => setMessage(''), typeof next === 'string' ? 4000 : 6000);
  }, []);

  useEffect(() => () => clearTimeout(timeout.current), []);

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      <div className="toast" data-success={typeof message !== 'string'} role="status" aria-live="polite" aria-atomic="true">
        {typeof message === 'string' ? message : (
          <>
            <span className="toast-check" aria-hidden="true">✓</span>
            <div><strong>{message.title}</strong>{message.message}</div>
          </>
        )}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ShowToast {
  const showToast = useContext(ToastContext);
  if (!showToast) throw new Error('useToast requires ToastProvider.');
  return showToast;
}
