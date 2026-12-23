'use client'

import { Playfair_Display } from 'next/font/google'
import { useEffect, useState } from 'react'
import PhotoSlider from './PhotoSlider'

const heading = Playfair_Display({ subsets: ['latin'], weight: ['600', '700'] })

// WhatsApp number that receives orders (country code + number, no + or spaces)
const WHATSAPP_NUMBER = '917012443508'

const C = {
  bg: '#f8f4ea',
  card: '#ffffff',
  green: '#24492f',
  greenLight: '#e6f0e4',
  text: '#2b2b2b',
  muted: '#6b6b6b',
  border: '#ebe4d2',
  red: '#a33a2a',
}

const DEFAULT_IMAGES = {
  dates: '/default-dates.webp',
  cashews: '/default-cashews.webp',
  almonds: '/default-almonds.webp',
  pistachios: '/default-pistachios.webp',
  raisins: '/default-raisins.webp',
}

// Same order as the admin dropdown
const CATEGORIES = ['dates', 'cashews', 'almonds', 'pistachios', 'raisins']

// Handles "Dates", "dates" or " DATES " the same way
function getCategory(product) {
  return (product.category || '').trim().toLowerCase() || 'other'
}

const qtyButton = {
  minWidth: 40,
  height: 40,
  padding: '0 10px',
  fontSize: 16,
  borderRadius: 8,
  border: `1px solid ${C.border}`,
  background: '#fff',
  color: C.text,
  cursor: 'pointer',
}

const cardStep = {
  width: 56,
  height: 48,
  fontSize: 24,
  border: 'none',
  background: 'transparent',
  color: '#fff',
  cursor: 'pointer',
}

