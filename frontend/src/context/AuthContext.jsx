import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const savedToken = localStorage.getItem('authToken');
    const savedUser = localStorage.getItem('user');
    
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
      checkAuth(savedToken);
    } else {
      setLoading(false);
    }
  }, []);
  const checkAuth = async (authToken) => {
    try {
      const response = await fetch('/api/auth/me', {
        headers: {
          'Authorization': `Bearer ${authToken}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setUser(data.data);
          setToken(authToken);
        } else {
          logout();
        }
      } else {
        logout();
      }
    } catch (error) {
      console.error('Ошибка проверки авторизации:', error);
      logout();
    } finally {
      setLoading(false);
    }
  };
  const login = async (email, password) => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (data.success) {
        setUser(data.data.user);
        setToken(data.data.token);
        localStorage.setItem('authToken', data.data.token);
        localStorage.setItem('user', JSON.stringify(data.data.user));
        await migrateUserData(data.data.user, data.data.token);
        
        return { success: true, user: data.data.user };
      } else {
        return { success: false, message: data.message };
      }
    } catch (error) {
      console.error('Ошибка входа:', error);
      return { success: false, message: 'Ошибка при входе' };
    }
  };
  const register = async (name, email, password, phone, address) => {
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, password, phone, address }),
      });

      const data = await response.json();

      if (data.success) {
        setUser(data.data.user);
        setToken(data.data.token);
        localStorage.setItem('authToken', data.data.token);
        localStorage.setItem('user', JSON.stringify(data.data.user));
        await migrateUserData(data.data.user, data.data.token);
        
        return { success: true, user: data.data.user };
      } else {
        return { success: false, message: data.message };
      }
    } catch (error) {
      console.error('Ошибка регистрации:', error);
      return { success: false, message: 'Ошибка при регистрации' };
    }
  };
  const migrateUserData = async (user, userToken) => {
    try {
      const savedCart = localStorage.getItem('cart');
      const migratedKey = `cart_migrated_${user.id}`;
      
      if (savedCart && !localStorage.getItem(migratedKey)) {
        try {
          const cartData = JSON.parse(savedCart);
          localStorage.setItem(migratedKey, 'true');
          console.log('Корзина мигрирована для пользователя', user.id);
        } catch (error) {
          console.error('Ошибка миграции корзины:', error);
        }
      }
      const viewedProducts = localStorage.getItem('viewedProducts');
      const viewedMigratedKey = `viewed_migrated_${user.id}`;
      
      if (viewedProducts && !localStorage.getItem(viewedMigratedKey)) {
        try {
          localStorage.setItem(viewedMigratedKey, 'true');
          console.log('Просмотренные товары мигрированы для пользователя', user.id);
        } catch (error) {
          console.error('Ошибка миграции просмотренных товаров:', error);
        }
      }
      const savedFavorites = localStorage.getItem('favorites');
      const favoritesMigratedKey = `favorites_migrated_${user.id}`;
      
      if (savedFavorites && !localStorage.getItem(favoritesMigratedKey)) {
        try {
          const localFavorites = JSON.parse(savedFavorites);
          const localProductIds = localFavorites.map(f => f.id || f._id);
          const favoritesResponse = await fetch('/api/profile/favorites', {
            headers: {
              'Authorization': `Bearer ${userToken}`,
            },
          });

          let serverProductIds = [];
          if (favoritesResponse.ok) {
            const favoritesData = await favoritesResponse.json();
            if (favoritesData.success && favoritesData.data) {
              serverProductIds = favoritesData.data.map(p => p._id || p.id);
            }
          }
          const mergedProductIds = [...new Set([...serverProductIds, ...localProductIds])];
          if (mergedProductIds.length > 0) {
            await fetch('/api/profile/favorites', {
              method: 'PUT',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${userToken}`,
              },
              body: JSON.stringify({ favorites: mergedProductIds }),
            });
          }
          localStorage.setItem(favoritesMigratedKey, 'true');
          console.log('Избранное мигрировано для пользователя', user.id);
        } catch (error) {
          console.error('Ошибка миграции избранного:', error);
        }
      }
    } catch (error) {
      console.error('Ошибка миграции данных пользователя:', error);
    }
  };
  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
  };
  const getAuthHeader = () => {
    return token ? { 'Authorization': `Bearer ${token}` } : {};
  };

  const value = {
    user,
    token,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user && !!token,
    getAuthHeader,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

