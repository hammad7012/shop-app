'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

const BUCKET = 'product-images'

const DEFAULT_IMAGES = {
  dates: '/default-dates.webp',
  cashews: '/default-cashews.webp',
  almonds: '/default-almonds.webp',
  pistachios: '/default-pistachios.webp',
  raisins: '/default-raisins.webp',
}

const emptyVariant = () => ({
  id: null,
  name: '',
  price_per_kg: '',
  image_url: '',
  image_path: '',
  in_stock: true,
  min_grams: 100,
  allowed_weights: [250, 500, 750, 1000],
  weights_text: '250, 500, 750, 1000',
  weight_mode: 'fixed',
  restock_date: '',
  restock_note: '',
  image_fit: 'contain',
  image_position: 'center',
  extra_images: [],
})

const initialProduct = () => ({
  id: null,
  name: '',
  category: 'dates',
  variants: [emptyVariant()],
})

const styles = {
  page: {
    minHeight: '100vh',
    background: '#faf7ed',
    padding: '24px 16px',
    fontFamily: 'Arial, sans-serif',
    color: '#333',
  },
  container: {
    maxWidth: '1100px',
    margin: 'auto',
  },
  card: {
    background: '#fff',
    padding: '20px',
    borderRadius: '12px',
    border: '1px solid #e4dfd2',
    marginBottom: '18px',
  },
  input: {
    width: '100%',
    padding: '12px',
    borderRadius: '8px',
    border: '1px solid #ddd',
    marginTop: '6px',
    boxSizing: 'border-box',
    fontSize: '15px',
    background: '#fff',
  },
  label: {
    display: 'block',
    marginTop: '15px',
    fontSize: '14px',
    fontWeight: '600',
  },
  button: {
    background: '#2f5d3a',
    color: '#fff',
    border: 'none',
    padding: '11px 17px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
  },
  danger: {
    background: '#a83d32',
    color: '#fff',
    border: 'none',
    padding: '10px 14px',
    borderRadius: '8px',
    cursor: 'pointer',
  },
}

function fallbackImage(category) {
  return DEFAULT_IMAGES[category] || '/default-product.webp'
}

