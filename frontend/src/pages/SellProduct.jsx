
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { UploadCloud, PackageCheck } from 'lucide-react'
import { request } from '../services/api'
import './SellProduct.css'

export default function SellProduct() {
  const [form, setForm] = useState({
    name: '',
    category: 'equipment',
    price: '',
    quantity: '1',
    description: '',
    location: '',
  })

  const [sellerPhone, setSellerPhone] = useState('')
  const [files, setFiles] = useState([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [loadingProfile, setLoadingProfile] = useState(true)

  const nav = useNavigate()

  useEffect(() => {
    async function loadProfile() {
      try {
        const data = await request('/api/auth/me')
        setSellerPhone(data.user?.phone || '')
      } catch (err) {
        setError(err.message || 'Unable to load your profile.')
      } finally {
        setLoadingProfile(false)
      }
    }

    loadProfile()
  }, [])

  function handleFiles(e) {
    const selectedFiles = Array.from(e.target.files || [])

    if (selectedFiles.length > 5) {
      setError('You can upload a maximum of 5 images.')
      e.target.value = ''
      setFiles([])
      return
    }

    setError('')
    setFiles(selectedFiles)
  }

  async function submit(e) {
    e.preventDefault()
    setError('')

    if (!/^[0-9]{10}$/.test(sellerPhone)) {
    setError('Please enter a valid 10-digit seller phone number.')
    return
    }

    if (files.length > 5) {
      setError('You can upload a maximum of 5 images.')
      return
    }

    setBusy(true)

    try {
      const body = new FormData()

      Object.entries(form).forEach(([key, value]) => {
        body.append(key, value)
      })

      body.append('sellerPhone', sellerPhone)

      files.forEach((file) => {
        body.append('images', file)
      })

      await request('/api/products', {
        method: 'POST',
        body,
      })

      nav('/my-products')
    } catch (err) {
      setError(err.message || 'Unable to publish product.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="sell-page">
      <div className="sell-heading">
        <span className="eyebrow">SELL ON KRISHICONNECT</span>
        <h1>Create a product listing</h1>
        <p>Share your agricultural product with buyers in your community.</p>
      </div>

      <form className="sell-card" onSubmit={submit}>
        <div className="sell-card-title">
          <span><PackageCheck /></span>
          <div>
            <h2>Product information</h2>
            <p>Enter clear and accurate details about your listing.</p>
          </div>
        </div>

        <div className="sell-fields">
          <div className="field">
            <label>Product name *</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Farm tractor"
              required
            />
          </div>

          <div className="field">
            <label>Category *</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              <option value="equipment">Farm Equipment</option>
              <option value="livestock">Livestock</option>
              <option value="seeds">Seeds</option>
              <option value="agro-shops">Agro Supplies</option>
            </select>
          </div>

          <div className="field">
            <label>Price (INR) *</label>
            <input
              type="number"
              min="0"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              placeholder="Enter price"
              required
            />
          </div>

          <div className="field">
            <label>Quantity *</label>
            <input
              type="number"
              min="1"
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              required
            />
          </div>

          <div className="field full">
            <label>Location *</label>
            <input
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="City / District"
              required
            />
          </div>

          <div className="field full">
            <label>Description *</label>
            <textarea
              rows="5"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe condition, features and other important details..."
              required
            />
          </div>

        <div className="field full">
        <label>Seller phone number *</label>
        <input
            type="tel"
            value={sellerPhone}
            onChange={(e) =>
            setSellerPhone(e.target.value.replace(/\D/g, '').slice(0, 10))
            }
            placeholder="Enter your 10-digit phone number"
            pattern="[0-9]{10}"
            title="Please enter a valid 10-digit phone number"
            maxLength={10}
            required
        />
        <small>You can edit your contact number before publishing.</small>
        </div>

          <div className="field full">
            <label>Product images (maximum 5)</label>

            <label className="upload-zone">
              <UploadCloud size={28} />
              <b>
                {files.length
                  ? `${files.length} image(s) selected`
                  : 'Choose product images to upload'}
              </b>
              <small>PNG, JPG or WEBP — maximum 5 images</small>

              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                multiple
                onChange={handleFiles}
              />
            </label>

            {files.length > 0 && (
              <ul>
                {files.map((file, index) => (
                  <li key={`${file.name}-${index}`}>{file.name}</li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {error && <div className="form-message">{error}</div>}

        <div className="sell-actions">
          <p>Review your details before publishing.</p>
          <button
            className="primary-btn"
            disabled={busy || loadingProfile || !sellerPhone}
          >
            {busy ? 'Publishing...' : 'Publish listing'}
          </button>
        </div>
      </form>
    </section>
  )
}
