
import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(
    () => localStorage.getItem('rona_token')
  );
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function checkSession() {
      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }

      api.defaults.headers.common.Authorization = `Bearer ${token}`;

      try {
        const response = await api.get('/auth/me');

        if (active) {
          setUser(response.data.data);
        }
      } catch {
        localStorage.removeItem('rona_token');
        delete api.defaults.headers.common.Authorization;

        if (active) {
          setToken(null);
          setUser(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    checkSession();

    return () => {
      active = false;
    };
  }, [token]);

  async function login(email, password) {
    const response = await api.post('/auth/login', {
      email,
      password
    });

    const { user, token } = response.data.data;

    localStorage.setItem('rona_token', token);
    api.defaults.headers.common.Authorization = `Bearer ${token}`;

    setUser(user);
    setToken(token);

    return user;
  }

  async function register(name, email, password) {
    const response = await api.post('/auth/register', {
      name,
      email,
      password
    });

    const { user, token } = response.data.data;

    localStorage.setItem('rona_token', token);
    api.defaults.headers.common.Authorization = `Bearer ${token}`;

    setUser(user);
    setToken(token);

    return user;
  }

  function logout() {
    localStorage.removeItem('rona_token');
    delete api.defaults.headers.common.Authorization;

    setUser(null);
    setToken(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        isAuthenticated: Boolean(user && token)
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider.');
  }

  return context;
}
