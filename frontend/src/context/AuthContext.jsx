// src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userId = localStorage.getItem('userId');
    const role = localStorage.getItem('role');
    const firstName = localStorage.getItem('firstName');
    const lastName = localStorage.getItem('lastName');
    const email = localStorage.getItem('email');
    const photoUrl = localStorage.getItem('photoUrl');

    if (token && userId && role) {
      verifyToken(token).then(isValid => {
        if (isValid) {
          setUser({
            id: Number(userId),
            role,
            firstName,
            lastName,
            email,
            photoUrl,
            token
          });
        } else {
          logout();
        }
        setIsLoading(false);
      });
    } else {
      setIsLoading(false);
    }
  }, []);

  const verifyToken = async (token) => {
    try {
      const res = await fetch(`${API_URL}/api/auth/verify-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token })
      });
      return res.ok;
    } catch {
      return false;
    }
  };

  // ✅ NOUVEAU : login fait l'appel API et retourne un résultat
  const login = async (email, password) => {
    try {
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();

      if (!res.ok) {
        return {
          success: false,
          message: data.message || 'Email ou mot de passe incorrect'
        };
      }

      // ✅ Stockage dans localStorage
      localStorage.setItem('token', data.token);
      localStorage.setItem('userId', data.userId);
      localStorage.setItem('role', data.role);
      localStorage.setItem('firstName', data.firstName || '');
      localStorage.setItem('lastName', data.lastName || '');
      localStorage.setItem('email', data.email || '');
      if (data.photoUrl) {
        localStorage.setItem('photoUrl', data.photoUrl);
      }

      // ✅ Mise à jour du state user
      setUser({
        id: data.userId,
        role: data.role,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        photoUrl: data.photoUrl,
        token: data.token
      });

      return {
        success: true,
        emailVerified: data.emailVerified,
        ...data
      };

    } catch (err) {
      console.error('Erreur login:', err);
      return {
        success: false,
        message: 'Erreur de connexion au serveur'
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('role');
    localStorage.removeItem('firstName');
    localStorage.removeItem('lastName');
    localStorage.removeItem('email');
    localStorage.removeItem('photoUrl');
    setUser(null);
  };

  const updateUser = (updates) => {
    const newUser = { ...user, ...updates };
    setUser(newUser);

    if (updates.firstName) localStorage.setItem('firstName', updates.firstName);
    if (updates.lastName) localStorage.setItem('lastName', updates.lastName);
    if (updates.photoUrl) localStorage.setItem('photoUrl', updates.photoUrl);
  };

  const value = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
    updateUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé dans un AuthProvider');
  }
  return context;
}