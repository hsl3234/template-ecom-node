import React, { useState, useEffect } from 'react';
import { useCart } from '../../context/CartContext.jsx';
import { useFavorite } from '../../context/FavoriteContext.jsx';
import './PopularProducts.css';

const PopularProducts = ({ onNavigate }) => {
  const [popularProducts, setPopularProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();
  const { toggleFavorite, isFavorite } = useFavorite();

  useEffect(() => {
    fetch('/api/products/popular?limit=8')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setPopularProducts(data.data);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Ошибка загрузки популярных товаров:', err);
        setLoading(false);
      });
  }, []);

  const handleAddToCart = (product) => {
    addToCart(product, 1);
    // Увеличиваем счетчик просмотров
    fetch(`/api/products/${product.id}/view`, { method: 'POST' })
      .catch(err => console.error('Ошибка обновления просмотров:', err));
  };

  if (loading) {
    return (
      <section className="popular-products-section">
        <div className="container">
          <div className="loading">Загрузка популярных товаров...</div>
        </div>
      </section>
    );
  }

  if (popularProducts.length === 0) {
    return null;
  }

  return (
    <section id="products" className="popular-products-section">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">Популярные товары</h2>
          <p className="section-subtitle">Самые просматриваемые товары на сайте</p>
        </div>
        
        <div className="popular-grid">
          {popularProducts.map((product) => (
            <div 
              key={product.id} 
              className="popular-card"
              onClick={() => {
                const identifier = product.slug || product.id;
                onNavigate && onNavigate('product', identifier);
              }}
              style={{ cursor: 'pointer' }}
            >
              <div className="popular-card-image">
                <div className="image-placeholder">
                  {product.name.charAt(0).toUpperCase()}
                </div>
                {product.is_promo && (
                  <div className="popular-badge">Хит продаж</div>
                )}
                <button
                  className={`popular-favorite-btn ${isFavorite(product.id || product._id) ? 'favorited' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFavorite(product);
                  }}
                  title={isFavorite(product.id || product._id) ? 'Удалить из избранного' : 'Добавить в избранное'}
                >
                  <svg viewBox="0 0 24 24" fill={isFavorite(product.id || product._id) ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                  </svg>
                </button>
              </div>
              <div className="popular-card-content">
                <div className="popular-views">👁️ {product.views || 0} просмотров</div>
                <h3 className="popular-card-name">{product.name}</h3>
                <div className="popular-card-price">{product.price_formatted}</div>
                <button
                  className="popular-card-button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleAddToCart(product);
                  }}
                  disabled={!product.is_in_stock}
                >
                  {product.is_in_stock ? 'В корзину' : 'Нет в наличии'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PopularProducts;

