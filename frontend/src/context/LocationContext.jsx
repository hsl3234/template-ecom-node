import React, { createContext, useContext, useState, useEffect } from 'react';

const LocationContext = createContext();

export const useLocation = () => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocation must be used within LocationProvider');
  }
  return context;
};

export const LocationProvider = ({ children }) => {
  const [location, setLocation] = useState(null);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);

  // Загрузка списка городов
  useEffect(() => {
    loadLocations();
  }, []);

  // Загрузка сохраненного города и автоматическое определение
  useEffect(() => {
    const savedLocation = localStorage.getItem('selectedLocation');
    if (savedLocation) {
      try {
        const locationData = JSON.parse(savedLocation);
        setLocation(locationData);
        setLoading(false);
      } catch (error) {
        console.error('Ошибка загрузки города:', error);
        detectLocation();
      }
    } else {
      detectLocation();
    }
  }, []);

  // Загрузка списка всех городов
  const loadLocations = async () => {
    try {
      const response = await fetch('/api/locations');
      const data = await response.json();
      if (data.success) {
        setLocations(data.data);
      }
    } catch (error) {
      console.error('Ошибка загрузки городов:', error);
    }
  };

  // Автоматическое определение местоположения по IP
  const detectLocation = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/locations/detect');
      const data = await response.json();
      if (data.success && data.data) {
        setLocation(data.data);
        localStorage.setItem('selectedLocation', JSON.stringify(data.data));
      }
    } catch (error) {
      console.error('Ошибка определения местоположения:', error);
      // Устанавливаем дефолтный город (Москва)
      const defaultLocation = { code: 'MSK', name: 'Москва' };
      setLocation(defaultLocation);
      localStorage.setItem('selectedLocation', JSON.stringify(defaultLocation));
    } finally {
      setLoading(false);
    }
  };

  // Выбор города вручную
  const selectLocation = (locationData) => {
    setLocation(locationData);
    localStorage.setItem('selectedLocation', JSON.stringify(locationData));
  };

  const value = {
    location,
    locations,
    loading,
    selectLocation,
    detectLocation,
    loadLocations,
  };

  return (
    <LocationContext.Provider value={value}>
      {children}
    </LocationContext.Provider>
  );
};


