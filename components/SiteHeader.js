'use client'

import { Playfair_Display } from 'next/font/google'

const heading = Playfair_Display({ subsets: ['latin'], weight: ['600', '700'] })

// Same colours as ShopCatalogue
const C = { bg: '#f8f4ea', green: '#24492f', border: '#ebe4d2', gold: '#f3dfa8' }

export default function SiteHeader({ itemCount = 0, total = 0, onOpenCart }) {
  const link = { color: C.green, textDecoration: 'none', fontSize: 15 }

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        background: C.bg,
        borderBottom: `1px solid ${C.border}`,
      }}
    >
      <div
        style={{
          maxWidth: 1132,
          margin: '0 auto',
          padding: '10px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <a
          href="#top"
          className={heading.className}
          style={{ ...link, fontSize: 20, fontWeight: 700 }}
        >
          🥜 Dry Fruits Shop
        </a>

        <nav style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          {/* Text links are hidden on phones so the header stays on one line */}
          <a href="#products" className="hidden sm:inline" style={link}>
            Products
          </a>
          <a href="#contact" className="hidden sm:inline" style={link}>
            Contact
          </a>
          <button
            type="button"
            onClick={() => onOpenCart?.()}
            aria-label={`Open cart, ${itemCount} items`}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              height: 44,
              padding: '0 16px',
              fontSize: 15,
              fontWeight: 600,
              borderRadius: 999,
              border: 'none',
              background: C.green,
              color: '#fff',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            🛒 Cart
            {total > 0 && <span className="hidden sm:inline">· ₹{total}</span>}
            <span
              style={{
                minWidth: 24,
                height: 24,
                lineHeight: '24px',
                borderRadius: 999,
                background: C.gold,
                color: C.green,
                fontSize: 13,
              }}
            >
              {itemCount}
            </span>
          </button>
        </nav>
      </div>
    </header>
  )
}