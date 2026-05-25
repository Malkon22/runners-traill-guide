import './Home.css'
import Navbar from '../../components/Navbar/Navbar'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

function Home() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()

  return (
    <div className="home">
      <Navbar />

      <div className="hero">
        <h1>Run Beyond<br />Your Limits</h1>
        <p>Descubre senderos, comparte reseñas y<br />únete a la comunidad de corredores.</p>
        <div className="hero-btns">
          <button onClick={() => navigate('/trails')}>
            Explorar Rutas
          </button>
          {!isAuthenticated && (
            <button className="hero-btn-secondary" onClick={() => navigate('/register')}>
              Crear Cuenta
            </button>
          )}
          {isAuthenticated && (
            <button className="hero-btn-secondary" onClick={() => navigate('/dashboard')}>
              Mi Dashboard
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default Home
