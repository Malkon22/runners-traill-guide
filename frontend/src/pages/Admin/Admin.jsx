import './Admin.css'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../../components/Navbar/Navbar'
import { useAuth } from '../../context/AuthContext'
import {
  getAdminStats, getAdminTrails, adminCreateTrail,
  adminUpdateTrail, adminDeleteTrail
} from '../../services/adminService'

const API = ''

const DIFICULTAD_OPT = ['facil', 'moderada', 'dificil', 'experto']
const TERRENO_OPT    = ['asfalto', 'tierra', 'montaña', 'mixto']
const DIFF_LABELS    = { facil:'Fácil', moderada:'Moderada', dificil:'Difícil', experto:'Experto' }
const TERR_LABELS    = { asfalto:'Asfalto', tierra:'Tierra', montaña:'Montaña', mixto:'Mixto' }

const emptyForm = {
  nombre:'', descripcion:'', distancia:'', dificultad:'facil',
  tipoTerreno:'mixto', elevacion:'', tiempoEstimado:''
}

function Admin() {
  const { isAdmin, isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const [tab, setTab]     = useState('rutas') // 'rutas' | 'usuarios'
  const [stats, setStats] = useState(null)
  const [trails, setTrails] = useState([])
  const [loading, setLoading] = useState(true)

  // Modal
  const [modal, setModal]     = useState(null)   // null | 'create' | 'edit'
  const [editing, setEditing] = useState(null)   // trail object
  const [form, setForm]       = useState(emptyForm)
  const [imgPrincipal, setImgPrincipal]   = useState(null)
  const [imgRecorrido, setImgRecorrido]   = useState(null)
  const [prevPrincipal, setPrevPrincipal] = useState(null)
  const [prevRecorrido, setPrevRecorrido] = useState(null)
  const [saving, setSaving]   = useState(false)
  const [formMsg, setFormMsg] = useState('')

  // Confirmar borrado
  const [deleting, setDeleting] = useState(null)

  useEffect(() => {
    if (!isAuthenticated) { navigate('/login'); return }
    if (!isAdmin)          { navigate('/');      return }
    fetchAll()
  }, [])

  const fetchAll = async () => {
    setLoading(true)
    try {
      const [sRes, tRes] = await Promise.all([getAdminStats(), getAdminTrails()])
      setStats(sRes.data.data)
      setTrails(tRes.data.data || [])
    } catch {}
    setLoading(false)
  }

  // ── Abrir modal ──────────────────────────────────────────
  const openCreate = () => {
    setForm(emptyForm)
    setImgPrincipal(null); setImgRecorrido(null)
    setPrevPrincipal(null); setPrevRecorrido(null)
    setFormMsg(''); setEditing(null); setModal('create')
  }

  const openEdit = (trail) => {
    setEditing(trail)
    setForm({
      nombre: trail.nombre, descripcion: trail.descripcion,
      distancia: trail.distancia, dificultad: trail.dificultad,
      tipoTerreno: trail.tipoTerreno, elevacion: trail.elevacion || '',
      tiempoEstimado: trail.tiempoEstimado || ''
    })
    setImgPrincipal(null); setImgRecorrido(null)
    setPrevPrincipal(trail.imagen ? `${API}/uploads/${trail.imagen}` : null)
    setPrevRecorrido(trail.imagenRecorrido ? `${API}/uploads/${trail.imagenRecorrido}` : null)
    setFormMsg(''); setModal('edit')
  }

  const closeModal = () => { setModal(null); setEditing(null) }

  // ── Previsualizar imágenes elegidas ─────────────────────
  const handleImgChange = (e, tipo) => {
    const file = e.target.files[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    if (tipo === 'principal') { setImgPrincipal(file); setPrevPrincipal(url) }
    else                      { setImgRecorrido(file); setPrevRecorrido(url) }
  }

  // ── Guardar ─────────────────────────────────────────────
  const handleSave = async () => {
    setFormMsg('')
    if (!form.nombre || !form.descripcion || !form.distancia || !form.dificultad) {
      setFormMsg('Completa los campos obligatorios.')
      return
    }
    setSaving(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => { if (v !== '') fd.append(k, v) })
      if (imgPrincipal) fd.append('imagen', imgPrincipal)
      if (imgRecorrido) fd.append('imagenRecorrido', imgRecorrido)

      if (modal === 'create') await adminCreateTrail(fd)
      else                    await adminUpdateTrail(editing._id, fd)

      closeModal()
      fetchAll()
    } catch (err) {
      setFormMsg(err.response?.data?.message || 'Error al guardar.')
    } finally {
      setSaving(false)
    }
  }

  // ── Eliminar ─────────────────────────────────────────────
  const handleDelete = async (id) => {
    try {
      await adminDeleteTrail(id)
      setDeleting(null)
      fetchAll()
    } catch {}
  }

  if (loading) return (
    <div className="admin-page">
      <Navbar />
      <div className="admin-loading">Cargando panel...</div>
    </div>
  )

  return (
    <div className="admin-page">
      <Navbar />

      {/* ── HEADER ── */}
      <div className="admin-header">
        <div>
          <h1>⚙️ Panel de Administrador</h1>
          <p className="admin-sub">Gestiona rutas, imágenes y contenido de la plataforma</p>
        </div>
      </div>

      {/* ── STATS ── */}
      {stats && (
        <div className="admin-stats">
          <div className="astat"><span className="astat-num">{stats.totalTrails}</span><span className="astat-label">Rutas</span></div>
          <div className="astat"><span className="astat-num">{stats.totalUsers}</span><span className="astat-label">Usuarios</span></div>
          <div className="astat"><span className="astat-num">{stats.totalActivities}</span><span className="astat-label">Actividades completadas</span></div>
        </div>
      )}

      {/* ── TABS ── */}
      <div className="admin-tabs">
        <button className={tab === 'rutas' ? 'active' : ''} onClick={() => setTab('rutas')}>🗺️ Rutas</button>
        <button className={tab === 'info' ? 'active' : ''} onClick={() => setTab('info')}>ℹ️ Info</button>
      </div>

      {/* ── PANEL RUTAS ── */}
      {tab === 'rutas' && (
        <div className="admin-panel">
          <div className="admin-panel-header">
            <h2>Rutas ({trails.length})</h2>
            <button className="btn-crear" onClick={openCreate}>+ Nueva Ruta</button>
          </div>

          <div className="admin-trails-table">
            {trails.length === 0 ? (
              <div className="admin-empty">No hay rutas. Crea la primera.</div>
            ) : trails.map(trail => (
              <div key={trail._id} className="admin-trail-row">
                <div className="atr-img-wrap">
                  {trail.imagen
                    ? <img src={`${API}/uploads/${trail.imagen}`} alt={trail.nombre} />
                    : <div className="atr-no-img">Sin imagen</div>
                  }
                </div>
                <div className="atr-info">
                  <p className="atr-nombre">{trail.nombre}</p>
                  <p className="atr-meta">
                    <span className={`diff-chip diff-${trail.dificultad}`}>{DIFF_LABELS[trail.dificultad]}</span>
                    <span>{trail.distancia} km</span>
                    <span>{TERR_LABELS[trail.tipoTerreno]}</span>
                    <span>⭐ {trail.promedioCalificacion}</span>
                  </p>
                  <p className="atr-desc">{trail.descripcion?.slice(0, 100)}...</p>
                  <div className="atr-img-indicators">
                    <span className={`img-ind ${trail.imagen ? 'ok' : 'missing'}`}>
                      {trail.imagen ? '✓ Imagen principal' : '✗ Sin imagen principal'}
                    </span>
                    <span className={`img-ind ${trail.imagenRecorrido ? 'ok' : 'missing'}`}>
                      {trail.imagenRecorrido ? '✓ Imagen recorrido' : '✗ Sin imagen recorrido'}
                    </span>
                  </div>
                </div>
                <div className="atr-actions">
                  <button className="btn-edit" onClick={() => openEdit(trail)}>✏️ Editar</button>
                  <button className="btn-del"  onClick={() => setDeleting(trail)}>🗑️ Eliminar</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── PANEL INFO ── */}
      {tab === 'info' && (
        <div className="admin-panel">
          <div className="admin-info-box">
            <h2>Cómo usar el panel de administrador</h2>
            <ul>
              <li><strong>Nueva Ruta:</strong> Crea rutas con imagen principal e imagen del recorrido. Las imágenes se guardan en el servidor.</li>
              <li><strong>Imagen principal:</strong> Aparece como portada de la ruta en la lista y en el detalle.</li>
              <li><strong>Imagen de recorrido:</strong> Se muestra en el detalle de la ruta como mapa visual del trayecto.</li>
              <li><strong>Editar:</strong> Modifica cualquier campo o reemplaza las imágenes subiendo nuevas.</li>
              <li><strong>Eliminar:</strong> Borra la ruta y sus imágenes del servidor permanentemente.</li>
              <li><strong>Cronómetro:</strong> Los usuarios pueden iniciar la ruta desde el detalle y ver el tiempo en su Dashboard.</li>
            </ul>
            <div className="info-tip">
              💡 Para dar permisos de admin a un usuario, cambia su campo <code>role</code> a <code>"admin"</code> directamente en MongoDB.
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL CREAR / EDITAR ── */}
      {modal && (
        <div className="modal-backdrop" onClick={closeModal}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{modal === 'create' ? '+ Nueva Ruta' : '✏️ Editar Ruta'}</h2>
              <button className="modal-close" onClick={closeModal}>✕</button>
            </div>

            <div className="modal-body">
              {/* Campos de texto */}
              <label>Nombre *</label>
              <input value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} placeholder="Nombre de la ruta" />

              <label>Descripción *</label>
              <textarea rows={3} value={form.descripcion} onChange={e => setForm({...form, descripcion: e.target.value})} placeholder="Describe la ruta..." />

              <div className="modal-row">
                <div className="modal-field">
                  <label>Distancia (km) *</label>
                  <input type="number" step="0.1" value={form.distancia} onChange={e => setForm({...form, distancia: e.target.value})} placeholder="5.2" />
                </div>
                <div className="modal-field">
                  <label>Elevación (m)</label>
                  <input type="number" value={form.elevacion} onChange={e => setForm({...form, elevacion: e.target.value})} placeholder="350" />
                </div>
                <div className="modal-field">
                  <label>Tiempo est. (min)</label>
                  <input type="number" value={form.tiempoEstimado} onChange={e => setForm({...form, tiempoEstimado: e.target.value})} placeholder="90" />
                </div>
              </div>

              <div className="modal-row">
                <div className="modal-field">
                  <label>Dificultad *</label>
                  <select value={form.dificultad} onChange={e => setForm({...form, dificultad: e.target.value})}>
                    {DIFICULTAD_OPT.map(d => <option key={d} value={d}>{DIFF_LABELS[d]}</option>)}
                  </select>
                </div>
                <div className="modal-field">
                  <label>Tipo de Terreno</label>
                  <select value={form.tipoTerreno} onChange={e => setForm({...form, tipoTerreno: e.target.value})}>
                    {TERRENO_OPT.map(t => <option key={t} value={t}>{TERR_LABELS[t]}</option>)}
                  </select>
                </div>
              </div>

              {/* Imágenes */}
              <div className="modal-imgs">
                <div className="modal-img-field">
                  <label>📸 Imagen Principal</label>
                  <div className="img-upload-box">
                    {prevPrincipal
                      ? <img src={prevPrincipal} alt="preview" className="img-preview" />
                      : <div className="img-placeholder">Sin imagen</div>
                    }
                    <label className="img-upload-btn">
                      {prevPrincipal ? 'Cambiar imagen' : 'Subir imagen'}
                      <input type="file" accept="image/*" onChange={e => handleImgChange(e, 'principal')} hidden />
                    </label>
                  </div>
                </div>

                <div className="modal-img-field">
                  <label>🗺️ Imagen del Recorrido</label>
                  <div className="img-upload-box">
                    {prevRecorrido
                      ? <img src={prevRecorrido} alt="preview recorrido" className="img-preview" />
                      : <div className="img-placeholder">Sin imagen de recorrido</div>
                    }
                    <label className="img-upload-btn">
                      {prevRecorrido ? 'Cambiar imagen' : 'Subir imagen'}
                      <input type="file" accept="image/*" onChange={e => handleImgChange(e, 'recorrido')} hidden />
                    </label>
                  </div>
                </div>
              </div>

              {formMsg && <p className="form-msg">{formMsg}</p>}
            </div>

            <div className="modal-footer">
              <button className="btn-cancel" onClick={closeModal}>Cancelar</button>
              <button className="btn-save" onClick={handleSave} disabled={saving}>
                {saving ? 'Guardando...' : modal === 'create' ? 'Crear Ruta' : 'Guardar Cambios'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── CONFIRMAR BORRADO ── */}
      {deleting && (
        <div className="modal-backdrop" onClick={() => setDeleting(null)}>
          <div className="modal-box modal-confirm" onClick={e => e.stopPropagation()}>
            <h2>¿Eliminar ruta?</h2>
            <p>¿Seguro que quieres eliminar <strong>"{deleting.nombre}"</strong>? Esta acción no se puede deshacer.</p>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={() => setDeleting(null)}>Cancelar</button>
              <button className="btn-del-confirm" onClick={() => handleDelete(deleting._id)}>Sí, eliminar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Admin
