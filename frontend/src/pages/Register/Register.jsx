import './Register.css'
import { useState } from 'react'
import { registerUser } from '../../services/authService'
import { useNavigate, Link } from 'react-router-dom'

function Register() {
  const navigate = useNavigate()

  const [nombre, setNombre] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [edad, setEdad] = useState('')
  const [peso, setPeso] = useState('')
  const [nivel, setNivel] = useState('principiante')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleRegister = async () => {
    if (!nombre || !email || !password) {
      setError('Por favor completa nombre, email y contraseña.')
      return
    }
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.')
      return
    }
    try {
      setError('')
      setLoading(true)
      const payload = { nombre, email, password, nivel }
      if (edad)  payload.edad  = Number(edad)
      if (peso)  payload.peso  = Number(peso)
      const response = await registerUser(payload)
      if (response.data.success) {
        navigate('/login')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error al registrarse.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="register">
      <div className="register-card">
        <div className="register-logo">🏃</div>
        <h1>Crear Cuenta</h1>
        <p className="register-subtitle">Únete a Runners Trail Guide</p>

        {error && <div className="register-error">{error}</div>}

        <input
          type="text"
          placeholder="Nombre *"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
        />
        <input
          type="email"
          placeholder="Email *"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="password"
          placeholder="Contraseña (mín. 6 caracteres) *"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <div className="register-row">
          <input
            type="number"
            placeholder="Edad (años)"
            value={edad}
            min="10" max="100"
            onChange={(e) => setEdad(e.target.value)}
          />
          <input
            type="number"
            placeholder="Peso (kg)"
            value={peso}
            min="20"
            onChange={(e) => setPeso(e.target.value)}
          />
        </div>

        <select value={nivel} onChange={(e) => setNivel(e.target.value)}>
          <option value="principiante">🟢 Principiante</option>
          <option value="intermedio">🟡 Intermedio</option>
          <option value="avanzado">🔴 Avanzado</option>
        </select>

        <p className="register-optional">* Campos obligatorios · Edad, peso y nivel se guardan en tu perfil</p>

        <button onClick={handleRegister} disabled={loading}>
          {loading ? 'Registrando...' : 'Crear Cuenta'}
        </button>

        <p className="register-footer">
          ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
        </p>
      </div>
    </div>
  )
}

export default Register
