import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { IconAlertCircle, IconCheck, IconX } from '../components/common/Icons';
import './Toast.css';

const ToastContext = createContext(null);
const AUTO_HIDE_MS = 4500;
const MAX_TOASTS = 4;

let toastId = 0;

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const lastRef = useRef({ type: '', message: '', at: 0 });

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const push = useCallback((type, message) => {
    const text = typeof message === 'string' ? message.trim() : '';
    if (!text) return;

    const now = Date.now();
    if (
      lastRef.current.type === type &&
      lastRef.current.message === text &&
      now - lastRef.current.at < 1200
    ) {
      return;
    }
    lastRef.current = { type, message: text, at: now };

    const id = ++toastId;
    setToasts((prev) => [{ id, type, message: text }, ...prev].slice(0, MAX_TOASTS));
  }, []);

  useEffect(() => {
    const onExpired = () => {
      push('warning', 'Your session has expired. Please sign in again.');
    };
    window.addEventListener('brito_auth_expired', onExpired);
    return () => window.removeEventListener('brito_auth_expired', onExpired);
  }, [push]);

  const value = {
    push,
    success: (message) => push('success', message),
    error: (message) => push('error', message),
    warning: (message) => push('warning', message),
    info: (message) => push('info', message),
    dismiss,
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-viewport" aria-live="polite" aria-relevant="additions">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
};

const ToastItem = ({ toast, onDismiss }) => {
  useEffect(() => {
    const timer = window.setTimeout(() => onDismiss(toast.id), AUTO_HIDE_MS);
    return () => window.clearTimeout(timer);
  }, [toast.id, onDismiss]);

  const icon =
    toast.type === 'success' ? (
      <IconCheck size={18} />
    ) : (
      <IconAlertCircle size={18} />
    );

  return (
    <div className={`toast-item toast-${toast.type}`} role="status">
      <span className="toast-icon" aria-hidden="true">
        {icon}
      </span>
      <p className="toast-message">{toast.message}</p>
      <button
        type="button"
        className="toast-close"
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss notification"
      >
        <IconX size={14} />
      </button>
    </div>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
