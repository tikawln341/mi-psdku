import express from 'express'
import cors from 'cors'
import { createProxyMiddleware } from 'http-proxy-middleware'

const app = express()
app.use(cors())

const PRODUCT_URL = process.env.PRODUCT_SERVICE_URL || 'http://localhost:3000'
const CART_URL = process.env.CART_SERVICE_URL || 'http://localhost:3001'
const REVIEW_URL = process.env.REVIEW_SERVICE_URL || 'http://localhost:3002'

// Endpoint Agregasi: Menggabungkan daftar produk + rata-rata rating
app.get('/catalog', async (_req, res) => {
  try {
    const prodRes = await fetch(`${PRODUCT_URL}/products`)
    if (!prodRes.ok) {
      return res.status(503).json({ message: 'Product service tidak tersedia' })
    }
    const prodJson = await prodRes.json()
    const products = prodJson.data || prodJson

    const catalog = await Promise.all(
      products.map(async (product) => {
        try {
          const revRes = await fetch(`${REVIEW_URL}/reviews/product/${product.id}`)
          if (!revRes.ok) return { ...product, rating: null }
          const revJson = await revRes.json()
          const summary = revJson.data?.summary || revJson.summary || null
          return { ...product, rating: summary }
        } catch {
          return { ...product, rating: null }
        }
      })
    )

    res.json({
      message: 'Berhasil mengambil katalog produk',
      data: catalog,
    })
  } catch {
    res.status(503).json({ message: 'Gagal menghubungi product service' })
  }
})

// Routing Proxy ke masing-masing microservice
const routes = {
  '/products': PRODUCT_URL,
  '/carts': CART_URL,
  '/reviews': REVIEW_URL,
}

for (const [path, target] of Object.entries(routes)) {
  app.use(createProxyMiddleware({ target, changeOrigin: true, pathFilter: path }))
}

app.listen(8080, (error) => {
  if (error) {
    console.error(`Gateway gagal berjalan: ${error.message}`)
    process.exit(1)
  }
  console.log('Gateway di http://localhost:8080')
})