import { supabase } from '../lib/supabase'

export const dynamic = 'force-dynamic'

export default async function Home() {
  const { data: products, error } = await supabase
    .from('products')
    .select('id, name, variants(id, name, price_per_kg, in_stock)')

  if (error) {
    return <p>Error: {error.message}</p>
  }

  return (
    <main style={{ padding: 24 }}>
      <h1>Dry Fruits Shop</h1>
      {products.map((p) => (
        <section key={p.id} style={{ marginBottom: 24 }}>
          <h2>{p.name}</h2>
          <ul>
            {p.variants.map((v) => (
              <li key={v.id}>
                {v.name} - ₹{v.price_per_kg}/kg {v.in_stock ? '' : '(out of stock)'}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  )
}