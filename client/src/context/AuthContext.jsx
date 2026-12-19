import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { AuthContext } from './authCtx';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // Only "loading" if there is a token to check
  const [loading, setLoading] = useState(() => !!localStorage.getItem('token'));

  useEffect(() => {
    if (!localStorage.getItem('token')) return;

    api.get('/auth/me')
      .then((data) => setUser(data.user))
      .catch((err) => {
        // Only a rejected token means "logged out". A network error must not delete it.
        if (err.status === 401 || err.status === 404) localStorage.removeItem('token');
      })
      .finally(() => setLoading(false));
  }, []);

  async function login(email, password) {
    const data = await api.post('/auth/login', { email, password });
    localStorage.setItem('token', data.token);
    setUser(data.user);
    return data.user;
  }

  async function register(name, email, password) {
    const data = await api.post('/auth/register', { name, email, password });
    localStorage.setItem('token', data.token);
    setUser(data.user);
    return data.user;
  }

  function logout() {
    localStorage.removeItem('token');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}