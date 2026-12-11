import React from 'react';

export default function LoadingSpinner({ text = 'Loading baby products...' }) {
  return (
    <div style={{ textAlign: 'center', padding: '60px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{
        width: '46px',
        height: '46px',
        border: '4px solid var(--border-color)',
        borderTop: '4px solid var(--secondary-dark)',
        borderRadius: '50%',
        animation: 'spin 0.9s linear infinite',
        marginBottom: '16px'
      }} />
      <div style={{ color: 'var(--text-muted)', fontSize: '0.95rem', fontWeight: 600 }}>{text}</div>
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
