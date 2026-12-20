'use client'

import { useState } from 'react'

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

function VariantRow({ variant }) {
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

  return (
    <div style={{ padding: '14px 0', borderTop: `1px solid ${C.border}` }}>

            {variant.image_url && (
        <img
          src={variant.image_url}
          alt={variant.name}
          style={{
            display: 'block',
            width: '100%',
            height: 180,
            objectFit: 'cover',
            borderRadius: 8,
            marginBottom: 10,
          }}
        />
      )}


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
        </>
      )}
    </div>
  )
}

export default function ShopCatalogue({ products }) {
  return (
    <div
      style={{
        minHeight: '100vh',
        background: C.bg,
        color: C.text,
        padding: '20px 16px 40px',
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
              <VariantRow key={variant.id} variant={variant} />
            ))}
          </section>
        ))}
      </div>
    </div>
  )
}