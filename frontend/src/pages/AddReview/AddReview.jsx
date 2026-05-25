import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Navbar from '../../components/Navbar/Navbar'
import { createComment, rateTrail } from '../../services/trailService'
import './AddReview.css'

function StarPicker({ value, onChange }) {
  const [hovered, setHovered] = useState(0)
  return (
    <div className="ar-star-picker">
      {[1, 2, 3, 4, 5].map((s) => (
        <span
          key={s}
          className={`ar-star ${s <= (hovered || value) ? 'ar-star-lit' : ''}`}
          onMouseEnter={() => setHovered(s)}
          onMouseLeave={() => setHovered(0)}
          onClick={() => onChange(s)}
        >
          ★
        </span>
      ))}
    </div>
  )
}

function AddReview() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [rating, setRating] = useState(0)
  const [texto, setTexto] = useState('')
  const [photo, setPhoto] = useState(null)
  const [photoPreview, setPhotoPreview] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handlePhoto = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setPhoto(file)
    setPhotoPreview(URL.createObjectURL(file))
  }

  const handleSubmit = async () => {
    if (rating === 0) { setError('Por favor selecciona una calificación.'); return }
    if (texto.trim().length < 5) { setError('El comentario debe tener al menos 5 caracteres.'); return }

    setLoading(true)
    setError('')
    try {
      await Promise.all([
        createComment(id, texto, photo),   // foto se sube al servidor y se guarda en MongoDB
        rateTrail(id, rating),
      ])
      navigate(`/trails/${id}/reviews`)
    } catch (err) {
      setError(err.response?.data?.message || 'Error al publicar la reseña.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="ar-page">
      <Navbar />

      <div className="ar-header">
        <button className="ar-back" onClick={() => navigate(-1)}>←</button>
        <div>
          <h1>Agregar Reseña</h1>
          <p>Comparte tu experiencia con la comunidad</p>
        </div>
      </div>

      <div className="ar-body">
        {error && <div className="ar-error">{error}</div>}

        {/* Rating */}
        <div className="ar-section">
          <h2>Califica este sendero</h2>
          <StarPicker value={rating} onChange={setRating} />
          {rating > 0 && (
            <p className="ar-rating-label">
              {['', 'Muy malo', 'Malo', 'Regular', 'Bueno', 'Excelente'][rating]} ({rating}/5)
            </p>
          )}
        </div>

        {/* Comment */}
        <div className="ar-section">
          <h2>Cuéntanos tu experiencia</h2>
          <textarea
            placeholder="Describe tu experiencia en este sendero. ¿Qué te gustó? ¿Qué consejos darías a otros visitantes?"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            maxLength={500}
            rows={5}
          />
          <span className="ar-char-count">{texto.length} / 500 caracteres</span>
        </div>

        {/* Photo */}
        <div className="ar-section">
          <h2>Agrega fotos <span className="ar-optional">(opcional)</span></h2>
          <label className="ar-photo-drop">
            {photoPreview ? (
              <img src={photoPreview} alt="preview" className="ar-photo-preview" />
            ) : (
              <>
                <span className="ar-photo-icon">📷</span>
                <span className="ar-photo-label">Haz clic para subir fotos</span>
                <span className="ar-photo-hint">PNG, JPG hasta 10MB</span>
              </>
            )}
            <input type="file" accept="image/*" onChange={handlePhoto} style={{ display: 'none' }} />
          </label>
          {photoPreview && (
            <button className="ar-remove-photo" onClick={() => { setPhoto(null); setPhotoPreview(null) }}>
              ✕ Quitar foto
            </button>
          )}
        </div>

        <button className="ar-submit" onClick={handleSubmit} disabled={loading}>
          {loading ? 'Publicando...' : '🚀 Publicar Reseña'}
        </button>

        <div className="ar-note">
          💾 Tu reseña y foto se guardan en la base de datos y serán visibles para toda la comunidad.
        </div>
      </div>
    </div>
  )
}

export default AddReview
