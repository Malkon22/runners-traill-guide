import './Login.css'
import { useState } from 'react'
import { loginUser } from '../../services/authService'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async () => {
    if (!email || !password) {
      setError('Por favor completa todos los campos.')
      return
    }
    try {
      setError('')
      setLoading(true)
      const response = await loginUser({ email, password })
      if (response.data.success) {
        const { token, ...userData } = response.data.data
        login(userData, token)
        navigate('/dashboard')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error al iniciar sesión.')
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleLogin()
  }

  return (
    <div className="login">
      <div className="login-card">
        <div className="login-logo">🏃</div>
        <h1>Bienvenido</h1>
        <p className="login-subtitle">Inicia sesión en tu cuenta</p>

        {error && <div className="login-error">{error}</div>}

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <input
          type="password"
          placeholder="Contraseña"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={handleKeyDown}
        />

        <button onClick={handleLogin} disabled={loading}>
          {loading ? 'Ingresando...' : 'Iniciar Sesión'}
        </button>

        <p className="login-footer">
          ¿No tienes cuenta? <Link to="/register">Regístrate</Link>
        </p>
      </div>
    </div>
  )
}

export default Login
