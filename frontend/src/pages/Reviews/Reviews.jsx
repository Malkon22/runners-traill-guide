import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Navbar from '../../components/Navbar/Navbar'
import { getTrailById, getComments, deleteComment } from '../../services/trailService'
import { useAuth } from '../../context/AuthContext'
import './Reviews.css'


function Stars({ value }) {
  return (
    <span className="rv-stars">
      {[1,2,3,4,5].map((s) => (
        <span key={s} className={s <= Math.round(value) ? 'rv-star lit' : 'rv-star'}>★</span>
      ))}
      <span className="rv-star-val">{value.toFixed(1)}</span>
    </span>
  )
}

function Reviews() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuth()


  const [trail, setTrail] = useState(null)
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchAll() }, [id])

  const fetchAll = async () => {
    setLoading(true)
    try {
      const [trailRes, commentsRes] = await Promise.all([
        getTrailById(id),
        getComments(id),
      ])
      setTrail(trailRes.data.data)
      setComments(commentsRes.data.data || [])
    } catch {}
    setLoading(false)
  }

  const handleDelete = async (commentId) => {
    if (!window.confirm('¿Eliminar este comentario?')) return
    try {
      await deleteComment(commentId)
      setComments((prev) => prev.filter((c) => c._id !== commentId))
    } catch {}
  }

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('es-ES', {
      day: 'numeric', month: 'long', year: 'numeric'
    })
  }

  if (loading) return <div className="rv-loading">Cargando reseñas...</div>

  return (
    <div className="rv-page">
      <Navbar />

      <div className="rv-header">
        <button className="rv-back" onClick={() => navigate(-1)}>←</button>
        <div>
          <h1>{trail?.nombre}</h1>
          <p>Reseñas de la comunidad</p>
        </div>
      </div>

      <div className="rv-summary">
        <div className="rv-summary-score">
          <span className="rv-big-score">{(trail?.promedioCalificacion || 0).toFixed(1)}</span>
          <Stars value={trail?.promedioCalificacion || 0} />
          <span className="rv-total">{trail?.totalCalificaciones || 0} reseñas</span>
        </div>
        <button
          className="rv-add-btn"
          onClick={() => isAuthenticated ? navigate(`/trails/${id}/reviews/add`) : navigate('/login')}
        >
          + Agregar Reseña
        </button>
      </div>

      <div className="rv-list">
        {comments.length === 0 ? (
          <div className="rv-empty">
            <p>Aún no hay reseñas para esta ruta.</p>
            <p>¡Sé el primero en compartir tu experiencia!</p>
          </div>
        ) : (
          comments.map((comment, i) => (
            <div key={comment._id} className="rv-card">
              <div className="rv-card-user">
                <div className="rv-avatar">
                  {(comment.usuarioId?.nombre || 'U')[0].toUpperCase()}
                </div>
                <div className="rv-user-info">
                  <span className="rv-username">{comment.usuarioId?.nombre || 'Usuario'}</span>
                  <span className="rv-date">{formatDate(comment.createdAt)}</span>
                </div>
                {isAuthenticated && user?._id === comment.usuarioId?._id && (
                  <button className="rv-delete" onClick={() => handleDelete(comment._id)} title="Eliminar">🗑️</button>
                )}
              </div>

              <p className="rv-text">{comment.texto}</p>

              {comment.foto && (
                <img
                  src={`/uploads/${comment.foto}`}
                  alt="foto del comentario"
                  className="rv-photo"
                />
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default Reviews