export default function AdminPage() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [products, setProducts] = useState([])
  const [editing, setEditing] = useState(null)
  const [search, setSearch] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    let mounted = true

    async function initialize() {
      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (session?.user?.app_metadata?.role === 'admin') {
        if (mounted) setUser(session.user)
        await loadProducts()
      } else if (session) {
        await supabase.auth.signOut()
      }

      if (mounted) setLoading(false)
    }

    initialize()

    const { data: listener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (!mounted) return

        if (event === 'SIGNED_OUT') {
          setUser(null)
          setProducts([])
          setEditing(null)
        }

        if (event === 'SIGNED_IN' && session?.user) {
          if (session.user.app_metadata?.role === 'admin') {
            setUser(session.user)
            setTimeout(() => loadProducts(), 0)
          } else {
            supabase.auth.signOut()
            setMessage('This account is not an administrator.')
          }
        }
      }
    )

    return () => {
      mounted = false
      listener.subscription.unsubscribe()
    }
  }, [])

  async function loadProducts() {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      setMessage(error.message)
      return
    }

    const productList = data || []

    const { data: variantData, error: variantError } = await supabase
      .from('variants')
      .select('*')
      .order('id')

    if (variantError) {
      setMessage(variantError.message)
      return
    }

    const combined = productList.map((product) => ({
      ...product,
      variants: (variantData || []).filter(
        (variant) => variant.product_id === product.id
      ),
    }))

    setProducts(combined)
  }

  async function login(e) {
    e.preventDefault()
    setBusy(true)
    setMessage('')

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      setMessage(error.message)
    } else if (data.user.app_metadata?.role !== 'admin') {
      await supabase.auth.signOut()
      setMessage('You do not have administrator access.')
    } else {
      setUser(data.user)
      await loadProducts()
    }

    setBusy(false)
  }

  function startNewProduct() {
    setEditing(initialProduct())
    setMessage('')
  }

  function editProduct(product) {
    setEditing({
      ...product,
      variants: product.variants.map((v) => ({
        ...v,
        allowed_weights: v.allowed_weights || [250, 500, 750, 1000],
        weights_text: (v.allowed_weights || [250, 500, 750, 1000]).join(', '),
        weight_mode: v.weight_mode || 'fixed',
        min_grams: v.min_grams || 100,
        image_fit: v.image_fit || 'contain',
        image_position: v.image_position || 'center',
      })),
    })
    setMessage('')
  }

  function changeProduct(field, value) {
    setEditing((prev) => ({ ...prev, [field]: value }))
  }

  function changeVariant(index, field, value) {
    setEditing((prev) => ({
      ...prev,
      variants: prev.variants.map((v, i) =>
        i === index ? { ...v, [field]: value } : v
      ),
    }))
  }

  async function uploadImage(index, file) {
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setMessage('Please select an image.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage('Image must be smaller than 5 MB.')
      return
    }

    setBusy(true)
    setMessage('Uploading image...')

    try {
      const path = `products/${crypto.randomUUID()}.${file.name.split('.').pop()}`
      const { error } = await supabase.storage
        .from(BUCKET)
        .upload(path, file, { contentType: file.type })

      if (error) throw error

      const { data } = supabase.storage.from(BUCKET).getPublicUrl(path)
      // Old files are left in Storage, so a cancelled edit never breaks a photo.
      changeVariant(index, 'image_url', data.publicUrl)
      changeVariant(index, 'image_path', path)
      setMessage('Image uploaded. Press "Save product" to keep it.')
    } catch (error) {
      setMessage(error.message || 'Image upload failed.')
    } finally {
      setBusy(false)
    }
  }

  function removeImage(index) {
    if (!confirm('Remove this custom image?')) return

    changeVariant(index, 'image_url', '')
    changeVariant(index, 'image_path', '')

    setMessage('Default image will be shown. Press "Save product" to keep this.')
  }

  async function addPhotos(index, fileList) {
    const files = Array.from(fileList || [])
    if (
      files.some(
        (file) => !file.type.startsWith('image/') || file.size > 5 * 1024 * 1024
      )
    ) {
      setMessage('Choose images smaller than 5 MB each.')
      return
    }
    if (!files.length) return

    setBusy(true)
    setMessage('Uploading photos...')
    try {
      const urls = []
      for (const file of files) {
        const path = `products/${crypto.randomUUID()}.${file.name.split('.').pop()}`
        const { error } = await supabase.storage
          .from(BUCKET)
          .upload(path, file, { contentType: file.type })
        if (error) throw error
        urls.push(
          supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
        )
      }

      setEditing((prev) => ({
        ...prev,
        variants: prev.variants.map((variant, variantIndex) =>
          variantIndex === index
            ? {
                ...variant,
                extra_images: [...(variant.extra_images || []), ...urls],
              }
            : variant
        ),
      }))
      setMessage('Photos uploaded. Press "Save product" to keep them.')
    } catch (error) {
      setMessage(error.message || 'Photo upload failed.')
    } finally {
      setBusy(false)
    }
  }

  async function saveProduct(e) {
    e.preventDefault()

    if (!editing.name.trim()) {
      setMessage('Enter a product name.')
      return
    }

    if (!editing.variants.length) {
      setMessage('This product has no variant.')
      return
    }

    for (const v of editing.variants) {
      const price = Number(v.price_per_kg)
      if (!Number.isFinite(price) || price <= 0) {
        setMessage('Enter a valid price.')
        return
      }
    }

    const category =
      editing.category === '__new'
        ? (editing.newCategory || '').trim().toLowerCase()
        : editing.category || 'other'

    if (!category || category === '__new') {
      setMessage('Enter a category name.')
      return
    }

    setBusy(true)
    setMessage('Saving product...')

    try {
      const productPayload = {
        name: editing.name.trim(),
        category,
      }

      let productId = editing.id

      if (productId) {
        const { error } = await supabase
          .from('products')
          .update(productPayload)
          .eq('id', productId)

        if (error) throw error
      } else {
        const { data, error } = await supabase
          .from('products')
          .insert(productPayload)
          .select()
          .single()

        if (error) throw error

        productId = data.id
      }

      // Every variant (including hidden extra ones) keeps its ID.
      for (const v of editing.variants) {
        const weights = (v.weights_text || '')
          .split(',')
          .map((x) => Number(x.trim()))
          .filter((x) => Number.isInteger(x) && x > 0)

        const payload = {
          extra_images: v.extra_images || [],
          product_id: productId,
          name: v.name?.trim() || editing.name.trim(),
          price_per_kg: Number(v.price_per_kg),
          image_url: v.image_url || null,
          in_stock: v.in_stock,
          min_grams: Number(v.min_grams || 100),
          allowed_weights: weights.length ? weights : [250, 500, 750, 1000],
          weight_mode: v.weight_mode || 'fixed',
          restock_date: v.restock_date || null,
          restock_note: v.restock_note || null,
          image_path: v.image_path || null,
          image_fit: v.image_fit || 'contain',
          image_position: v.image_position || 'center',
        }

        if (v.id) {
          const { error } = await supabase
            .from('variants')
            .update(payload)
            .eq('id', v.id)

          if (error) throw error
        } else {
          const { error } = await supabase.from('variants').insert(payload)

          if (error) throw error
        }
      }

      setMessage('Product saved successfully.')
      setEditing(null)
      await loadProducts()
    } catch (error) {
      setMessage(error.message)
    }

    setBusy(false)
  }

  async function deleteProduct(product) {
    if (!confirm(`Delete ${product.name} and all its variants?`)) return

    setBusy(true)

    const { error: variantError } = await supabase
      .from('variants')
      .delete()
      .eq('product_id', product.id)

    if (variantError) {
      setMessage(variantError.message)
      setBusy(false)
      return
    }

    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', product.id)

    setMessage(error ? error.message : 'Product deleted.')

    await loadProducts()
    setBusy(false)
  }

  async function logout() {
    await supabase.auth.signOut()
    setUser(null)
  }

  const filteredProducts = products.filter((p) =>
    p.name?.toLowerCase().includes(search.toLowerCase())
  )

  const allVariants = products.flatMap((p) => p.variants || [])
  const inStock = allVariants.filter((v) => v.in_stock).length

  const categories = [
    ...new Set([
      ...Object.keys(DEFAULT_IMAGES),
      ...products.map((p) => p.category?.trim().toLowerCase()),
    ]),
  ].filter((category) => category && category !== 'other')

  if (loading) {
    return <main style={styles.page}>Loading...</main>
  }

  if (!user) {
    return (
      <main style={styles.page}>
        <div style={{ ...styles.card, maxWidth: 420, margin: '80px auto' }}>
          <h1 style={{ color: '#2f5d3a' }}>Dry Fruits Shop</h1>
          <h2>Admin Login</h2>

          <form onSubmit={login}>
            <label style={styles.label}>Email</label>
            <input
              style={styles.input}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label style={styles.label}>Password</label>
            <input
              style={styles.input}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button
              style={{ ...styles.button, width: '100%', marginTop: 20 }}
              disabled={busy}
            >
              {busy ? 'Signing in...' : 'Login'}
            </button>
          </form>

          {message && <p>{message}</p>}
        </div>
      </main>
    )
  }

  return (
    <main style={styles.page}>
      <div style={styles.container}>
        <header
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            marginBottom: 25,
          }}
        >
          <div>
            <h1 style={{ color: '#2f5d3a', marginBottom: 5 }}>
              Dry Fruits Admin
            </h1>
            <p style={{ color: '#777', margin: 0 }}>Manage your shop easily</p>
          </div>

          <button style={styles.danger} onClick={logout}>
            Logout
          </button>
        </header>

        {/* Dashboard statistics */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))',
            gap: 12,
          }}
        >
          {[
            ['Products', products.length],
            ['Variants', allVariants.length],
            ['In stock', inStock],
            ['Out of stock', allVariants.length - inStock],
          ].map(([label, value]) => (
            <div style={styles.card} key={label}>
              <p style={{ color: '#777', margin: 0 }}>{label}</p>
              <h2 style={{ color: '#2f5d3a' }}>{value}</h2>
            </div>
          ))}
        </div>

        {/* Product list */}
        <section style={styles.card}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
              flexWrap: 'wrap',
            }}
          >
            <h2 style={{ color: '#2f5d3a' }}>Products</h2>

            <button style={styles.button} onClick={startNewProduct}>
              + Add product
            </button>
          </div>

          <input
            style={styles.input}
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {filteredProducts.map((product) => (
            <div
              key={product.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                padding: '15px 0',
                borderBottom: '1px solid #eee',
                flexWrap: 'wrap',
              }}
            >
              <img
                src={
                  product.variants[0]?.image_url ||
                  fallbackImage(product.category)
                }
                alt={product.name}
                style={{
                  width: 65,
                  height: 65,
                  objectFit: 'contain',
                  borderRadius: 8,
                  background: '#e7efe4',
                }}
              />

              <div style={{ flex: 1 }}>
                <strong>{product.name}</strong>
                <p style={{ color: '#777', margin: '5px 0' }}>
                  ₹{product.variants[0]?.price_per_kg ?? '-'}/kg
                  {product.variants[0] && !product.variants[0].in_stock
                    ? ' · Out of stock'
                    : ''}
                </p>
              </div>

              <button style={styles.button} onClick={() => editProduct(product)}>
                Edit
              </button>

              <button
                style={styles.danger}
                onClick={() => deleteProduct(product)}
                disabled={busy}
              >
                Delete
              </button>
            </div>
          ))}

          {filteredProducts.length === 0 && <p>No products found.</p>}
        </section>

        {/* Product editor */}
        {editing && (
          <section
            style={{
              ...styles.card,
              position: 'fixed',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: 'min(900px, calc(100vw - 32px))',
              maxHeight: '90vh',
              overflowY: 'auto',
              zIndex: 1001,
              margin: 0,
              boxSizing: 'border-box',
              background: '#fffdf7',
              boxShadow: `
                0 0 0 100vmax rgba(0, 0, 0, 0.50),
                0 20px 60px rgba(0, 0, 0, 0.25)
              `,
            }}
          >
            <h2 style={{ color: '#2f5d3a' }}>
              {editing.id ? 'Edit product' : 'Add new product'}
            </h2>

            <form onSubmit={saveProduct}>
              <label style={styles.label}>Product name</label>
              <input
                style={styles.input}
                value={editing.name}
                onChange={(e) => changeProduct('name', e.target.value)}
                placeholder="e.g. Sukkari Dates"
                required
              />

              <label style={styles.label}>Category</label>
              <select
                style={styles.input}
                value={editing.category || 'other'}
                onChange={(e) => changeProduct('category', e.target.value)}
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </option>
                ))}
                <option value="other">Other</option>
                <option value="__new">+ Add new category</option>
              </select>

              {editing.category === '__new' && (
                <input
                  style={styles.input}
                  value={editing.newCategory || ''}
                  onChange={(e) => changeProduct('newCategory', e.target.value)}
                  placeholder="e.g. Walnuts"
                  required
                />
              )}
              {/* Only the first variant is shown for now. Other variants are kept as they are. */}
              {editing.variants.slice(0, 1).map((variant, index) => (
                <div
                  key={variant.id || index}
                  style={{
                    background: '#fffdf7',
                    border: '1px solid #e5dfd1',
                    borderRadius: 10,
                    padding: 16,
                    marginTop: 20,
                    marginBottom: 18,
                  }}
                >
                  <label style={{ ...styles.label, marginTop: 0 }}>
                    Price per kg (₹)
                  </label>
                  <input
                    style={styles.input}
                    type="number"
                    min="1"
                    value={variant.price_per_kg}
                    onChange={(e) =>
                      changeVariant(index, 'price_per_kg', e.target.value)
                    }
                    required
                  />

                  <label style={styles.label}>Photo</label>

                  <div
                    style={{
                      marginTop: 10,
                      background: '#e8f0e5',
                      height: 190,
                      borderRadius: 8,
                      overflow: 'hidden',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <img
                      src={variant.image_url || fallbackImage(editing.category)}
                      alt={editing.name}
                      onError={(e) => {
                        e.currentTarget.src = fallbackImage(editing.category)
                      }}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: variant.image_fit,
                        objectPosition: variant.image_position,
                      }}
                    />
                  </div>

                  <input
                    style={styles.input}
                    type="file"
                    accept="image/*"
                    onChange={(e) => uploadImage(index, e.target.files?.[0])}
                    disabled={busy}
                  />

                  <button
                    type="button"
                    style={{ ...styles.danger, marginTop: 10 }}
                    onClick={() => removeImage(index)}
                  >
                    Remove custom photo
                  </button>
                  <label style={styles.label}>More photos (slides)</label>
                  <input
                    style={styles.input}
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={busy}
                    onChange={(e) => {
                      addPhotos(index, e.target.files)
                      e.target.value = ''
                    }}
                  />
                  <div
                    style={{
                      display: 'flex',
                      gap: 8,
                      flexWrap: 'wrap',
                      marginTop: 8,
                    }}
                  >
                    {(variant.extra_images || []).map((url) => (
                      <div key={url}>
                        <img
                          src={url}
                          alt=""
                          width={80}
                          height={80}
                          style={{
                            objectFit: 'cover',
                            display: 'block',
                          }}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            changeVariant(
                              index,
                              'extra_images',
                              variant.extra_images.filter(
                                (image) => image !== url
                              )
                            )
                          }
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>

                  <label style={styles.label}>Photo fitting</label>
                  <select
                    style={styles.input}
                    value={variant.image_fit}
                    onChange={(e) =>
                      changeVariant(index, 'image_fit', e.target.value)
                    }
                  >
                    <option value="contain">Show entire photo</option>
                    <option value="cover">Fill photo area</option>
                  </select>

                  <label style={styles.label}>Photo position</label>
                  <select
                    style={styles.input}
                    value={variant.image_position}
                    onChange={(e) =>
                      changeVariant(index, 'image_position', e.target.value)
                    }
                  >
                    <option value="center">Center</option>
                    <option value="top">Top</option>
                    <option value="bottom">Bottom</option>
                    <option value="left">Left</option>
                    <option value="right">Right</option>
                  </select>

                  <label
                    style={{
                      ...styles.label,
                      display: 'flex',
                      gap: 10,
                      alignItems: 'center',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={variant.in_stock}
                      onChange={(e) =>
                        changeVariant(index, 'in_stock', e.target.checked)
                      }
                    />
                    Available in stock
                  </label>

                  {!variant.in_stock && (
                    <>
                      <label style={styles.label}>Restock date</label>
                      <input
                        style={styles.input}
                        type="date"
                        value={variant.restock_date || ''}
                        onChange={(e) =>
                          changeVariant(index, 'restock_date', e.target.value)
                        }
                      />

                      <label style={styles.label}>Restock note</label>
                      <input
                        style={styles.input}
                        value={variant.restock_note || ''}
                        onChange={(e) =>
                          changeVariant(index, 'restock_note', e.target.value)
                        }
                      />
                    </>
                  )}

                  <label
                    style={{
                      ...styles.label,
                      display: 'flex',
                      gap: 10,
                      alignItems: 'center',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={variant.weight_mode === 'custom'}
                      onChange={(e) =>
                        changeVariant(
                          index,
                          'weight_mode',
                          e.target.checked ? 'custom' : 'fixed'
                        )
                      }
                    />
                    Allow custom weight (customer types grams)
                  </label>

                  {variant.weight_mode === 'custom' ? (
                    <>
                      <label style={styles.label}>Minimum weight (grams)</label>
                      <input
                        style={styles.input}
                        type="number"
                        min="1"
                        value={variant.min_grams}
                        onChange={(e) =>
                          changeVariant(index, 'min_grams', e.target.value)
                        }
                      />
                    </>
                  ) : (
                    <>
                      <label style={styles.label}>
                        Available weights (grams)
                      </label>
                      <input
                        style={styles.input}
                        value={variant.weights_text}
                        onChange={(e) =>
                          changeVariant(index, 'weights_text', e.target.value)
                        }
                        placeholder="250, 500, 750, 1000"
                      />
                      <small>Separate each weight with a comma.</small>
                    </>
                  )}
                </div>
              ))}

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button type="submit" style={styles.button} disabled={busy}>
                  {busy ? 'Saving...' : 'Save product'}
                </button>

                <button
                  type="button"
                  style={{ ...styles.button, background: '#777' }}
                  onClick={() => setEditing(null)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        {message && (
          <div
            style={{
              padding: 14,
              background: '#e5efe2',
              color: '#2f5d3a',
              borderRadius: 8,
              marginTop: 15,
            }}
          >
            {message}
          </div>
        )}
      </div>
    </main>
  )
}
