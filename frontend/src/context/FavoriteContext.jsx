import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext.jsx';

const FavoriteContext = createContext();

export const useFavorite = () => {
  const context = useContext(FavoriteContext);
  if (!context) {
    throw new Error('useFavorite must be used within FavoriteProvider');
  }
  return context;
};

export const FavoriteProvider = ({ children }) => {
  const [favorites, setFavorites] = useState([]);
  const { isAuthenticated, token } = useAuth();

  // Загрузка избранного при монтировании и изменении авторизации
  useEffect(() => {
    if (isAuthenticated && token) {
      // Загружаем избранное с сервера для авторизованных пользователей
      const loadFromServer = async () => {
        try {
          const response = await fetch('/api/profile/favorites', {
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          });

          if (response.ok) {
            const data = await response.json();
            if (data.success) {
              setFavorites(data.data || []);
              return;
            }
          }
        } catch (error) {
          console.error('Ошибка загрузки избранного с сервера:', error);
        }
        // При ошибке загружаем из localStorage
        loadFromLocalStorage();
      };
      loadFromServer();
    } else {
      // Если не авторизован, загружаем из localStorage
      loadFromLocalStorage();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, token]);

  // Загрузка избранного
  const loadFavorites = async () => {
    if (isAuthenticated && token) {
      // Загружаем избранное с сервера
      try {
        const response = await fetch('/api/profile/favorites', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          if (data.success) {
            setFavorites(data.data || []);
          }
        }
      } catch (error) {
        console.error('Ошибка загрузки избранного:', error);
        // При ошибке загружаем из localStorage
        loadFromLocalStorage();
      }
    } else {
      // Если не авторизован, загружаем из localStorage
      loadFromLocalStorage();
    }
  };

  // Загрузка из localStorage
  const loadFromLocalStorage = () => {
    const savedFavorites = localStorage.getItem('favorites');
    if (savedFavorites) {
      try {
        setFavorites(JSON.parse(savedFavorites));
      } catch (error) {
        console.error('Ошибка загрузки избранного из localStorage:', error);
      }
    }
  };

  // Сохранение избранного
  const saveFavorites = async (newFavorites) => {
    setFavorites(newFavorites);

    // Сохраняем в localStorage для неавторизованных пользователей
    localStorage.setItem('favorites', JSON.stringify(newFavorites));

    // Синхронизируем с сервером для авторизованных пользователей
    if (isAuthenticated && token) {
      try {
        await fetch('/api/profile/favorites', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({ favorites: newFavorites.map(f => f.id || f._id) }),
        });
      } catch (error) {
        console.error('Ошибка синхронизации избранного с сервером:', error);
      }
    }
  };

  // Добавить товар в избранное
  const addToFavorite = async (product) => {
    const productId = product.id || product._id;
    
    // Проверяем, не добавлен ли уже товар
    if (favorites.some(f => (f.id || f._id) === productId)) {
      return;
    }

    const newFavorites = [...favorites, product];
    await saveFavorites(newFavorites);
  };

  // Удалить товар из избранного
  const removeFromFavorite = async (productId) => {
    const newFavorites = favorites.filter(f => (f.id || f._id) !== productId);
    await saveFavorites(newFavorites);
  };

  // Проверить, добавлен ли товар в избранное
  const isFavorite = (productId) => {
    return favorites.some(f => (f.id || f._id) === productId);
  };

  // Переключить избранное (добавить/удалить)
  const toggleFavorite = async (product) => {
    const productId = product.id || product._id;
    
    if (isFavorite(productId)) {
      await removeFromFavorite(productId);
    } else {
      await addToFavorite(product);
    }
  };

  // Очистить избранное
  const clearFavorites = () => {
    setFavorites([]);
    localStorage.removeItem('favorites');
  };

  // Миграция избранного при авторизации
  const migrateFavorites = async (userToken, userFavorites = []) => {
    try {
      const localFavorites = localStorage.getItem('favorites');
      
      if (localFavorites) {
        const localFavoritesArray = JSON.parse(localFavorites);
        const localProductIds = localFavoritesArray.map(f => f.id || f._id);
        
        // Объединяем локальные и серверные избранные (без дубликатов)
        const mergedProductIds = [...new Set([...userFavorites, ...localProductIds])];

        // Отправляем на сервер
        await fetch('/api/profile/favorites', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${userToken}`,
          },
          body: JSON.stringify({ favorites: mergedProductIds }),
        });

        // Загружаем обновленное избранное с сервера
        await loadFavorites();
        
        // Помечаем как мигрированное
        localStorage.setItem(`favorites_migrated_${userFavorites.length > 0 ? 'has_data' : 'no_data'}`, 'true');
      }
    } catch (error) {
      console.error('Ошибка миграции избранного:', error);
    }
  };

  const value = {
    favorites,
    addToFavorite,
    removeFromFavorite,
    toggleFavorite,
    isFavorite,
    clearFavorites,
    loadFavorites,
    migrateFavorites,
    getFavoriteCount: () => favorites.length,
  };

  return (
    <FavoriteContext.Provider value={value}>
      {children}
    </FavoriteContext.Provider>
  );
};

