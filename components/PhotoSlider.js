'use client'

import { useEffect, useRef, useState } from 'react'

export default function PhotoSlider({ photos, product, variant }) {
  const list = photos.filter(Boolean)
  const [slide, setSlide] = useState(0)
  const [open, setOpen] = useState(false)
  const current = slide < list.length ? slide : 0
  const touchStartX = useRef(null)

  function showPrevious() {
    setSlide((current) => (current - 1 + list.length) % list.length)
  }

  function showNext() {
    setSlide((current) => (current + 1) % list.length)
  }

  // Change photo every 3 seconds, pause while the details are open
  useEffect(() => {
    if (open || list.length < 2) return
    const timer = setInterval(() => setSlide((s) => (s + 1) % list.length), 3000)
    return () => clearInterval(timer)
  }, [open, list.length])

  const box = {
    display: 'block',
    width: '100%',
    aspectRatio: '4 / 3',
    padding: 0,
    border: 'none',
    borderRadius: 8,
    overflow: 'hidden',
    background: '#e6f0e4',
    cursor: 'pointer',
  }

  if (list.length === 0) {
    return <div style={{ ...box, marginBottom: 12, cursor: 'default' }} />
  }

  return (
    <div style={{ marginBottom: 12 }}>
      <button type="button" style={box} onClick={() => setOpen(true)}>
        <img
          src={list[current]}
          alt={product.name}
          style={{
            width: '100%',
            height: '100%',
            objectFit: variant.image_fit || 'contain',
            objectPosition: variant.image_position || 'center',
          }}
        />
      </button>

      {list.length > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          {list.map((url, i) => (
            <button
              key={url}
              type="button"
              aria-label={`Show photo ${i + 1}`}
              onClick={() => setSlide(i)}
              style={{
                border: 'none',
                background: 'none',
                padding: 6,
                cursor: 'pointer',
              }}
            >
              <span
                style={{
                  display: 'block',
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  background: i === current ? '#2f5d3a' : '#cfc9b5',
                }}
              />
            </button>
          ))}

          <span style={{ alignSelf: 'center', marginLeft: 8, fontSize: 14 }}>
            {current + 1} / {list.length}
          </span>
        </div>
      )}

      {open && (
        <div
          onClick={() => setOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1000,
            background: 'rgba(0,0,0,0.7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
        >
          <div
            role="dialog"
            aria-label={product.name}
            onClick={(e) => e.stopPropagation()}
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0].clientX
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null) return
              const distance = e.changedTouches[0].clientX - touchStartX.current
              touchStartX.current = null
              if (Math.abs(distance) < 40 || list.length < 2) return
              if (distance > 0) showPrevious()
              else showNext()
            }}
            style={{
              background: '#fff',
              color: '#2b2b2b',
              borderRadius: 12,
              padding: 16,
              width: '100%',
              maxWidth: 520,
              maxHeight: '90vh',
              overflowY: 'auto',
            }}
          >
            <div style={{ position: 'relative' }}>
              <img
                src={list[current]}
                alt={product.name}
                style={{
                  display: 'block',
                  width: '100%',
                  height: 'min(55vh, 520px)',
                  objectFit: 'contain',
                  touchAction: 'pan-y',
                }}
              />
              {list.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photo"
                    onClick={showPrevious}
                    style={{
                      position: 'absolute',
                      left: 8,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      width: 42,
                      height: 42,
                      border: 'none',
                      borderRadius: '50%',
                      background: 'rgba(255,255,255,0.92)',
                      color: '#222',
                      fontSize: 28,
                      cursor: 'pointer',
                    }}
                  >
                    {'\u2039'}
                  </button>
                  <button
                    type="button"
                    aria-label="Next photo"
                    onClick={showNext}
                    style={{
                      position: 'absolute',
                      right: 8,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      width: 42,
                      height: 42,
                      border: 'none',
                      borderRadius: '50%',
                      background: 'rgba(255,255,255,0.92)',
                      color: '#222',
                      fontSize: 28,
                      cursor: 'pointer',
                    }}
                  >
                    {'\u203a'}
                  </button>
                </>
              )}
            </div>
            <h3 style={{ margin: '12px 0 4px', color: '#2f5d3a' }}>{product.name}</h3>
            <p style={{ margin: '0 0 4px' }}>₹{variant.price_per_kg}/kg</p>
            <p style={{ margin: '0 0 12px', color: '#6b6b6b' }}>
              {variant.in_stock ? 'In stock' : 'Out of stock'}
            </p>
            {list.length > 1 && (
              <p
                style={{
                  margin: '0 0 12px',
                  textAlign: 'center',
                  color: '#6b6b6b',
                }}
              >
                {current + 1} / {list.length}
              </p>
            )}
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                onClick={() => setOpen(false)}
                style={{ flex: 1, padding: 12 }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