function formatGrams(g) {
  return g >= 1000 ? `${g / 1000} kg` : `${g} g`
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

function ProductCard({ product, cart, onAdd, onStep }) {
  // One variant per product for now: use the first one
  const variant = product.variants[0]

  const isCustom = variant?.weight_mode === 'custom'
  const weights = (
    variant?.allowed_weights && variant.allowed_weights.length > 0
      ? [...variant.allowed_weights]
      : [250, 500, 750, 1000]
  ).sort((a, b) => a - b)
  const minGrams = variant?.min_grams || 100

  const [fixedWeight, setFixedWeight] = useState(weights[0])
  const [customText, setCustomText] = useState('')

  if (!variant) return null

  const imageSrc = variant.image_url || DEFAULT_IMAGES[getCategory(product)]
  const photos = [imageSrc, ...(variant.extra_images || [])].filter(Boolean)

  const customGrams = Number(customText)
  const customValid =
    customText !== '' && Number.isInteger(customGrams) && customGrams >= minGrams
  const customError = customText !== '' && !customValid

  // If the seller removed the selected weight, fall back to the first one
  const fixedChoice = weights.includes(fixedWeight) ? fixedWeight : weights[0]

  const grams = isCustom ? (customValid ? customGrams : null) : fixedChoice
  // Rounding rule: nearest rupee
  const price = grams ? Math.round((grams / 1000) * variant.price_per_kg) : null

  const inCart =
    cart.find((i) => i.variantId === variant.id && i.grams === grams)?.qty || 0

  function handleAdd() {
    if (!grams) return
    onAdd({ variantId: variant.id, name: product.name, grams, price })
  }

  return (
    <section
      style={{
        background: C.card,
        border: `1px solid ${C.border}`,
        borderRadius: 20,
        padding: 14,
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        boxSizing: 'border-box',
        boxShadow: '0 8px 30px rgba(60, 45, 20, 0.08)',
      }}
    >
      {photos.length > 0 ? (
        <PhotoSlider photos={photos} product={product} variant={variant} />
      ) : (
        <div
          style={{
            aspectRatio: '4 / 3',
            borderRadius: 8,
            marginBottom: 12,
            background: C.greenLight,
            color: C.green,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          Photo coming soon
        </div>
      )}

      <div
        style={{
          marginBottom: 4,
        }}
      >
        <h2
          className={heading.className}
          style={{
            margin: 0,
            fontSize: 22,
            color: C.green,
            textTransform: 'capitalize',
          }}
        >
          {product.name}
        </h2>
        <span style={{ color: C.muted, fontSize: 14 }}>
          ₹{variant.price_per_kg} per kg
        </span>
      </div>

      {!variant.in_stock ? (
        <div
          style={{
            marginTop: 10,
            padding: '8px 12px',
            borderRadius: 8,
            background: '#f8e5e1',
            color: C.red,
            fontSize: 14,
          }}
        >
          <strong>Out of stock</strong>
          {variant.restock_date && (
            <div>Expected back around {formatDate(variant.restock_date)}</div>
          )}
          {variant.restock_note && <div>{variant.restock_note}</div>}
        </div>
      ) : (
        <>
          {isCustom ? (
            <div style={{ marginTop: 12 }}>
              <label style={{ fontSize: 14, color: C.muted }}>
                Enter weight in grams (minimum {minGrams} g)
              </label>
              <input
                type="number"
                inputMode="numeric"
                min={minGrams}
                step="1"
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder="e.g. 567"
                style={{
                  display: 'block',
                  width: '100%',
                  marginTop: 6,
                  padding: '10px 12px',
                  fontSize: 16,
                  border: `1px solid ${customError ? C.red : C.border}`,
                  borderRadius: 8,
                  background: '#fff',
                  color: C.text,
                  boxSizing: 'border-box',
                }}
              />
              {customError && (
                <div style={{ color: C.red, fontSize: 13, marginTop: 4 }}>
                  Please enter a whole number of at least {minGrams} g.
                </div>
              )}
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${Math.min(weights.length, 4)}, 1fr)`,
                gap: 6,
                marginTop: 12,
              }}
            >
              {weights.map((w) => {
                const selected = w === fixedChoice
                return (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setFixedWeight(w)}
                    style={{
                      padding: '10px 2px',
                      fontSize: 14,
                      whiteSpace: 'nowrap',
                      borderRadius: 999,
                      cursor: 'pointer',
                      border: `1px solid ${selected ? C.green : C.border}`,
                      background: selected ? C.green : '#fff',
                      color: selected ? '#fff' : C.text,
                    }}
                  >
                    {formatGrams(w)}
                  </button>
                )
              })}
            </div>
          )}

          <div style={{ marginTop: 'auto', paddingTop: 14 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                marginBottom: 10,
                color: C.green,
              }}
            >
              {price !== null ? (
                <>
                  <span>{formatGrams(grams)}</span>
                  <strong style={{ fontSize: 22 }}>₹{price}</strong>
                </>
              ) : (
                <span>Enter a weight to see the price</span>
              )}
            </div>

            {inCart === 0 ? (
              <button
                type="button"
                onClick={handleAdd}
                disabled={price === null}
                style={{
                  width: '100%',
                  height: 48,
                  fontSize: 16,
                  fontWeight: 600,
                  borderRadius: 12,
                  border: 'none',
                  cursor: price === null ? 'not-allowed' : 'pointer',
                  background: price === null ? '#c9c9c9' : C.green,
                  color: '#fff',
                }}
              >
                Add to cart
              </button>
            ) : (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  height: 48,
                  borderRadius: 12,
                  background: C.green,
                  color: '#fff',
                }}
              >
                <button
                  type="button"
                  aria-label={`One less ${product.name}`}
                  onClick={() => onStep(variant.id, grams, -1)}
                  style={cardStep}
                >
                  −
                </button>
                <strong aria-live="polite">{inCart} in cart</strong>
                <button
                  type="button"
                  aria-label={`One more ${product.name}`}
                  onClick={() => onStep(variant.id, grams, 1)}
                  style={cardStep}
                >
                  +
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  )
}

export default function ShopCatalogue({ products }) {
  const [cart, setCart] = useState([])
  const [customerName, setCustomerName] = useState('')
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('all')

  function addToCart(item) {
    setCart((prev) => {
      const index = prev.findIndex(
        (i) => i.variantId === item.variantId && i.grams === item.grams
      )
      if (index >= 0) {
        const copy = [...prev]
        copy[index] = { ...copy[index], qty: copy[index].qty + 1 }
        return copy
      }
      return [...prev, { ...item, qty: 1 }]
    })
  }

  const [removed, setRemoved] = useState(null)
  const [cartOpen, setCartOpen] = useState(false)

  // While the cart is open: stop the page behind from scrolling, close on Esc
  useEffect(() => {
    if (!cartOpen) return
    const onKey = (e) => e.key === 'Escape' && setCartOpen(false)
    const before = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = before
      window.removeEventListener('keydown', onKey)
    }
  }, [cartOpen])

  // Small photo for each cart line
  function cartImage(variantId) {
    const product = products.find((p) => p.variants[0]?.id === variantId)
    if (!product) return null
    return product.variants[0].image_url || DEFAULT_IMAGES[getCategory(product)]
  }
  const [restored, setRestored] = useState(false)

  // Bring back the order after a refresh, using today's prices
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('order') || '{}')
      const items = (saved.cart || []).flatMap((item) => {
        const product = products.find((p) => p.variants[0]?.id === item.variantId)
        const variant = product?.variants[0]
        if (!variant?.in_stock) return []
        const price = Math.round((item.grams / 1000) * variant.price_per_kg)
        return [{ ...item, name: product.name, price }]
      })
      setCart(items)
      setCustomerName(saved.name || '')
    } catch {}
    setRestored(true)
  }, [])

  useEffect(() => {
    if (!restored) return
    try {
      localStorage.setItem('order', JSON.stringify({ cart, name: customerName }))
    } catch {}
  }, [cart, customerName, restored])

  function changeQty(index, step) {
    setCart((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, qty: Math.max(1, item.qty + step) } : item
      )
    )
  }

  // Used by the − and + on product cards; going below 1 takes the item out
  function stepFromCard(variantId, grams, step) {
    setCart((prev) =>
      prev
        .map((i) =>
          i.variantId === variantId && i.grams === grams
            ? { ...i, qty: i.qty + step }
            : i
        )
        .filter((i) => i.qty > 0)
    )
  }

  function removeFromCart(index) {
    setRemoved(cart[index])
    setCart((prev) => prev.filter((_, i) => i !== index))
  }

  function undoRemove() {
    const same = (i) =>
      i.variantId === removed.variantId && i.grams === removed.grams
    setCart((prev) =>
      prev.some(same)
        ? prev.map((i) => (same(i) ? { ...i, qty: i.qty + removed.qty } : i))
        : [...prev, removed]
    )
    setRemoved(null)
  }

  const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0)
  const itemCount = cart.reduce((sum, i) => sum + i.qty, 0)
  const nameOk = customerName.trim().length > 0

  function buildWhatsAppLink() {
    // WhatsApp shows *text* as bold. One block per item stays neat on phones.
    const lines = cart.map(
      (i, n) =>
        `*${n + 1}. ${i.name}*\n     ${formatGrams(i.grams)} × ${i.qty} = ₹${
          i.price * i.qty
        }`
    )
    const message = [
      'Hello, I would like to order:',
      '',
      lines.join('\n\n'),
      '',
      '--------------------',
      `*Total: ₹${total}*`,
      `Name: ${customerName.trim()}`,
    ].join('\n')
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
  }

  const words = search.toLowerCase().trim().split(/\s+/).filter(Boolean)
  // Built-in categories first, then new ones, with "other" last
  const categories = [
    ...new Set([...CATEGORIES, ...products.map(getCategory)]),
  ].filter((c) => c !== 'other')
  categories.push('other')

  // Only show chips for categories that have products
  const availableCategories = categories.filter((c) =>
    products.some((p) => getCategory(p) === c)
  )

  const visibleProducts = products
    .filter((p) => {
      if (activeCategory !== 'all' && getCategory(p) !== activeCategory) {
        return false
      }
      const text = [p.name, p.category, ...(p.variants || []).map((v) => v.name)]
        .join(' ')
        .toLowerCase()
      return words.every((w) => text.includes(w))
    })
    .sort(
      (a, b) =>
        categories.indexOf(getCategory(a)) - categories.indexOf(getCategory(b))
    )

  return (
    <div
      style={{
        minHeight: '100vh',
        background: C.bg,
        color: C.text,
        padding: `0 16px ${cart.length > 0 ? 100 : 40}px`,
      }}
    >
      <nav
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 100,
          background: C.bg,
          borderBottom: `1px solid ${C.border}`,
          margin: '0 -16px 16px',
          padding: '10px 16px',
        }}
      >
        <div
          style={{
            maxWidth: 1100,
            margin: '0 auto',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <strong
            className={heading.className}
            style={{ fontSize: 20, color: C.green }}
          >
            Dry Fruits Shop
          </strong>
          <button
            type="button"
            onClick={() => setCartOpen(true)}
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
            }}
          >
            🛒 Cart
            <span
              style={{
                minWidth: 24,
                height: 24,
                lineHeight: '24px',
                borderRadius: 999,
                background: '#f3dfa8',
                color: C.green,
                fontSize: 13,
              }}
            >
              {itemCount}
            </span>
          </button>
        </div>
      </nav>

      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <header
          style={{
            textAlign: 'center',
            padding: '36px 16px',
            marginBottom: 24,
            borderRadius: 24,
            background: 'linear-gradient(135deg, #1d3b27, #35633f)',
          }}
        >
          <h1
            className={heading.className}
            style={{ color: '#f3dfa8', fontSize: 36, margin: '0 0 8px' }}
          >
            Fresh Dry Fruits
          </h1>
          <p style={{ color: '#e8efe4', margin: 0, letterSpacing: 0.5 }}>
            Fresh stock and today&apos;s prices
          </p>
        </header>

        <div style={{ position: 'relative', margin: '0 auto 16px', maxWidth: 560 }}>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search dates, cashews, almonds..."
            style={{
              display: 'block',
              width: '100%',
              padding: '12px 40px 12px 14px',
              fontSize: 16,
              border: `1px solid ${C.border}`,
              borderRadius: 999,
              background: '#fff',
              color: C.text,
              boxSizing: 'border-box',
            }}
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear search"
              style={{
                position: 'absolute',
                right: 8,
                top: '50%',
                transform: 'translateY(-50%)',
                border: 'none',
                background: 'transparent',
                fontSize: 20,
                color: C.muted,
                cursor: 'pointer',
                padding: '4px 8px',
              }}
            >
              ×
            </button>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            gap: 8,
            overflowX: 'auto',
            justifyContent: 'safe center',
            paddingBottom: 8,
            marginBottom: 16,
          }}
        >
          {['all', ...availableCategories].map((c) => {
            const selected = c === activeCategory
            return (
              <button
                key={c}
                type="button"
                onClick={() => setActiveCategory(c)}
                style={{
                  flex: '0 0 auto',
                  padding: '8px 16px',
                  fontSize: 15,
                  borderRadius: 999,
                  cursor: 'pointer',
                  border: `1px solid ${selected ? C.green : C.border}`,
                  background: selected ? C.green : '#fff',
                  color: selected ? '#fff' : C.text,
                }}
              >
                {c === 'all' ? 'All' : c.charAt(0).toUpperCase() + c.slice(1)}
              </button>
            )
          })}
        </div>

        {visibleProducts.length === 0 ? (
          <p style={{ color: C.muted, textAlign: 'center', margin: '24px 0' }}>
            No products found.
          </p>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns:
                'repeat(auto-fill, minmax(min(300px, 100%), 1fr))',
              gap: 20,
              alignItems: 'stretch',
            }}
          >
            {visibleProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                cart={cart}
                onAdd={addToCart}
                onStep={stepFromCard}
              />
            ))}
          </div>
        )}

      </div>

      {cart.length > 0 && (
        <button
          type="button"
          onClick={() => setCartOpen(true)}
          style={{
            position: 'fixed',
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 100,
            padding: '16px',
            border: 'none',
            background: C.green,
            color: '#fff',
            fontSize: 16,
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          View cart · {itemCount} {itemCount === 1 ? 'item' : 'items'} · ₹{total}
        </button>
      )}

      {cartOpen && (
        <div
          onClick={() => setCartOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 900,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            justifyContent: 'flex-end',
          }}
        >
          <aside
            role="dialog"
            aria-label="Your cart"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: 'min(440px, 100%)',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              background: C.card,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '12px 16px',
                borderBottom: `1px solid ${C.border}`,
              }}
            >
              <h2
                className={heading.className}
                style={{ margin: 0, fontSize: 22, color: C.green }}
              >
                Your cart ({itemCount})
              </h2>
              <button
                type="button"
                aria-label="Close cart"
                onClick={() => setCartOpen(false)}
                style={qtyButton}
              >
                ×
              </button>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}>
          {removed && (
            <div style={{ marginBottom: 10, fontSize: 14 }}>
              Removed {removed.name}.{' '}
              <button type="button" onClick={undoRemove} style={qtyButton}>
                Undo
              </button>
            </div>
          )}

              {cart.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 0' }}>
                  <p style={{ color: C.muted }}>Your cart is empty.</p>
                  <button
                    type="button"
                    onClick={() => setCartOpen(false)}
                    style={qtyButton}
                  >
                    Continue shopping
                  </button>
                </div>
              ) : (
                <>
              {cart.map((item, index) => (
                <div
                  key={`${item.variantId}-${item.grams}`}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 10,
                    padding: '10px 0',
                    borderTop: `1px solid ${C.border}`,
                  }}
                >
                  {cartImage(item.variantId) && (
                    <img
                      src={cartImage(item.variantId)}
                      alt=""
                      width={56}
                      height={56}
                      style={{ borderRadius: 10, objectFit: 'cover' }}
                    />
                  )}
                  <div style={{ flex: 1, minWidth: 140 }}>
                    <div style={{ textTransform: 'capitalize' }}>{item.name}</div>
                    <div style={{ color: C.muted, fontSize: 14 }}>
                      {formatGrams(item.grams)}
                      {item.qty > 1 ? ` x ${item.qty}` : ''} = ₹
                      {item.price * item.qty}
                    </div>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      marginLeft: 'auto',
                    }}
                  >
                    <button
                      type="button"
                      aria-label={`One less ${item.name}`}
                      onClick={() => changeQty(index, -1)}
                      disabled={item.qty === 1}
                      style={{ ...qtyButton, opacity: item.qty === 1 ? 0.4 : 1 }}
                    >
                      −
                    </button>
                    <span style={{ minWidth: 20, textAlign: 'center' }}>
                      {item.qty}
                    </span>
                    <button
                      type="button"
                      aria-label={`One more ${item.name}`}
                      onClick={() => changeQty(index, 1)}
                      style={qtyButton}
                    >
                      +
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromCart(index)}
                      style={{ ...qtyButton, color: C.red, marginLeft: 6 }}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}

                </>
              )}
            </div>

            {cart.length > 0 && (
              <div
                style={{
                  padding: '0 16px 16px',
                  boxShadow: '0 -6px 20px rgba(0,0,0,0.06)',
                }}
              >
              <div
                style={{
                  paddingTop: 12,
                  fontSize: 18,
                  display: 'flex',
                  justifyContent: 'space-between',
                }}
              >
                <strong>Total</strong>
                <strong>₹{total}</strong>
              </div>

              <label
                style={{
                  display: 'block',
                  marginTop: 14,
                  fontSize: 14,
                  color: C.muted,
                }}
              >
                Your name
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Fathima"
                style={{
                  display: 'block',
                  width: '100%',
                  marginTop: 6,
                  padding: '10px 12px',
                  fontSize: 16,
                  border: `1px solid ${C.border}`,
                  borderRadius: 8,
                  background: '#fff',
                  color: C.text,
                  boxSizing: 'border-box',
                }}
              />

              {nameOk ? (
                <a
                  href={buildWhatsAppLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'block',
                    marginTop: 12,
                    padding: '14px',
                    textAlign: 'center',
                    fontSize: 16,
                    fontWeight: 600,
                    borderRadius: 8,
                    background: '#1f9d55',
                    color: '#fff',
                    textDecoration: 'none',
                  }}
                >
                  Order on WhatsApp
                </a>
              ) : (
                <div
                  style={{
                    marginTop: 12,
                    padding: '14px',
                    textAlign: 'center',
                    fontSize: 16,
                    borderRadius: 8,
                    background: '#c9c9c9',
                    color: '#fff',
                  }}
                >
                  Enter your name to continue
                </div>
              )}
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  )
}