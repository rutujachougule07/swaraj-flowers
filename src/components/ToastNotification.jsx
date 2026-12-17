import React from 'react';
import { useApp } from '../context/AppContext';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

export const ToastNotification = () => {
  const { toast } = useApp();

  if (!toast) return null;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '2rem',
        right: '2rem',
        zIndex: 9999,
        background: 'var(--text-main)',
        color: 'var(--bg-main)',
        padding: '0.85rem 1.4rem',
        borderRadius: 'var(--radius-pill)',
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
        fontSize: '0.88rem',
        letterSpacing: '0.02em',
        border: '1px solid var(--accent-gold)',
        animation: 'slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
      }}
    >
      {toast.type === 'error' ? (
        <AlertCircle size={18} color="#d32f2f" />
      ) : toast.type === 'info' ? (
        <Info size={18} color="var(--accent-gold)" />
      ) : (
        <CheckCircle2 size={18} color="var(--accent-gold)" />
      )}
      <span>{toast.message}</span>
    </div>
  );
};
