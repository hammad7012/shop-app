import { Playfair_Display } from 'next/font/google'

const heading = Playfair_Display({ subsets: ['latin'], weight: ['600', '700'] })

// Same colours as ShopCatalogue
const C = { green: '#24492f', muted: '#6b6b6b', border: '#ebe4d2' }

export default function SiteFooter({ whatsapp, extraBottom = 0 }) {
  // 917012443508 is shown as +91 70124 43508
  const shown = `+${whatsapp.slice(0, 2)} ${whatsapp.slice(2, 7)} ${whatsapp.slice(7)}`

  return (
    <footer
      id="contact"
      style={{
        background: '#fff',
        borderTop: `1px solid ${C.border}`,
        marginTop: 24,
        padding: `24px 16px ${24 + extraBottom}px`,
      }}
    >
      <div
        style={{
          maxWidth: 1100,
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 24,
        }}
      >
        <div>
          <strong
            className={heading.className}
            style={{ color: C.green, fontSize: 18 }}
          >
            🥜 Dry Fruits Shop
          </strong>
          <p style={{ color: C.muted, margin: '8px 0 0' }}>
            Fresh dry fruits at today&apos;s prices.
          </p>
        </div>

        <div>
          <strong>Contact</strong>
          <p style={{ margin: '8px 0 0' }}>
            <a
              href={`https://wa.me/${whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: C.green }}
            >
              WhatsApp {shown}
            </a>
          </p>
        </div>

        <div>
          <strong>How to order</strong>
          <p style={{ color: C.muted, margin: '8px 0 0' }}>
            Choose a weight and tap &quot;Add to cart&quot;. Open your cart,
            enter your name and tap &quot;Order on WhatsApp&quot;. We will
            confirm your order there.
          </p>
        </div>
      </div>

      <p
        style={{
          maxWidth: 1100,
          margin: '20px auto 0',
          color: C.muted,
          fontSize: 13,
        }}
      >
        © {new Date().getFullYear()} Dry Fruits Shop
      </p>
    </footer>
  )
}