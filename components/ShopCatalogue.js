'use client'

import { useState } from 'react'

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

function VariantRow({ productName, variant, onAdd }) {
  const isCustom = variant.weight_mode === 'custom'
  const weights = (
    variant.allowed_weights && variant.allowed_weights.length > 0
      ? [...variant.allowed_weights]
      : [250, 500, 750, 1000]
  ).sort((a, b) => a - b)
  const minGrams = variant.min_grams || 100

  const [fixedWeight, setFixedWeight] = useState(weights[0])
  const [customText, setCustomText] = useState('')

  const customGrams = Number(customText)
  const customValid =
    customText !== '' && Number.isInteger(customGrams) && customGrams >= minGrams
  const customError = customText !== '' && !customValid

  const grams = isCustom ? (customValid ? customGrams : null) : fixedWeight
  // Rounding rule: nearest rupee
  const price = grams ? Math.round((grams / 1000) * variant.price_per_kg) : null

  function handleAdd() {
    if (!grams) return
    onAdd({
      variantId: variant.id,
      productName,
      variantName: variant.name,
      grams,
      price,
    })
    if (isCustom) setCustomText('')
  }

  return (
    <div style={{ padding: '14px 0', borderTop: `1px solid ${C.border}` }}>
           <div
        style={{
          width: '100%',
          aspectRatio: '4 / 3',
          borderRadius: 8,
          marginBottom: 10,
          background: C.greenLight,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          color: C.green,
        }}
      >
        {variant.image_url ? (
          <img
            src={variant.image_url}
            alt={variant.name}
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
          />
        ) : (
          <>
            <span style={{ fontSize: 48 }}>🥜</span>
            <span style={{ fontSize: 14 }}>Photo coming soon</span>
          </>
        )}
      </div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          gap: 8,
        }}
      >
        <strong style={{ fontSize: 17 }}>{variant.name}</strong>
        <span style={{ color: C.muted }}>₹{variant.price_per_kg}/kg</span>
      </div>

      {!variant.in_stock ? (
        <div
          style={{
            marginTop: 8,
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
            <div style={{ marginTop: 10 }}>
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
              style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}
            >
              {weights.map((w) => {
                const selected = w === fixedWeight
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
    </div>
  )
}

export default function ShopCatalogue({ products }) {
  const [cart, setCart] = useState([])
  const [customerName, setCustomerName] = useState('')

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
        `${n + 1}. ${i.productName} ${i.variantName} - ${formatGrams(i.grams)}${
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

  return (
    <div
      style={{
        minHeight: '100vh',
        background: C.bg,
        color: C.text,
        padding: `20px 16px ${cart.length > 0 ? 100 : 40}px`,
      }}
    >
      <div style={{ maxWidth: 560, margin: '0 auto' }}>
        <h1 style={{ color: C.green, fontSize: 28, margin: '0 0 4px' }}>
          Dry Fruits Shop
        </h1>
        <p style={{ color: C.muted, margin: '0 0 20px' }}>
          Fresh stock and today&apos;s prices
        </p>

        {products.map((product) => (
          <section
            key={product.id}
            style={{
              background: C.card,
              border: `1px solid ${C.border}`,
              borderRadius: 12,
              padding: '16px 16px 4px',
              marginBottom: 16,
            }}
          >
            <h2 style={{ margin: '0 0 10px', fontSize: 22, color: C.green }}>
              {product.name}
            </h2>
            {product.variants.map((variant) => (
              <VariantRow
                key={variant.id}
                productName={product.name}
                variant={variant}
                onAdd={addToCart}
              />
            ))}
          </section>
        ))}

        <section
          id="order"
          style={{
            background: C.card,
            border: `2px solid ${C.green}`,
            borderRadius: 12,
            padding: 16,
            marginTop: 8,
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
                    <div>
                      {item.productName} - {item.variantName}
                    </div>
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