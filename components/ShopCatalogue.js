'use client'

import { useState } from 'react'
import PhotoSlider from './PhotoSlider'

// WhatsApp number that receives orders (country code + number, no + or spaces)
const WHATSAPP_NUMBER = '917012443508'

const C = {
  bg: '#faf6ea',
  card: '#ffffff',
  green: '#2f5d3a',
  greenLight: '#e6f0e4',
  text: '#2b2b2b',
  muted: '#6b6b6b',
  border: '#e2dcc8',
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

function ProductCard({ product, onAdd }) {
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

  function handleAdd() {
    if (!grams) return
    onAdd({ variantId: variant.id, name: product.name, grams, price })
    if (isCustom) setCustomText('')
  }

  return (
    <section
      style={{
        background: C.card,
        border: `1px solid ${C.border}`,
        borderRadius: 12,
        padding: 16,
        marginBottom: 0,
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
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          gap: 8,
        }}
      >
        <h2 style={{ margin: 0, fontSize: 22, color: C.green }}>
          {product.name}
        </h2>
        <span style={{ color: C.muted }}>₹{variant.price_per_kg}/kg</span>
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
              style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}
            >
              {weights.map((w) => {
                const selected = w === fixedChoice
                return (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setFixedWeight(w)}
                    style={{
                      padding: '8px 14px',
                      fontSize: 15,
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

          <div
            style={{
              marginTop: 12,
              padding: '10px 12px',
              borderRadius: 8,
              background: C.greenLight,
              color: C.green,
              fontSize: 16,
            }}
          >
            {price !== null ? (
              <>
                {formatGrams(grams)} = <strong>₹{price}</strong>
              </>
            ) : (
              'Enter a weight to see the price'
            )}
          </div>

          <button
            type="button"
            onClick={handleAdd}
            disabled={price === null}
            style={{
              display: 'block',
              width: '100%',
              marginTop: 10,
              padding: '12px',
              fontSize: 16,
              fontWeight: 600,
              borderRadius: 8,
              border: 'none',
              cursor: price === null ? 'not-allowed' : 'pointer',
              background: price === null ? '#c9c9c9' : C.green,
              color: '#fff',
            }}
          >
            Add to order
          </button>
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

  function removeFromCart(index) {
    setCart((prev) => prev.filter((_, i) => i !== index))
  }

  const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0)
  const itemCount = cart.reduce((sum, i) => sum + i.qty, 0)
  const nameOk = customerName.trim().length > 0

  function buildWhatsAppLink() {
    const lines = cart.map(
      (i, n) =>
        `${n + 1}. ${i.name} - ${formatGrams(i.grams)}${
          i.qty > 1 ? ` x ${i.qty}` : ''
        } = ₹${i.price * i.qty}`
    )
    const message = [
      'Hello, I would like to order:',
      '',
      ...lines,
      '',
      `Total: ₹${total}`,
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
      (a, b) => categories.indexOf(getCategory(a)) - categories.indexOf(getCategory(b))
    )
  return (
    <div
      style={{
        minHeight: '100vh',
        background: C.bg,
        color: C.text,
        padding: `20px 16px ${cart.length > 0 ? 100 : 40}px`,
      }}
    >
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <h1 style={{ color: C.green, fontSize: 28, margin: '0 0 4px' }}>
          Dry Fruits Shop
        </h1>
        <p style={{ color: C.muted, margin: '0 0 20px' }}>
          Fresh stock and today&apos;s prices
        </p>

        <div style={{ position: 'relative', marginBottom: 16, maxWidth: 560 }}>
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
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: 16,
              alignItems: 'start',
            }}
          >
            {visibleProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAdd={addToCart}
              />
            ))}
          </div>
        )}

        <section
          id="order"
          style={{
            background: C.card,
            border: `2px solid ${C.green}`,
            borderRadius: 12,
            padding: 16,
            marginTop: 24,
            maxWidth: 560,
          }}
        >
          <h2 style={{ margin: '0 0 10px', fontSize: 22, color: C.green }}>
            Your order
          </h2>

          {cart.length === 0 ? (
            <p style={{ color: C.muted, margin: 0 }}>
              Nothing added yet. Choose a weight above and tap &quot;Add to
              order&quot;.
            </p>
          ) : (
            <>
              {cart.map((item, index) => (
                <div
                  key={`${item.variantId}-${item.grams}`}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 8,
                    padding: '10px 0',
                    borderTop: `1px solid ${C.border}`,
                  }}
                >
                  <div>
                    <div>{item.name}</div>
                    <div style={{ color: C.muted, fontSize: 14 }}>
                      {formatGrams(item.grams)}
                      {item.qty > 1 ? ` x ${item.qty}` : ''} = ₹
                      {item.price * item.qty}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromCart(index)}
                    style={{
                      padding: '6px 10px',
                      fontSize: 14,
                      borderRadius: 8,
                      border: `1px solid ${C.border}`,
                      background: '#fff',
                      color: C.red,
                      cursor: 'pointer',
                    }}
                  >
                    Remove
                  </button>
                </div>
              ))}

              <div
                style={{
                  borderTop: `1px solid ${C.border}`,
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
                  Send order on WhatsApp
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
            </>
          )}
        </section>
      </div>

      {cart.length > 0 && (
        <a
          href="#order"
          style={{
            position: 'fixed',
            left: 0,
            right: 0,
            bottom: 0,
            padding: '14px 16px',
            background: C.green,
            color: '#fff',
            textAlign: 'center',
            fontSize: 16,
            fontWeight: 600,
            textDecoration: 'none',
          }}
        >
          {itemCount} {itemCount === 1 ? 'item' : 'items'} · ₹{total} · View
          order
        </a>
      )}
    </div>
  )
}