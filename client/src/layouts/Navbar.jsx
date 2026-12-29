
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header className="navbar">
      <Link className="brand" to="/">
        Rona <span>Ponorogo</span>
      </Link>

      <nav>
        <NavLink to="/">Beranda</NavLink>
        <NavLink to="/jelajahi">Jelajahi</NavLink>
        <NavLink to="/rekomendasi">Rekomendasi</NavLink>
      </nav>

      <div className="navbar-account">
        {!loading && (
          isAuthenticated ? (
            <>
              <span className="navbar-user">
                Halo, {user.name.split(' ')[0]}
              </span>

              <button
                type="button"
                className="navbar-auth-button"
                onClick={handleLogout}
              >
                Keluar
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="navbar-login">
                Masuk
              </Link>

              <Link to="/register" className="navbar-register">
                Daftar
              </Link>
            </>
          )
        )}
      </div>
    </header>
  );
}
