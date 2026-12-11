import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export default function AlertMessage({ type = 'info', message, onClose }) {
  if (!message) return null;

  const styles = {
    success: { bg: '#eef8eb', border: '#b2deb1', text: '#23591f', icon: <CheckCircle2 size={18} /> },
    error: { bg: '#fdf2f2', border: '#f8b4b4', text: '#9b1c1c', icon: <AlertCircle size={18} /> },
    info: { bg: '#f0f7ff', border: '#b8daff', text: '#1e429f', icon: <Info size={18} /> }
  }[type] || { bg: '#f0f7ff', border: '#b8daff', text: '#1e429f', icon: <Info size={18} /> };

  return (
    <div style={{
      backgroundColor: styles.bg,
      border: `1px solid ${styles.border}`,
      color: styles.text,
      padding: '12px 18px',
      borderRadius: 'var(--radius-sm)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: '18px',
      fontSize: '0.92rem',
      fontWeight: 500,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        {styles.icon}
        <span>{message}</span>
      </div>
      {onClose && (
        <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: styles.text }}>
          <X size={16} />
        </button>
      )}
    </div>
  );
}
