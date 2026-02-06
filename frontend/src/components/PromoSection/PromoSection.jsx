import React, { useState, useEffect } from 'react';
import { useCart } from '../../context/CartContext.jsx';
import './PromoSection.css';

const PromoSection = ({ onNavigate }) => {
  const [promoProducts, setPromoProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  useEffect(() => {
    fetch('/api/products/promo')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setPromoProducts(data.data);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Ошибка загрузки промо товаров:', err);
        setLoading(false);
      });
  }, []);

  const handleAddToCart = (product) => {
    addToCart(product, 1);
  };

  if (loading) {
    return (
      <section className="promo-section">
        <div className="container">
          <div className="loading">Загрузка акций...</div>
        </div>
      </section>
    );
  }

  if (promoProducts.length === 0) {
    return null;
  }

  return (
    <section id="promo" className="promo-section">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">Акции и специальные предложения</h2>
          <p className="section-subtitle">Не упустите возможность сэкономить</p>
        </div>
        
        <div className="promo-grid">
          {promoProducts.map((product) => (
            <div 
              key={product.id} 
              className="promo-card"
              onClick={() => {
                const identifier = product.slug || product.id;
                onNavigate && onNavigate('product', identifier);
              }}
              style={{ cursor: 'pointer' }}
            >
              <div className="promo-badge">Акция</div>
              <div className="promo-card-image">
                <div className="image-placeholder">
                  {product.name.charAt(0).toUpperCase()}
                </div>
              </div>
              <div className="promo-card-content">
                <div className="promo-description">{product.promo_description}</div>
                <h3 className="promo-card-name">{product.name}</h3>
                <div className="promo-card-price">{product.price_formatted}</div>
                <button
                  className="promo-card-button"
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

export default PromoSection;

