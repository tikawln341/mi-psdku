// src/pages/ProductDetailPage.jsx
// Halaman detail: informasi produk, tombol masuk keranjang, hapus (khusus admin), dan daftar review.
import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { getProductDetail } from '../api/aggregate'
import { addToCart } from '../api/cartApi'
import { deleteProduct } from '../api/productApi'
import { useAuth } from '../auth/AuthContext'
import AsyncView from '../components/AsyncView'
import ReviewForm from '../components/ReviewForm'
import StarRating from '../components/StarRating'
import { useAsync } from '../hooks/useAsync'
import { describeError, formatRupiah } from '../utils/format'
import { getProductMedia } from '../utils/productAssets'

export default function ProductDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const { loading, data, error, reload } = useAsync(() => getProductDetail(id), [id])

  const [quantity, setQuantity] = useState('1')
  const [cartMessage, setCartMessage] = useState(null)

  async function handleAddToCart() {
    if (!user) {
      navigate('/login', { state: { from: location.pathname } })
      return
    }
    const amount = Math.max(1, Number(quantity) || 1)
    try {
      await addToCart(user.id, Number(id), amount)
      setCartMessage({ type: 'success', text: 'Produk masuk ke keranjang.' })
    } catch (err) {
      setCartMessage({ type: 'error', text: describeError(err) })
    }
  }

  async function handleDelete() {
    try {
      await deleteProduct(id)
      navigate('/')
    } catch (err) {
      setCartMessage({ type: 'error', text: describeError(err) })
    }
  }

  const media = data ? getProductMedia(data.product) : null

  return (
    <section>
      <Link to="/" className="back-link">
        &larr; Kembali ke daftar produk
      </Link>

      <AsyncView loading={loading} error={error} onRetry={reload}>
        {data && (
          <>
            <div className="detail-layout">
              <div className="detail-image-box">
                <img src={media.image} alt={data.product.name} />
              </div>

              <div className="detail-info">
                <span className="detail-category">{media.category}</span>
                <h1>{data.product.name}</h1>

                {data.reviews && (
                  <div className="detail-rating-row">
                    <StarRating
                      average={data.reviews.summary.average_rating}
                      total={data.reviews.summary.total_reviews}
                    />
                  </div>
                )}

                <p className="detail-price">{formatRupiah(data.product.price)}</p>
                <p className="muted">Stok: {data.product.stock} unit</p>

                <div className="detail-desc-box">
                  <h3>Deskripsi Produk</h3>
                  <p>{data.product.description || 'Tidak ada deskripsi produk.'}</p>
                </div>

                <div className="actions">
                  <input
                    type="number"
                    min="1"
                    value={quantity}
                    aria-label="Jumlah"
                    onChange={(e) => setQuantity(e.target.value)}
                  />
                  <button type="button" onClick={handleAddToCart}>
                    Masukkan ke keranjang
                  </button>
                  {user?.role === 'admin' && (
                    <button type="button" className="danger" onClick={handleDelete}>
                      Hapus produk
                    </button>
                  )}
                </div>

                {cartMessage && (
                  <p className={`alert alert-${cartMessage.type}`}>{cartMessage.text}</p>
                )}
              </div>
            </div>

            <div className="review-section">
              <h2>Review</h2>
              {data.reviews ? (
                <ul className="reviews">
                  {data.reviews.reviews.map((review) => (
                    <li key={review.id}>
                      <StarRating average={review.rating} total={1} compact />
                      <p>{review.comment || <em className="muted">Tanpa komentar</em>}</p>
                      <small className="muted">
                        User {review.user_id},{' '}
                        {new Date(review.created_at).toLocaleDateString('id-ID')}
                      </small>
                    </li>
                  ))}
                  {data.reviews.reviews.length === 0 && (
                    <li className="muted">Belum ada review.</li>
                  )}
                </ul>
              ) : (
                <p className="alert alert-error">Review tidak dapat dimuat saat ini.</p>
              )}

              <ReviewForm productId={Number(id)} onCreated={reload} />
            </div>
          </>
        )}
      </AsyncView>
    </section>
  )
} 