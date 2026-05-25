import './Dashboard.css'
import Navbar from '../../components/Navbar/Navbar'
import { useEffect, useState, useRef } from 'react'
import { getUserStats, getProfile, updateProfile } from '../../services/authService'
import { startActivity, getActiveActivity, togglePause, finishActivity } from '../../services/activityService'
import { getAllTrails } from '../../services/trailService'
import { useAuth } from '../../context/AuthContext'

function formatTime(seconds) {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  if (h > 0) return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`
  return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`
}

function Dashboard() {
  const { isAdmin } = useAuth()
  const [stats, setStats] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Cronómetro
  const [activity, setActivity] = useState(null)
  const [elapsed, setElapsed] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [trails, setTrails] = useState([])
  const [selectedTrail, setSelectedTrail] = useState('')
  const [startMsg, setStartMsg] = useState('')
  const [finishing, setFinishing] = useState(false)
  const timerRef = useRef(null)

  // Edición de perfil
  const [editMode, setEditMode] = useState(false)
  const [editForm, setEditForm] = useState({ nombre: '', edad: '', peso: '', nivel: 'principiante' })
  const [editFoto, setEditFoto] = useState(null)
  const [editFotoPreview, setEditFotoPreview] = useState(null)
  const [editMsg, setEditMsg] = useState('')
  const [editLoading, setEditLoading] = useState(false)

  useEffect(() => {
    fetchData()
    fetchTrails()
    fetchActiveActivity()
    return () => clearInterval(timerRef.current)
  }, [])

  useEffect(() => {
    clearInterval(timerRef.current)
    if (activity && activity.estado === 'iniciada') {
      // Calcular segundos ya transcurridos desde que inició
      const startMs = new Date(activity.fecha).getTime()
      const base = Math.floor((Date.now() - startMs) / 1000)
      setElapsed(base < 0 ? 0 : base)
      timerRef.current = setInterval(() => setElapsed(prev => prev + 1), 1000)
    }
    if (activity && activity.estado === 'pausada') {
      setIsPaused(true)
    } else {
      setIsPaused(false)
    }
  }, [activity])

  const fetchData = async () => {
    try {
      const [statsRes, profileRes] = await Promise.all([getUserStats(), getProfile()])
      setStats(statsRes.data.data)
      setProfile(profileRes.data.data)
    } catch {
      setError('Error al cargar los datos.')
    } finally {
      setLoading(false)
    }
  }

  const openEdit = () => {
    setEditForm({
      nombre: profile?.nombre || '',
      edad: profile?.edad || '',
      peso: profile?.peso || '',
      nivel: profile?.nivel || 'principiante',
    })
    setEditFoto(null)
    setEditFotoPreview(profile?.foto ? `/uploads/${profile.foto}` : null)
    setEditMsg('')
    setEditMode(true)
  }

  const handleEditFoto = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setEditFoto(file)
    setEditFotoPreview(URL.createObjectURL(file))
  }

  const handleSaveProfile = async () => {
    setEditLoading(true)
    setEditMsg('')
    try {
      const fd = new FormData()
      if (editForm.nombre) fd.append('nombre', editForm.nombre)
      if (editForm.edad)   fd.append('edad', editForm.edad)
      if (editForm.peso)   fd.append('peso', editForm.peso)
      if (editForm.nivel)  fd.append('nivel', editForm.nivel)
      if (editFoto)        fd.append('foto', editFoto)

      const res = await updateProfile(fd)
      setProfile(res.data.data)
      setEditMsg('✅ Perfil actualizado correctamente.')
      setEditMode(false)
    } catch (err) {
      setEditMsg(err.response?.data?.message || 'Error al actualizar el perfil.')
    } finally {
      setEditLoading(false)
    }
  }

  const fetchTrails = async () => {
    try {
      const res = await getAllTrails()
      setTrails(res.data.data || [])
    } catch {}
  }

  const fetchActiveActivity = async () => {
    try {
      const res = await getActiveActivity()
      if (res.data.data) setActivity(res.data.data)
    } catch {}
  }

  const handleStart = async () => {
    try {
      setStartMsg('')
      const res = await startActivity(selectedTrail || null)
      setActivity(res.data.data)
      setElapsed(0)
    } catch (err) {
      setStartMsg(err.response?.data?.message || 'Error al iniciar.')
    }
  }

  const handleTogglePause = async () => {
    if (!activity) return
    try {
      const res = await togglePause(activity._id)
      const updated = res.data.data
      setActivity(updated)
      if (updated.estado === 'pausada') {
        clearInterval(timerRef.current)
        setIsPaused(true)
      } else {
        setIsPaused(false)
        timerRef.current = setInterval(() => setElapsed(prev => prev + 1), 1000)
      }
    } catch {}
  }

  const handleFinish = async () => {
    if (!activity) return
    setFinishing(true)
    clearInterval(timerRef.current)
    try {
      const distancia = activity.rutaId?.distancia || 0
      const ritmo = elapsed > 0 && distancia > 0 ? (elapsed / 60) / distancia : 0
      const calorias = Math.round(elapsed * 0.1)
      await finishActivity(activity._id, {
        tiempo: elapsed,
        distancia,
        ritmo: parseFloat(ritmo.toFixed(2)),
        calorias,
      })
      setActivity(null)
      setElapsed(0)
      setIsPaused(false)
      fetchData() // refrescar stats
      setStartMsg('✅ ¡Actividad finalizada y guardada!')
    } catch {
      setStartMsg('Error al finalizar.')
    } finally {
      setFinishing(false)
    }
  }

  const activeTrailName = activity?.rutaId?.nombre || 'Actividad libre'

  return (
    <div className="dashboard">
      <Navbar />

      <div className="dashboard-header">
        {profile && (
          <div className="dashboard-welcome">
            <h1>👋 Hola, {profile.nombre}</h1>
            <span className="nivel-badge">{profile.nivel}</span>
            {isAdmin && <span className="admin-badge">⚙️ Admin</span>}
          </div>
        )}
      </div>

      {/* ── CRONÓMETRO ─────────────────────────────────────────────────── */}
      <div className="dash-timer-section">
        <h2 className="dash-section-title">🏃 Actividad en Curso</h2>

        {!activity ? (
          <div className="timer-start-panel">
            <p className="timer-hint">Selecciona una ruta y pulsa iniciar para comenzar el cronómetro</p>
            <select
              className="trail-select"
              value={selectedTrail}
              onChange={e => setSelectedTrail(e.target.value)}
            >
              <option value="">— Actividad libre —</option>
              {trails.map(t => (
                <option key={t._id} value={t._id}>
                  {t.nombre} ({t.distancia} km · {t.dificultad})
                </option>
              ))}
            </select>
            <button className="timer-btn start" onClick={handleStart}>▶ Iniciar</button>
            {startMsg && <p className="timer-msg">{startMsg}</p>}
          </div>
        ) : (
          <div className="timer-active-panel">
            <p className="timer-trail-name">📍 {activeTrailName}</p>
            <div className={`timer-display ${isPaused ? 'paused' : 'running'}`}>
              {formatTime(elapsed)}
            </div>
            <p className="timer-status">{isPaused ? '⏸ Pausado' : '🟢 Corriendo...'}</p>
            <div className="timer-controls">
              <button className="timer-btn pause" onClick={handleTogglePause}>
                {isPaused ? '▶ Reanudar' : '⏸ Pausar'}
              </button>
              <button className="timer-btn finish" onClick={handleFinish} disabled={finishing}>
                {finishing ? 'Guardando...' : '⏹ Finalizar'}
              </button>
            </div>
            {startMsg && <p className="timer-msg">{startMsg}</p>}
          </div>
        )}
      </div>

      {/* ── STATS ─────────────────────────────────────────────────────── */}
      <div className="dashboard-content">
        {loading ? (
          <div className="dashboard-loading">Cargando estadísticas...</div>
        ) : error ? (
          <div className="dashboard-error">{error}</div>
        ) : (
          <>
            <div className="card">
              <div className="card-icon">📏</div>
              <h2>Distancia Total</h2>
              <p>{stats?.totalKm ?? 0} <span>km</span></p>
            </div>
            <div className="card">
              <div className="card-icon">🏃</div>
              <h2>Actividades</h2>
              <p>{stats?.totalActividades ?? 0} <span>runs</span></p>
            </div>
            <div className="card">
              <div className="card-icon">⚡</div>
              <h2>Ritmo Promedio</h2>
              <p>{stats?.promedioRitmo ?? 0} <span>min/km</span></p>
            </div>
            <div className="card">
              <div className="card-icon">🏆</div>
              <h2>Mejor Tiempo</h2>
              <p>{stats?.mejorTiempo ? formatTime(stats.mejorTiempo) : '—'}</p>
            </div>
          </>
        )}
      </div>

      {/* ── PERFIL ────────────────────────────────────────────────────── */}
      {profile && (
        <div className="dashboard-profile">
          <div className="profile-header-row">
            <h3>Tu Perfil</h3>
            {!editMode && (
              <button className="profile-edit-btn" onClick={openEdit}>✏️ Editar</button>
            )}
          </div>

          {editMsg && <p className="profile-msg">{editMsg}</p>}

          {editMode ? (
            <div className="profile-edit-form">
              {/* Foto */}
              <div className="profile-foto-wrap">
                <div className="profile-foto-circle">
                  {editFotoPreview
                    ? <img src={editFotoPreview} alt="foto" />
                    : <span>{(profile.nombre || 'U')[0].toUpperCase()}</span>
                  }
                </div>
                <label className="profile-foto-btn">
                  📷 Cambiar foto
                  <input type="file" accept="image/*" onChange={handleEditFoto} hidden />
                </label>
              </div>

              <div className="profile-field-edit">
                <label>Nombre</label>
                <input
                  value={editForm.nombre}
                  onChange={e => setEditForm({ ...editForm, nombre: e.target.value })}
                  placeholder="Tu nombre"
                />
              </div>
              <div className="profile-row-2">
                <div className="profile-field-edit">
                  <label>Edad</label>
                  <input
                    type="number" min="10" max="100"
                    value={editForm.edad}
                    onChange={e => setEditForm({ ...editForm, edad: e.target.value })}
                    placeholder="Años"
                  />
                </div>
                <div className="profile-field-edit">
                  <label>Peso (kg)</label>
                  <input
                    type="number" min="20"
                    value={editForm.peso}
                    onChange={e => setEditForm({ ...editForm, peso: e.target.value })}
                    placeholder="kg"
                  />
                </div>
              </div>
              <div className="profile-field-edit">
                <label>Nivel</label>
                <select
                  value={editForm.nivel}
                  onChange={e => setEditForm({ ...editForm, nivel: e.target.value })}
                >
                  <option value="principiante">Principiante</option>
                  <option value="intermedio">Intermedio</option>
                  <option value="avanzado">Avanzado</option>
                </select>
              </div>

              <div className="profile-edit-actions">
                <button className="btn-cancel-edit" onClick={() => setEditMode(false)}>Cancelar</button>
                <button className="btn-save-edit" onClick={handleSaveProfile} disabled={editLoading}>
                  {editLoading ? 'Guardando...' : '💾 Guardar en MongoDB'}
                </button>
              </div>
            </div>
          ) : (
            <div className="profile-info">
              {profile.foto && (
                <div className="profile-foto-display">
                  <img src={`/uploads/${profile.foto}`} alt="foto de perfil" />
                </div>
              )}
              <div className="profile-field">
                <span className="label">Nombre</span>
                <span>{profile.nombre}</span>
              </div>
              <div className="profile-field">
                <span className="label">Email</span>
                <span>{profile.email}</span>
              </div>
              {profile.edad && (
                <div className="profile-field">
                  <span className="label">Edad</span>
                  <span>{profile.edad} años</span>
                </div>
              )}
              {profile.peso && (
                <div className="profile-field">
                  <span className="label">Peso</span>
                  <span>{profile.peso} kg</span>
                </div>
              )}
              <div className="profile-field">
                <span className="label">Nivel</span>
                <span className="nivel-badge">{profile.nivel}</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default Dashboard
