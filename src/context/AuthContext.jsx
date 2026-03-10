import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authAPI } from '../services/apiService';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in on app start
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      setIsLoading(true);
      const storedUser = await AsyncStorage.getItem('user');
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      setIsLoading(true);
      
      // Input validation
      if (!email || !password) {
        return { success: false, error: 'Email and password are required' };
      }
      
      if (!email.includes('@')) {
        return { success: false, error: 'Invalid email format' };
      }
      
      if (password.length < 6) {
        return { success: false, error: 'Password must be at least 6 characters' };
      }
      
      const response = await authAPI.login(email, password);
      
      if (response?.success && response?.user) {
        setUser(response.user);
        await AsyncStorage.setItem('user', JSON.stringify(response.user));
        
        // Store auth token if provided
        if (response.token) {
          await AsyncStorage.setItem('authToken', response.token);
        }
        
        return { success: true };
      } else {
        return { success: false, error: response?.message || 'Invalid credentials' };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { 
        success: false, 
        error: error?.message || 'Login failed. Please try again.' 
      };
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (name, email, password) => {
    try {
      setIsLoading(true);
      
      // Input validation
      if (!name || !email || !password) {
        return { success: false, error: 'Name, email, and password are required' };
      }
      
      if (name.trim().length < 2) {
        return { success: false, error: 'Name must be at least 2 characters' };
      }
      
      if (!email.includes('@')) {
        return { success: false, error: 'Invalid email format' };
      }
      
      if (password.length < 6) {
        return { success: false, error: 'Password must be at least 6 characters' };
      }
      
      const response = await authAPI.register(name, email, password);
      
      if (response?.success && response?.user) {
        setUser(response.user);
        await AsyncStorage.setItem('user', JSON.stringify(response.user));
        
        // Store auth token if provided
        if (response.token) {
          await AsyncStorage.setItem('authToken', response.token);
        }
        
        return { success: true };
      } else {
        return { success: false, error: response?.message || 'Registration failed' };
      }
    } catch (error) {
      console.error('Signup error:', error);
      return { 
        success: false, 
        error: error?.message || 'Signup failed. Please try again.' 
      };
    } finally {
      setIsLoading(false);
    }
  };

  const signout = async () => {
    try {
      // Call logout API
      await authAPI.logout();
    } catch (error) {
      console.error('Signout error:', error);
      // Continue with local cleanup even if API call fails
    } finally {
      // Always clear local storage
      setUser(null);
      try {
        await AsyncStorage.multiRemove(['user', 'authToken']);
      } catch (storageError) {
        console.error('Storage cleanup error:', storageError);
      }
    }
  };

  const updateProfile = async (profileData) => {
    try {
      // Input validation
      if (!profileData || typeof profileData !== 'object') {
        return { success: false, error: 'Invalid profile data' };
      }
      
      const response = await authAPI.updateProfile(profileData);
      
      if (response?.success && response?.user) {
        const updatedUser = { ...user, ...response.user };
        setUser(updatedUser);
        await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
        
        return { success: true };
      } else {
        return { success: false, error: response?.message || 'Profile update failed' };
      }
    } catch (error) {
      console.error('Profile update error:', error);
      return { 
        success: false, 
        error: error?.message || 'Profile update failed. Please try again.' 
      };
    }
  };

  const value = {
    user,
    isLoading,
    login,
    signup,
    signout,
    updateProfile,
    isAuthenticated: !!user,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
