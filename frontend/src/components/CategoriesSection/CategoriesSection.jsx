import React, { useState, useEffect } from 'react';
import './CategoriesSection.css';

const CategoriesSection = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/products/meta/categories')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setCategories(data.data);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Ошибка загрузки категорий:', err);
        setLoading(false);
      });
  }, []);

  const categoryIcons = {
    electronics: '📱',
    audio: '🎧',
    wearables: '⌚',
    photography: '📷',
    gaming: '🎮',
    monitors: '🖥️',
    accessories: '⌨️',
    storage: '💾',
    networking: '📡',
    office: '🖨️',
  };

  if (loading) {
    return (
      <section className="categories-section">
        <div className="container">
          <div className="loading">Загрузка категорий...</div>
        </div>
      </section>
    );
  }

  return (
    <section className="categories-section">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">Категории товаров</h2>
          <p className="section-subtitle">Выберите интересующую вас категорию</p>
        </div>
        
        <div className="categories-grid">
          {categories.map((category) => (
            <a
              key={category}
              href={`#catalog?category=${category}`}
              className="category-card"
            >
              <div className="category-icon">
                {categoryIcons[category] || '📦'}
              </div>
              <h3 className="category-name">
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </h3>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CategoriesSection;

