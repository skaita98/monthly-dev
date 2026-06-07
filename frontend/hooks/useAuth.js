'use client';

import { useState, useEffect } from 'react';
import { getToken, decodeToken, isAuthenticated, logout } from '../lib/auth';

export function useAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getToken();
    if (token) {
      const decoded = decodeToken(token);
      if (decoded) {
        setUser({ id: decoded.userId, email: decoded.email, name: decoded.name });
      }
    }
    setLoading(false);
  }, []);

  return { user, loading, isAuthenticated: isAuthenticated(), logout };
}
