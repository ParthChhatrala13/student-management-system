/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect } from 'react';
import { apiAuth } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('access_token') || null);
  const [role, setRole] = useState(localStorage.getItem('user_role') || null);
  const [loading, setLoading] = useState(true);

  // When token or role changes, sync with localStorage
  useEffect(() => {
    if (token) {
      localStorage.setItem('access_token', token);
    } else {
      localStorage.removeItem('access_token');
    }
    
    if (role) {
      localStorage.setItem('user_role', role);
    } else {
      localStorage.removeItem('user_role');
    }
  }, [token, role]);

  useEffect(() => {
    // If we have a token on mount but no user, we could decode the JWT 
    // or call a /me endpoint if the backend had one. 
    // Since we know the token is valid until we get a 401, we just set authenticated to true.
    setLoading(false);
  }, [token]);

  const login = async (email, password) => {
    try {
      const data = await apiAuth.login(email, password);
      // The backend returns {"access_token": "...", "refresh_token": "...", "token_type": "Berer"}
      // We will also need the role. We can decode the JWT to get the sub and role.
      setToken(data.access_token);
      localStorage.setItem('refresh_token', data.refresh_token);
      
      try {
        // Decode JWT payload to extract role (data.role from payload)
        const base64Url = data.access_token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        
        const payload = JSON.parse(jsonPayload);
        setRole(payload.role);
        setUser({ id: payload.sub, email, role: payload.role });
      } catch (e) {
        console.error("Failed to parse JWT", e);
        // Default fallback if parsing fails
        setRole('student');
      }
      
      return true;
    } catch (error) {
      throw error.response?.data?.detail || "Login failed";
    }
  };

  const register = async (userData) => {
    try {
      const data = await apiAuth.register(userData);
      return data;
    } catch (error) {
       throw error.response?.data?.detail || "Registration failed";
    }
  }

  const verifyOtp = async (email, otp) => {
    try {
      await apiAuth.verifyOtp(email, otp);
      return true;
    } catch (error) {
      throw error.response?.data?.detail || "OTP Verification failed";
    }
  }

  const logout = async () => {
    // Optional: Call the backend logout to invalidate the refresh token
    try {
      const refreshToken = localStorage.getItem('refresh_token');
      if (refreshToken) {
         await apiAuth.logout(refreshToken);
      }
    } catch (e) {
      console.error("Backend logout error", e);
    } finally {
      setToken(null);
      setRole(null);
      setUser(null);
      localStorage.removeItem('refresh_token');
    }
  };

  const value = {
    user,
    token,
    role,
    isAuthenticated: !!token,
    loading,
    login,
    logout,
    register,
    verifyOtp
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
