import { useEffect, useState } from 'react'
import {
  UserRound,
  Mail,
  Phone,
  ShieldCheck,
  CalendarDays,
  Edit,
  X,
  Save,
  Camera,
} from 'lucide-react'
import { request, imageUrl } from '../services/api'
import './Profile.css'

const roleLabels = {
  farmer: 'Farmer',
  buyer: 'Buyer',
  seller: 'Seller',
  vendor: 'Agro Vendor',
}


export default function Profile() {
  const [user, setUser] = useState(null)
  const [form, setForm] = useState({ fullName: '', phone: '' })
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [photoUploading, setPhotoUploading] = useState(false)
  const [photoPreview, setPhotoPreview] = useState('')
  const [selectedPhoto, setSelectedPhoto] = useState(null)

  useEffect(() => {
    async function loadProfile() {
      try {
        const data = await request('/api/auth/me')
        const profile = data.user
        setUser(profile)
        setForm({
          fullName: profile.fullName || '',
          phone: profile.phone || '',
        })
      } catch (err) {
        setError(err.message || 'Unable to load profile.')
      } finally {
        setLoading(false)
      }
    }

    loadProfile()
  }, [])



function handlePhotoChange(e) {
  const file = e.target.files?.[0]

  if (!file) return

  setError('')
  setMessage('')

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']

  if (!allowedTypes.includes(file.type)) {
    setError('Only JPG, PNG and WEBP images are allowed.')
    e.target.value = ''
    return
  }

  if (file.size > 5 * 1024 * 1024) {
    setError('Photo size must be less than 5 MB.')
    e.target.value = ''
    return
  }

  setSelectedPhoto(file)
  setPhotoPreview(URL.createObjectURL(file))
}


async function uploadProfilePhoto() {
  if (!selectedPhoto) {
    setError('Please select a photo first.')
    return
  }

  setPhotoUploading(true)
  setError('')
  setMessage('')

  try {
    const formData = new FormData()
    formData.append('profileImage', selectedPhoto)

    const data = await request('/api/auth/profile-photo', {
      method: 'POST',
      body: formData,
    })

    setUser(data.user)
    setSelectedPhoto(null)
    setPhotoPreview('')
    setMessage('Profile photo updated successfully.')
  } catch (err) {
    setError(err.message || 'Unable to upload profile photo.')
  } finally {
    setPhotoUploading(false)
  }
}

  function startEditing() {
    setForm({
      fullName: user.fullName || '',
      phone: user.phone || '',
    })
    setError('')
    setMessage('')
    setEditing(true)
  }

  function cancelEditing() {
    setForm({
      fullName: user.fullName || '',
      phone: user.phone || '',
    })
    setEditing(false)
    setError('')
  }

  async function saveProfile(e) {
    e.preventDefault()
    setError('')
    setMessage('')

    if (form.fullName.trim().length < 2) {
      setError('Name must contain at least 2 characters.')
      return
    }

    if (form.phone.trim() && !/^[0-9]{10}$/.test(form.phone.trim())) {
      setError('Please enter a valid 10-digit phone number.')
      return
    }

    setSaving(true)

    try {
      const data = await request('/api/auth/me', {
        method: 'PATCH',
        body: JSON.stringify({
          fullName: form.fullName,
          phone: form.phone,
        }),
      })

      setUser(data.user)
      setForm({
        fullName: data.user.fullName || '',
        phone: data.user.phone || '',
      })
      setEditing(false)
      setMessage('Your profile has been updated successfully.')
    } catch (err) {
      setError(err.message || 'Unable to update profile.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <section className="profile-page"><p>Loading your profile...</p></section>
  }

  if (!user) {
    return <section className="profile-page"><div className="profile-alert error">{error || 'Profile not found.'}</div></section>
  }

  const initials = (user.fullName || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')

  const joinedDate = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : 'Not available'

  return (
    <section className="profile-page">
      <div className="profile-heading">
        <span className="eyebrow">MY ACCOUNT</span>
        <h1>My Profile</h1>
        <p>View and manage your KrishiConnect account information.</p>
      </div>

      {error && <div className="profile-alert error">{error}</div>}
      {message && <div className="profile-alert success">{message}</div>}

      <div className="profile-card">
        <div className="profile-cover" />

        <div className="profile-main">
          <div className="profile-photo-section">
            <div className="profile-avatar">
              {photoPreview || user.profileImage ? (
                <img
                  src={photoPreview || imageUrl(user.profileImage)}
                  alt="Profile"
                />
              ) : (
                initials
              )}
            </div>

            <label className="profile-photo-label">
              <Camera size={16} />
              Change Photo
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoChange}
                hidden
              />
            </label>

            {selectedPhoto && (
              <button
                type="button"
                className="profile-save-btn"
                onClick={uploadProfilePhoto}
                disabled={photoUploading}
              >
                <Camera size={16} />
                {photoUploading ? 'Uploading...' : 'Upload Photo'}
              </button>
            )}
          </div>



          <div className="profile-identity">
            <h2>{user.fullName}</h2>
            <span className="profile-role">
              <ShieldCheck size={15} />
              {roleLabels[user.role] || user.role}
            </span>
          </div>

          {!editing && (
            <button className="profile-edit-btn" onClick={startEditing}>
              <Edit size={16} /> Edit Profile
            </button>
          )}
        </div>

        {editing ? (
          <form className="profile-form" onSubmit={saveProfile}>
            <h3>Edit your details</h3>

            <label>
              Full Name
              <input
                type="text"
                value={form.fullName}
                onChange={(e) =>
                  setForm({ ...form, fullName: e.target.value })
                }
                minLength={2}
                maxLength={80}
                required
              />
            </label>

            <label>
              Phone Number
              <input
                type="tel"
                value={form.phone}
                onChange={(e) =>
                  setForm({
                    ...form,
                    phone: e.target.value.replace(/\D/g, '').slice(0, 10),
                  })
                }
                maxLength={10}
                placeholder="Enter 10-digit phone number"
              />
            </label>

            <div className="profile-form-actions">
              <button
                type="button"
                className="profile-cancel-btn"
                onClick={cancelEditing}
              >
                <X size={16} /> Cancel
              </button>

              <button
                type="submit"
                className="profile-save-btn"
                disabled={saving}
              >
                <Save size={16} />
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        ) : (
          <div className="profile-details">
            <h3>Personal Information</h3>

            <div className="profile-detail-grid">
              <div className="profile-detail-item">
                <span className="profile-detail-icon"><UserRound /></span>
                <div><small>Full Name</small><b>{user.fullName}</b></div>
              </div>

              <div className="profile-detail-item">
                <span className="profile-detail-icon"><Mail /></span>
                <div><small>Email Address</small><b>{user.email}</b></div>
              </div>

              <div className="profile-detail-item">
                <span className="profile-detail-icon"><Phone /></span>
                <div><small>Phone Number</small><b>{user.phone || 'Not added'}</b></div>
              </div>

              <div className="profile-detail-item">
                <span className="profile-detail-icon"><ShieldCheck /></span>
                <div><small>Account Role</small><b>{roleLabels[user.role] || user.role}</b></div>
              </div>

              <div className="profile-detail-item">
                <span className="profile-detail-icon"><CalendarDays /></span>
                <div><small>Member Since</small><b>{joinedDate}</b></div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
