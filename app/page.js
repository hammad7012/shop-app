import { supabase } from '../lib/supabase'
import ShopCatalogue from '../components/ShopCatalogue'

export const dynamic = 'force-dynamic'

export default async function Home() {
  const { data: products, error } = await supabase
    .from('products')
    .select(
      'id, name, variants(id, name, price_per_kg, weight_mode, allowed_weights, min_grams, in_stock, restock_date, restock_note, image_url)'
    )
    .order('id')
    .order('id', { referencedTable: 'variants' })

  if (error) {
    return <p>Error: {error.message}</p>
  }

  return <ShopCatalogue products={products} />
}