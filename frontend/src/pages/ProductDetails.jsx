
import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react'
import { request, imageUrl } from '../services/api'
import './ProductDetails.css'

export default function ProductDetails() {
  const { id } = useParams()
  const [item, setItem] = useState(null)
  const [error, setError] = useState('')
  const [activeImage, setActiveImage] = useState(0)

  useEffect(() => {
    setItem(null)
    setError('')
    setActiveImage(0)

    request(`/api/products/${id}`)
      .then((data) => setItem(data.product || data.data || data))
      .catch((err) => setError(err.message))
  }, [id])

  if (error) {
    return <div className="detail-wrap">{error}</div>
  }

  if (!item) {
    return <div className="detail-wrap">Loading product...</div>
  }

  const images = (item.images || [])
    .filter(Boolean)
    .map((image) => imageUrl(image))

  if (images.length === 0 && item.image) {
    images.push(imageUrl(item.image))
  }

  const currentImage = images[activeImage] || ''

  function previousImage() {
    setActiveImage((current) =>
      current === 0 ? images.length - 1 : current - 1
    )
  }

  function nextImage() {
    setActiveImage((current) =>
      current === images.length - 1 ? 0 : current + 1
    )
  }

  return (
    <section className="detail-wrap">
      <Link to="/marketplace" className="back-link">
        <ArrowLeft size={16} />
        Back to marketplace
      </Link>

      <div className="detail-card">
        <div className="product-gallery">
          <div className="main-image-wrap">
            {currentImage ? (
              <img
                className="main-product-image"
                src={currentImage}
                alt={item.name || 'Product'}
              />
            ) : (
              <div className="no-product-image">No image available</div>
            )}

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  className="gallery-arrow gallery-prev"
                  onClick={previousImage}
                  aria-label="Previous image"
                >
                  <ChevronLeft />
                </button>

                <button
                  type="button"
                  className="gallery-arrow gallery-next"
                  onClick={nextImage}
                  aria-label="Next image"
                >
                  <ChevronRight />
                </button>

                <span className="image-counter">
                  {activeImage + 1} / {images.length}
                </span>
              </>
            )}
          </div>

          {images.length > 1 && (
            <div className="image-thumbnails">
              {images.map((image, index) => (
                <button
                  type="button"
                  key={`${image}-${index}`}
                  className={`thumbnail ${activeImage === index ? 'active' : ''}`}
                  onClick={() => setActiveImage(index)}
                  aria-label={`View image ${index + 1}`}
                >
                  <img src={image} alt={`${item.name} ${index + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="detail-info">
          <span className="eyebrow">
            {item.category || 'AGRICULTURE PRODUCT'}
          </span>

          <h1>{item.name || item.title}</h1>

          <strong className="detail-price">
            ₹ {item.price ?? 'Contact seller'}
          </strong>

          <p>
            {item.description ||
              'Contact the seller for more product information.'}
          </p>

          <div className="detail-meta">
            <span>Location</span>
            <b>{item.location || 'Not specified'}</b>
          </div>

          <div className="detail-meta">
            <span>Availability</span>
            <b>{item.quantity ?? 'Contact seller'}</b>
          </div>

          {item.sellerPhone && (
            <div className="detail-meta">
              <span>Seller phone</span>
              <b>{item.sellerPhone}</b>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
