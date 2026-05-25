import './Navbar.css'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

function Navbar() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <nav className="navbar">
      <Link to="/" className="logo">🏃 runguide</Link>

      <div className="links">
        <Link to="/trails">Rutas</Link>

        {isAuthenticated ? (
          <>
            <Link to="/favorites">Favoritos</Link>
            <Link to="/dashboard">Dashboard</Link>
            {isAdmin && (
              <Link to="/admin" className="admin-link">⚙️ Admin</Link>
            )}
            <span className="navbar-user">Hola, {user?.nombre}</span>
            <button className="logout-btn" onClick={handleLogout}>Cerrar sesión</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register" className="navbar-register-btn">Registrarse</Link>
          </>
        )}
      </div>
    </nav>
  )
}

export default Navbar
