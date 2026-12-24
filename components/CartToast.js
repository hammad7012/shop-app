'use client'

import { useEffect, useState } from 'react'

// One toast only: a new addition updates it and restarts the timer
export default function CartToast({ toast, total, onView }) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!toast) return
    setVisible(true)
    const timer = setTimeout(() => setVisible(false), 3000)
    return () => clearTimeout(timer)
  }, [toast])

  return (
    <div
      role="status"
      style={{
        position: 'fixed',
        top: 76,
        left: 16,
        right: 16,
        zIndex: 800,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none', // only the toast itself takes taps
      }}
    >
      <style>{`
        @keyframes toast-tick { from { transform: scale(0.4) } 70% { transform: scale(1.15) } to { transform: scale(1) } }
        @media (prefers-reduced-motion: reduce) { .toast-tick { animation: none !important } }
      `}</style>

      <div
        className="motion-reduce:transition-none!"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          pointerEvents: 'auto',
          padding: '10px 12px 10px 14px',
          borderRadius: 999,
          background: '#24492f',
          color: '#fff',
          border: '1px solid #f3dfa8',
          boxShadow: '0 10px 30px rgba(36,73,47,0.3)',
          opacity: visible ? 1 : 0,
          visibility: visible ? 'visible' : 'hidden',
          transform: visible ? 'translateY(0)' : 'translateY(-12px)',
          transition: 'opacity 0.25s, transform 0.25s, visibility 0.25s',
        }}
      >
        {toast && (
          <>
            <span
              key={toast.id} // replays the tick on every addition
              className="toast-tick"
              aria-hidden="true"
              style={{
                flex: '0 0 auto',
                width: 30,
                height: 30,
                borderRadius: '50%',
                background: '#f3dfa8',
                color: '#24492f',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                animation: 'toast-tick 0.35s ease-out',
              }}
            >
              ✓
            </span>
            <span>
              <strong style={{ display: 'block', fontSize: 15 }}>
                Added to cart successfully!
              </strong>
              <span style={{ display: 'block', fontSize: 13, color: '#e8efe4' }}>
                <span style={{ textTransform: 'capitalize' }}>{toast.name}</span>
                , {toast.grams >= 1000 ? `${toast.grams / 1000} kg` : `${toast.grams} g`}
                {toast.qty > 1 ? ` (${toast.qty} in cart)` : ''}
              </span>
              <span style={{ display: 'block', fontSize: 13, color: '#f3dfa8' }}>
                Cart total ₹{total}
              </span>
            </span>
            <button
              type="button"
              onClick={() => {
                setVisible(false)
                onView()
              }}
              style={{
                padding: '8px 12px',
                borderRadius: 999,
                background: '#f3dfa8',
                color: '#24492f',
                fontSize: 13,
                fontWeight: 700,
                whiteSpace: 'nowrap',
                cursor: 'pointer',
              }}
            >
              View cart
            </button>
          </>
        )}
      </div>
    </div>
  )
}