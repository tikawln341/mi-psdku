// src/api/aggregate.js
import { getCart } from './cartApi'
import { getProduct } from './productApi'
import { getProductReviews } from './reviewApi'

const GATEWAY_URL = import.meta.env.VITE_PRODUCT_URL || 'http://localhost:8080'

// Daftar produk beserta ringkasan rating.
// Cukup 1 panggilan ke endpoint agregasi /catalog di API Gateway.
export async function getProductsWithRating() {
  const res = await fetch(`${GATEWAY_URL}/catalog`)
  if (!res.ok) throw new Error('Gagal mengambil katalog produk')
  const json = await res.json()
  return json.data || json
}

// Detail satu produk beserta review-nya. Produk wajib ada, review boleh gagal.
export async function getProductDetail(productId) {
  const [productResult, reviewResult] = await Promise.allSettled([
    getProduct(productId),
    getProductReviews(productId),
  ])

  if (productResult.status === 'rejected') throw productResult.reason

  return {
    product: productResult.value,
    reviews: reviewResult.status === 'fulfilled' ? reviewResult.value : null,
  }
}

// Isi keranjang beserta nama dan harga tiap produk.
export async function getCartDetail(userId) {
  const cart = await getCart(userId)
  const items = await Promise.all(
    cart.items.map(async (item) => {
      try {
        const product = await getProduct(item.product_id)
        return { ...item, product }
      } catch {
        return { ...item, product: null }
      }
    }),
  )

  const totalPrice = items.reduce(
    (sum, item) => sum + (item.product ? Number(item.product.price) * item.quantity : 0),
    0,
  )

  return { items, totalPrice }
}