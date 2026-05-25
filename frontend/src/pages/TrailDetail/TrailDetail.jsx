import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Navbar from '../../components/Navbar/Navbar'
import { getTrailById, rateTrail, toggleFavorite } from '../../services/trailService'
import { startActivity } from '../../services/activityService'
import { useAuth } from '../../context/AuthContext'
import './TrailDetail.css'

const DIFFICULTY_LABELS = { facil: 'Fácil', moderada: 'Moderada', dificil: 'Difícil', experto: 'Experto' }
const TERRAIN_LABELS = { asfalto: 'Asfalto', tierra: 'Tierra', montaña: 'Montaña', mixto: 'Mixto' }

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900&q=80'

function StarPicker({ value, onChange }) {
  const [hovered, setHovered] = useState(0)
  return (
    <div className="star-picker">
      {[1, 2, 3, 4, 5].map((s) => (
        <span
          key={s}
          className={`picker-star ${s <= (hovered || value) ? 'lit' : ''}`}
          onMouseEnter={() => setHovered(s)}
          onMouseLeave={() => setHovered(0)}
          onClick={() => onChange(s)}
        >★</span>
      ))}
    </div>
  )
}

function TrailDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()

  const [trail, setTrail] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [userRating, setUserRating] = useState(0)
  const [ratingMsg, setRatingMsg] = useState('')
  const [isFav, setIsFav] = useState(false)
  const [favLoading, setFavLoading] = useState(false)

  const [startMsg, setStartMsg] = useState('')
  const [starting, setStarting] = useState(false)

  useEffect(() => { fetchTrail() }, [id])

  const fetchTrail = async () => {
    setLoading(true)
    try {
      const res = await getTrailById(id)
      setTrail(res.data.data)
    } catch {
      setError('No se pudo cargar la ruta.')
    } finally {
      setLoading(false)
    }
  }

  const handleRate = async (stars) => {
    if (!isAuthenticated) { navigate('/login'); return }
    setUserRating(stars)
    try {
      await rateTrail(id, stars)
      setRatingMsg('¡Calificación guardada!')
      fetchTrail()
      setTimeout(() => setRatingMsg(''), 2500)
    } catch {
      setRatingMsg('Error al guardar calificación.')
    }
  }

  const handleFav = async () => {
    if (!isAuthenticated) { navigate('/login'); return }
    setFavLoading(true)
    try {
      const res = await toggleFavorite(id)
      setIsFav(res.data.favorito)
    } catch {}
    setFavLoading(false)
  }

  const handleIniciar = async () => {
    if (!isAuthenticated) { navigate('/login'); return }
    setStarting(true)
    setStartMsg('')
    try {
      await startActivity(id)
      navigate('/dashboard')
    } catch (err) {
      setStartMsg(err.response?.data?.message || 'Error al iniciar la actividad.')
      setStarting(false)
    }
  }

  if (loading) return <div className="td-loading">Cargando ruta...</div>
  if (error || !trail) return <div className="td-error">{error || 'Ruta no encontrada.'}</div>

  const API = ''
  const heroImg = trail.imagen ? `${API}/uploads/${trail.imagen}` : FALLBACK_IMG
  const recorridoImg = trail.imagenRecorrido ? `${API}/uploads/${trail.imagenRecorrido}` : null

  return (
    <div className="td-page">
      <Navbar />

      {/* Hero */}
      <div className="td-hero" style={{ backgroundImage: `url(${heroImg})` }}>
        <div className="td-hero-overlay">
          <button className="td-back" onClick={() => navigate(-1)}>← Volver</button>
          <div className="td-hero-title">
            <h1>{trail.nombre}</h1>
            {trail.tipoTerreno && <p>📍 {TERRAIN_LABELS[trail.tipoTerreno]}</p>}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="td-stats">
        <div className="td-stat">
          <span className="td-stat-icon">↗</span>
          <span className="td-stat-value">{trail.distancia}</span>
          <span className="td-stat-label">Kilómetros</span>
        </div>
        <div className="td-stat">
          <span className="td-stat-icon">📈</span>
          <span className="td-stat-value">{DIFFICULTY_LABELS[trail.dificultad] || trail.dificultad}</span>
          <span className="td-stat-label">Dificultad</span>
        </div>
        <div className="td-stat">
          <span className="td-stat-icon">⭐</span>
          <span className="td-stat-value">{(trail.promedioCalificacion || 0).toFixed(1)}</span>
          <span className="td-stat-label">{trail.totalCalificaciones || 0} reseñas</span>
        </div>
        {trail.elevacion > 0 && (
          <div className="td-stat">
            <span className="td-stat-icon">⛰️</span>
            <span className="td-stat-value">{trail.elevacion}m</span>
            <span className="td-stat-label">Elevación</span>
          </div>
        )}
        {trail.tiempoEstimado > 0 && (
          <div className="td-stat">
            <span className="td-stat-icon">⏱️</span>
            <span className="td-stat-value">{trail.tiempoEstimado}</span>
            <span className="td-stat-label">Min estimados</span>
          </div>
        )}
      </div>

      <div className="td-body">
        <div className={`td-level-badge diff-${trail.dificultad}`}>
          📈 Nivel: {DIFFICULTY_LABELS[trail.dificultad] || trail.dificultad}
        </div>

        {/* Descripción */}
        <div className="td-section">
          <h2>Descripción</h2>
          <p>{trail.descripcion}</p>
        </div>

        {/* Imagen del recorrido (en lugar de Google Maps) */}
        {recorridoImg && (
          <div className="td-section">
            <h2>Mapa del Recorrido</h2>
            <div className="td-route-map">
              <img
                src={recorridoImg}
                alt="Mapa del recorrido"
                className="td-route-img"
                onError={e => { e.target.style.display = 'none' }}
              />
            </div>
          </div>
        )}

        {/* Botón INICIAR */}
        <button
          className="td-btn td-btn-iniciar"
          onClick={handleIniciar}
          disabled={starting}
        >
          {starting ? 'Iniciando...' : '▶ Iniciar esta ruta'}
        </button>
        {startMsg && <p className="td-start-msg">{startMsg}</p>}

        <button
          className={`td-btn td-btn-secondary ${isFav ? 'fav-active' : ''}`}
          onClick={handleFav}
          disabled={favLoading}
        >
          {isFav ? '❤️ En Favoritos' : '🤍 Guardar en Favoritos'}
        </button>

        <button
          className="td-btn td-btn-secondary"
          onClick={() => navigate(`/trails/${id}/reviews`)}
        >
          💬 Ver Reseñas ({trail.totalCalificaciones || 0})
        </button>

        {/* Calificar */}
        <div className="td-rate-section">
          <h3>Califica este sendero</h3>
          <StarPicker value={userRating} onChange={handleRate} />
          {ratingMsg && <p className="td-rate-msg">{ratingMsg}</p>}
        </div>

        {/* Tips */}
        <div className="td-tips">
          <h3>Consejos para tu visita</h3>
          <ul>
            <li>Lleva suficiente agua y snacks energéticos</li>
            <li>Usa calzado apropiado para senderismo</li>
            <li>Verifica el clima antes de salir</li>
            <li>Respeta la naturaleza y no dejes basura</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

export default TrailDetail
