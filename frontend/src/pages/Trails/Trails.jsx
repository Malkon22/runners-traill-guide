import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../../components/Navbar/Navbar'
import { getAllTrails, toggleFavorite, getFavorites } from '../../services/trailService'
import { useAuth } from '../../context/AuthContext'
import './Trails.css'

const API = ''

const DIFFICULTY_LABELS = { facil: 'Fácil', moderada: 'Moderada', dificil: 'Difícil', experto: 'Experto' }
const TERRAIN_LABELS    = { asfalto: 'Asfalto', tierra: 'Tierra', montaña: 'Montaña', mixto: 'Mixto' }

// Fallbacks por índice (solo si no hay imagen en el servidor)
const FALLBACK_IMGS = [
  'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&q=80',
  'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=600&q=80',
  'https://images.unsplash.com/photo-1551632811-561732d1e306?w=600&q=80',
  'https://images.unsplash.com/photo-1510784722466-f2aa240c0b6f?w=600&q=80',
  'https://images.unsplash.com/photo-1490122417551-6ee9691429d0?w=600&q=80',
  'https://images.unsplash.com/photo-1527956041665-d7a1b380c460?w=600&q=80',
]

function getImgSrc(trail, idx) {
  if (trail.imagen) return `${API}/uploads/${trail.imagen}`
  return FALLBACK_IMGS[idx % FALLBACK_IMGS.length]
}

function StarRating({ value }) {
  return (
    <span className="stars">
      {[1, 2, 3, 4, 5].map((s) => (
        <span key={s} className={s <= Math.round(value) ? 'star filled' : 'star'}>★</span>
      ))}
    </span>
  )
}

function Trails() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()

  const [trails, setTrails]     = useState([])
  const [favorites, setFavorites] = useState(new Set())
  const [loading, setLoading]   = useState(true)
  const [search, setSearch]     = useState('')
  const [difficulty, setDifficulty] = useState('')
  const [terrain, setTerrain]   = useState('')

  useEffect(() => {
    fetchTrails()
    if (isAuthenticated) fetchFavorites()
  }, [difficulty, terrain])

  const fetchTrails = async () => {
    setLoading(true)
    try {
      const res = await getAllTrails({ dificultad: difficulty, tipoTerreno: terrain })
      setTrails(res.data.data || [])
    } catch {
      setTrails([])
    } finally {
      setLoading(false)
    }
  }

  const fetchFavorites = async () => {
    try {
      const res = await getFavorites()
      const ids = new Set((res.data.data || []).map((r) => r._id))
      setFavorites(ids)
    } catch {}
  }

  const handleFavorite = async (e, id) => {
    e.stopPropagation()
    if (!isAuthenticated) { navigate('/login'); return }
    try {
      await toggleFavorite(id)
      setFavorites((prev) => {
        const next = new Set(prev)
        next.has(id) ? next.delete(id) : next.add(id)
        return next
      })
    } catch {}
  }

  const filtered = trails.filter((t) =>
    t.nombre.toLowerCase().includes(search.toLowerCase()) ||
    (t.descripcion || '').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="trails-page">
      <Navbar />

      <div className="trails-search-bar">
        <span className="search-icon">🔍</span>
        <input
          placeholder="Buscar senderos o ubicaciones..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="trails-location-bar">
        <span>📍</span>
        <span>Mostrando senderos disponibles</span>
      </div>

      <div className="trails-filters">
        <div className="filter-group">
          <div className="filter-label"><span>⚙️</span> Dificultad</div>
          <div className="filter-chips">
            {['', 'facil', 'moderada', 'dificil', 'experto'].map((d) => (
              <button
                key={d}
                className={`chip ${difficulty === d ? 'active' : ''}`}
                onClick={() => setDifficulty(d)}
              >
                {d === '' ? 'Todas' : DIFFICULTY_LABELS[d]}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-group">
          <div className="filter-label"><span>🏔️</span> Tipo de terreno</div>
          <div className="filter-chips">
            {['', 'asfalto', 'tierra', 'montaña', 'mixto'].map((t) => (
              <button
                key={t}
                className={`chip ${terrain === t ? 'active' : ''}`}
                onClick={() => setTerrain(t)}
              >
                {t === '' ? 'Todos' : TERRAIN_LABELS[t]}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="trails-list-header">
        <h2>Rutas Disponibles ({filtered.length})</h2>
      </div>

      {loading ? (
        <div className="trails-loading">Cargando rutas...</div>
      ) : filtered.length === 0 ? (
        <div className="trails-empty">No se encontraron rutas con esos filtros.</div>
      ) : (
        <div className="trails-grid">
          {filtered.map((trail, i) => (
            <div
              key={trail._id}
              className="trail-card"
              onClick={() => navigate(`/trails/${trail._id}`)}
            >
              <div className="trail-card-img-wrap">
                <img
                  src={getImgSrc(trail, i)}
                  alt={trail.nombre}
                  onError={(e) => { e.target.src = FALLBACK_IMGS[i % FALLBACK_IMGS.length] }}
                />
                <span className={`difficulty-badge diff-${trail.dificultad}`}>
                  {DIFFICULTY_LABELS[trail.dificultad] || trail.dificultad}
                </span>
                <button
                  className={`fav-btn ${favorites.has(trail._id) ? 'faved' : ''}`}
                  onClick={(e) => handleFavorite(e, trail._id)}
                  title={favorites.has(trail._id) ? 'Quitar de favoritos' : 'Guardar en favoritos'}
                >
                  {favorites.has(trail._id) ? '❤️' : '🤍'}
                </button>
              </div>

              <div className="trail-card-body">
                <h3>{trail.nombre}</h3>
                {trail.tipoTerreno && (
                  <p className="trail-location">📍 {TERRAIN_LABELS[trail.tipoTerreno]}</p>
                )}
                <p className="trail-desc">{trail.descripcion}</p>

                <div className="trail-meta">
                  <div className="trail-rating">
                    <StarRating value={trail.promedioCalificacion || 0} />
                    <span className="rating-num">{(trail.promedioCalificacion || 0).toFixed(1)}</span>
                    <span className="rating-count">({trail.totalCalificaciones || 0})</span>
                  </div>
                  <span className="trail-dist">{trail.distancia} km</span>
                </div>

                <button className="ver-ruta-btn">Ver Ruta</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Trails
