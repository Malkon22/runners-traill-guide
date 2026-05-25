import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../../components/Navbar/Navbar'
import { getFavorites, toggleFavorite } from '../../services/trailService'
import './Favorites.css'

const DIFFICULTY_LABELS = { facil: 'Fácil', moderada: 'Moderada', dificil: 'Difícil', experto: 'Experto' }
const TRAIL_IMAGES = [
  'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&q=80',
  'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=600&q=80',
  'https://images.unsplash.com/photo-1551632811-561732d1e306?w=600&q=80',
]

function Favorites() {
  const navigate = useNavigate()
  const [trails, setTrails] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchFavorites() }, [])

  const fetchFavorites = async () => {
    setLoading(true)
    try {
      const res = await getFavorites()
      setTrails(res.data.data || [])
    } catch { setTrails([]) }
    setLoading(false)
  }

  const handleRemove = async (e, id) => {
    e.stopPropagation()
    try {
      await toggleFavorite(id)
      setTrails((prev) => prev.filter((t) => t._id !== id))
    } catch {}
  }

  return (
    <div className="fav-page">
      <Navbar />
      <div className="fav-header">
        <h1>❤️ Mis Favoritos</h1>
        <p>{trails.length} {trails.length === 1 ? 'ruta guardada' : 'rutas guardadas'}</p>
      </div>

      {loading ? (
        <div className="fav-loading">Cargando favoritos...</div>
      ) : trails.length === 0 ? (
        <div className="fav-empty">
          <div className="fav-empty-icon">🏔️</div>
          <h2>No tienes rutas favoritas</h2>
          <p>Explora las rutas disponibles y guarda tus favoritas.</p>
          <button onClick={() => navigate('/trails')}>Explorar Rutas</button>
        </div>
      ) : (
        <div className="fav-grid">
          {trails.map((trail, i) => (
            <div
              key={trail._id}
              className="fav-card"
              onClick={() => navigate(`/trails/${trail._id}`)}
            >
              <div className="fav-card-img">
                <img
                  src={trail.imagen && trail.imagen !== 'default-trail.png'
                    ? `/uploads/${trail.imagen}`
                    : TRAIL_IMAGES[i % TRAIL_IMAGES.length]}
                  alt={trail.nombre}
                  onError={(e) => { e.target.src = TRAIL_IMAGES[i % TRAIL_IMAGES.length] }}
                />
                <span className={`fav-diff diff-${trail.dificultad}`}>
                  {DIFFICULTY_LABELS[trail.dificultad]}
                </span>
                <button className="fav-remove" onClick={(e) => handleRemove(e, trail._id)} title="Quitar de favoritos">❤️</button>
              </div>
              <div className="fav-card-body">
                <h3>{trail.nombre}</h3>
                <p>{trail.descripcion}</p>
                <div className="fav-meta">
                  <span>⭐ {(trail.promedioCalificacion || 0).toFixed(1)}</span>
                  <span>{trail.distancia} km</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Favorites
