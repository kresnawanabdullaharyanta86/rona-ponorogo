import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isDetailPage = location.pathname.startsWith('/wisata/');
  const isAdmin = user?.role === 'admin';

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <header className="navbar">
      <Link className="brand" to="/">
        <img
          src="/rona-logo.png"
          alt="Logo Rona Ponorogo"
          className="brand-logo"
        />
        <span className="brand-name">
          Rona <span>Ponorogo</span>
        </span>
      </Link>

      <nav>
        {isDetailPage && (
          <Link to="/jelajahi" className="navbar-back">
            &larr; Kembali ke Jelajahi
          </Link>
        )}

        <NavLink to="/">Beranda</NavLink>
        <NavLink to="/jelajahi">Jelajahi</NavLink>
        <NavLink to="/rekomendasi">Rekomendasi</NavLink>

        {!loading && isAuthenticated && isAdmin && (
          <NavLink to="/admin">Admin</NavLink>
        )}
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
              <Link to="/login" className="navbar-login">Masuk</Link>
              <Link to="/register" className="navbar-register">Daftar</Link>
            </>
          )
        )}
      </div>
    </header>
  );
}
