import React, { useState, useEffect } from 'react';
import './BrandsSection.css';

const BrandsSection = ({ onNavigate }) => {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/products/brands')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setBrands(data.data);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Ошибка загрузки брендов:', err);
        setLoading(false);
      });
  }, []);

  const handleBrandClick = (brand) => {
    if (onNavigate) {
      onNavigate('catalog');
      // Устанавливаем фильтр по бренду через небольшую задержку
      setTimeout(() => {
        // Сохраняем выбранный бренд в localStorage
        localStorage.setItem('selectedBrand', brand);
        // Диспатчим событие для установки фильтра
        const event = new CustomEvent('setBrandFilter', { detail: { brand } });
        window.dispatchEvent(event);
      }, 100);
    }
  };

  if (loading) {
    return (
      <section className="brands-section">
        <div className="container">
          <div className="loading">Загрузка брендов...</div>
        </div>
      </section>
    );
  }

  if (brands.length === 0) {
    return null;
  }

  return (
    <section className="brands-section">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">Каталог брендов</h2>
          <p className="section-subtitle">Товары от ведущих производителей</p>
        </div>
        
        <div className="brands-grid">
          {brands.map((brand) => (
            <button
              key={brand}
              onClick={() => handleBrandClick(brand)}
              className="brand-card"
              type="button"
            >
              <div className="brand-name">{brand}</div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BrandsSection;

