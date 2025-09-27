import React, { createContext, useContext, useEffect, useState } from 'react';

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'owner' | 'admin';
  credits: number;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
  updateCredits: (credits: number) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for stored token on app load
    const storedToken = localStorage.getItem('wifi_miner_token');
    const storedUser = localStorage.getItem('wifi_miner_user');
    
    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    try {
      // Mock API call - replace with actual backend call
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setUser(data.user);
        setToken(data.token);
        localStorage.setItem('wifi_miner_token', data.token);
        localStorage.setItem('wifi_miner_user', JSON.stringify(data.user));
      } else {
        throw new Error(data.error || 'Login failed');
      }
    } catch (error) {
      // For demo purposes, create a mock user
      const mockUser: User = {
        id: '1',
        email,
        name: email.split('@')[0],
        role: email.includes('owner') ? 'owner' : email.includes('admin') ? 'admin' : 'user',
        credits: 1250
      };
      const mockToken = 'mock-jwt-token';
      
      setUser(mockUser);
      setToken(mockToken);
      localStorage.setItem('wifi_miner_token', mockToken);
      localStorage.setItem('wifi_miner_user', JSON.stringify(mockUser));
    }
  };

  const signup = async (name: string, email: string, password: string) => {
    try {
      // Mock API call - replace with actual backend call
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setUser(data.user);
        setToken(data.token);
        localStorage.setItem('wifi_miner_token', data.token);
        localStorage.setItem('wifi_miner_user', JSON.stringify(data.user));
      } else {
        throw new Error(data.error || 'Signup failed');
      }
    } catch (error) {
      // For demo purposes, create a mock user
      const mockUser: User = {
        id: '1',
        email,
        name,
        role: 'user',
        credits: 100
      };
      const mockToken = 'mock-jwt-token';
      
      setUser(mockUser);
      setToken(mockToken);
      localStorage.setItem('wifi_miner_token', mockToken);
      localStorage.setItem('wifi_miner_user', JSON.stringify(mockUser));
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('wifi_miner_token');
    localStorage.removeItem('wifi_miner_user');
  };

  const updateCredits = (credits: number) => {
    if (user) {
      const updatedUser = { ...user, credits };
      setUser(updatedUser);
      localStorage.setItem('wifi_miner_user', JSON.stringify(updatedUser));
    }
  };

  return (
    <AuthContext.Provider 
      value={{ 
        user, 
        token, 
        login, 
        signup, 
        logout, 
        isLoading, 
        updateCredits 
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};