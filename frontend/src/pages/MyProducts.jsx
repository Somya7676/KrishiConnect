
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Edit,
  Trash2,
  CheckCircle,
  RotateCcw,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { request, imageUrl } from '../services/api'
import './MyProducts.css'

const emptyForm = {
  name: '',
  category: 'equipment',
  price: '',
  quantity: '',
  description: '',
  location: '',
  sellerPhone: '',
}

export default function MyProducts() {
  const [items, setItems] = useState([])
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [imageIndexes, setImageIndexes] = useState({})

  async function loadProducts() {
    setBusy(true)
    setError('')

    try {
      const data = await request('/api/products/my/list')
      setItems(data.products || data.data || [])
    } catch (err) {
      setError(err.message || 'Unable to load your products.')
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    loadProducts()
  }, [])

  function startEdit(product) {
    setError('')
    setMessage('')
    setEditingId(product._id)

    setForm({
      name: product.name || '',
      category: product.category || 'equipment',
      price: String(product.price ?? ''),
      quantity: product.quantity || '',
      description: product.description || '',
      location: product.location || '',
      sellerPhone: product.sellerPhone || '',
    })

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function cancelEdit() {
    setEditingId(null)
    setForm(emptyForm)
  }

  async function saveEdit(e) {
    e.preventDefault()
    setError('')
    setMessage('')

    if (!/^[0-9]{10}$/.test(form.sellerPhone)) {
      setError('Please enter a valid 10-digit seller phone number.')
      return
    }

    if (!Number.isFinite(Number(form.price)) || Number(form.price) < 0) {
      setError('Please enter a valid product price.')
      return
    }

    setSaving(true)

    try {
      const payload = {
        ...form,
        price: Number(form.price),
      }

      const data = await request(`/api/products/${editingId}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      })

      setItems((current) =>
        current.map((product) =>
          product._id === editingId
            ? { ...product, ...(data.product || payload) }
            : product
        )
      )

      setMessage('Product updated successfully.')
      cancelEdit()
    } catch (err) {
      setError(err.message || 'Unable to update product.')
    } finally {
      setSaving(false)
    }
  }

  async function deleteProduct(product) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"? This action cannot be undone.`
    )

    if (!confirmed) return

    setError('')
    setMessage('')

    try {
      await request(`/api/products/${product._id}`, {
        method: 'DELETE',
      })

      setItems((current) =>
        current.filter((item) => item._id !== product._id)
      )

      setMessage('Product deleted successfully.')
    } catch (err) {
      setError(err.message || 'Unable to delete product.')
    }
  }

  async function toggleStatus(product) {
    const nextStatus = product.status === 'sold' ? 'active' : 'sold'

    setError('')
    setMessage('')

    try {
      const data = await request(`/api/products/${product._id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: nextStatus }),
      })

      setItems((current) =>
        current.map((item) =>
          item._id === product._id
            ? { ...item, status: data.product?.status || nextStatus }
            : item
        )
      )

      setMessage(
        nextStatus === 'sold'
          ? 'Product marked as sold.'
          : 'Product is active again.'
      )
    } catch (err) {
      setError(err.message || 'Unable to update product status.')
    }
  }

  function changeImage(productId, direction, total) {
    setImageIndexes((current) => {
      const oldIndex = current[productId] || 0
      const nextIndex =
        (oldIndex + direction + total) % total

      return { ...current, [productId]: nextIndex }
    })
  }

  return (
    <section className="my-products">
      <div className="my-products-head">
        <div>
          <span className="eyebrow">SELLER DASHBOARD</span>
          <h1>My product listings</h1>
          <p>Manage the products you have shared with the community.</p>
        </div>

        <Link to="/sell" className="primary-btn">
          + Add product
        </Link>
      </div>

      {error && <div className="form-message">{error}</div>}
      {message && <div className="product-success">{message}</div>}

      {editingId && (
        <form className="edit-product-form" onSubmit={saveEdit}>
          <div className="edit-form-heading">
            <div>
              <span className="eyebrow">PRODUCT MANAGEMENT</span>
              <h2>Edit product</h2>
            </div>

            <button
              type="button"
              className="icon-action"
              onClick={cancelEdit}
              aria-label="Close edit form"
            >
              <X />
            </button>
          </div>

          <div className="edit-form-grid">
            <label>
              Product name *
              <input
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                required
                maxLength={120}
              />
            </label>

            <label>
              Category *
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value })
                }
                required
              >
                <option value="equipment">Farm Equipment</option>
                <option value="livestock">Livestock</option>
                <option value="seeds">Seeds</option>
                <option value="agro-shops">Agro Supplies</option>
              </select>
            </label>

            <label>
              Price (INR) *
              <input
                type="number"
                min="0"
                value={form.price}
                onChange={(e) =>
                  setForm({ ...form, price: e.target.value })
                }
                required
              />
            </label>

            <label>
              Quantity *
              <input
                value={form.quantity}
                onChange={(e) =>
                  setForm({ ...form, quantity: e.target.value })
                }
                required
              />
            </label>

            <label>
              Location *
              <input
                value={form.location}
                onChange={(e) =>
                  setForm({ ...form, location: e.target.value })
                }
                required
              />
            </label>

            <label>
              Seller phone *
              <input
                type="tel"
                value={form.sellerPhone}
                onChange={(e) =>
                  setForm({
                    ...form,
                    sellerPhone: e.target.value.replace(/\D/g, '').slice(0, 10),
                  })
                }
                maxLength={10}
                pattern="[0-9]{10}"
                required
              />
            </label>

            <label className="edit-full-width">
              Description *
              <textarea
                rows="4"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                maxLength={3000}
                required
              />
            </label>
          </div>

          <div className="edit-form-actions">
            <button
              type="button"
              className="secondary-action"
              onClick={cancelEdit}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="primary-btn"
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        </form>
      )}

      {busy ? (
        <p className="products-loading">Loading your products...</p>
      ) : items.length ? (
        <div className="listing-grid">
          {items.map((product) => {
            const id = product._id
            const images = (product.images || [])
              .filter(Boolean)
              .map((image) => imageUrl(image))

            if (!images.length && product.image) {
              images.push(imageUrl(product.image))
            }

            const activeIndex = imageIndexes[id] || 0
            const isSold = product.status === 'sold'

            return (
              <article className="listing-card" key={id}>
                <div className="my-product-image-wrap">
                  <Link to={`/product/${id}`} className="my-product-main-image">
                    {images.length ? (
                      <img
                        src={images[activeIndex] || images[0]}
                        alt={product.name}
                      />
                    ) : (
                      <div className="my-product-no-image">
                        No image available
                      </div>
                    )}
                  </Link>

                  {images.length > 1 && (
                    <>
                      <button
                        type="button"
                        className="my-image-arrow my-image-prev"
                        onClick={() => changeImage(id, -1, images.length)}
                        aria-label="Previous image"
                      >
                        <ChevronLeft size={18} />
                      </button>

                      <button
                        type="button"
                        className="my-image-arrow my-image-next"
                        onClick={() => changeImage(id, 1, images.length)}
                        aria-label="Next image"
                      >
                        <ChevronRight size={18} />
                      </button>

                      <span className="my-image-count">
                        {activeIndex + 1}/{images.length}
                      </span>
                    </>
                  )}

                  <span className={`product-status ${isSold ? 'sold' : ''}`}>
                    {isSold ? 'SOLD' : 'ACTIVE'}
                  </span>
                </div>

                <div className="listing-card-content">
                  <small>{product.category}</small>
                  <h3>{product.name}</h3>
                  <b className="my-product-price">₹ {product.price}</b>
                  <p className="my-product-location">
                    {product.location || 'Location not specified'}
                  </p>

                  <div className="my-product-actions">
                    <button
                      type="button"
                      className="edit-action"
                      onClick={() => startEdit(product)}
                    >
                      <Edit size={15} /> Edit
                    </button>

                    <button
                      type="button"
                      className="status-action"
                      onClick={() => toggleStatus(product)}
                    >
                      {isSold ? (
                        <><RotateCcw size={15} /> Mark Active</>
                      ) : (
                        <><CheckCircle size={15} /> Mark Sold</>
                      )}
                    </button>

                    <button
                      type="button"
                      className="delete-action"
                      onClick={() => deleteProduct(product)}
                    >
                      <Trash2 size={15} /> Delete
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="empty-state">
          You haven't listed any products yet.{' '}
          <Link to="/sell">Create your first listing.</Link>
        </div>
      )}
    </section>
  )
}
