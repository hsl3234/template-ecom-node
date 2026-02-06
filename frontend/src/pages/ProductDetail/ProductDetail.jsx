import React, { useState, useEffect } from 'react';
import { useCart } from '../../context/CartContext.jsx';
import { useFavorite } from '../../context/FavoriteContext.jsx';
import Breadcrumbs from '../../components/Breadcrumbs/Breadcrumbs';
import './ProductDetail.css';

const ProductDetail = ({ id, onNavigate }) => {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();
  const { toggleFavorite, isFavorite } = useFavorite();
  
  const favorited = product ? isFavorite(product.id || product._id) : false;

  useEffect(() => {
    if (!id) {
      console.log('ProductDetail: No id provided');
      return;
    }

    console.log('ProductDetail: Loading product with id/slug:', id);
    setLoading(true);

    // Используем id (может быть как ID, так и slug)
    fetch(`/api/products/${id}`)
      .then(res => {
        console.log('ProductDetail: Response status:', res.status);
        return res.json();
      })
      .then(data => {
        console.log('ProductDetail: Response data:', data);
        if (data.success) {
          setProduct(data.data);
          // Обновляем URL на slug, если доступен и отличается от текущего
          if (data.data.slug && window.location.pathname !== `/catalog/${data.data.slug}`) {
            window.history.replaceState({}, '', `/catalog/${data.data.slug}`);
          }
        } else {
          console.error('Ошибка загрузки товара:', data.message);
          setLoading(false);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Ошибка загрузки товара:', err);
        setLoading(false);
      });
  }, [id]);

  const handleAddToCart = () => {
    if (product && product.is_in_stock) {
      addToCart(product, quantity);
    }
  };

  const handleQuantityChange = (delta) => {
    const newQuantity = Math.max(1, Math.min(product.quantity, quantity + delta));
    setQuantity(newQuantity);
  };

  if (loading) {
    return (
      <div className="product-detail-page">
        <div className="container">
          <div className="loading">Загрузка товара...</div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="product-detail-page">
        <div className="container">
          <div className="error-message">
            <h2>Товар не найден</h2>
            <button onClick={() => onNavigate && onNavigate('catalog')} className="btn-primary">
              Вернуться в каталог
            </button>
          </div>
        </div>
      </div>
    );
  }

  const warehouseAvailability = product.warehouse_availability || {};

  return (
    <div className="product-detail-page">
      <Breadcrumbs items={[
        { label: 'Главная', onClick: () => onNavigate && onNavigate('home') },
        { label: 'Каталог', onClick: () => onNavigate && onNavigate('catalog') },
        { label: product.name, onClick: null },
      ]} />

      <div className="container">
        <div className="product-detail-content">
          <div className="product-detail-image">
            <div className="image-placeholder-large">
              {product.name.charAt(0).toUpperCase()}
            </div>
            {product.is_promo && (
              <div className="promo-badge-large">Акция</div>
            )}
          </div>

          <div className="product-detail-info">
            <div className="product-header">
              <div className="product-sku">Артикул: {product.sku}</div>
              {product.brand && (
                <div className="product-brand">Бренд: {product.brand}</div>
              )}
            </div>

            <h1 className="product-title">{product.name}</h1>

            {product.promo_description && (
              <div className="promo-description">{product.promo_description}</div>
            )}

            {product.description && (
              <div className="product-description">
                <h3>Описание</h3>
                <p>{product.description}</p>
              </div>
            )}

            <div className="product-price-section">
              <div className="product-price-large">{product.price_formatted}</div>
              {product.views > 0 && (
                <div className="product-views">👁️ {product.views} просмотров</div>
              )}
            </div>

            <div className="product-availability">
              <h3>Доступность</h3>
              <div className="availability-status">
                {product.is_in_stock ? (
                  <span className="status-badge status-in-stock">
                    ✓ В наличии ({product.quantity} шт.)
                  </span>
                ) : (
                  <span className="status-badge status-out-of-stock">
                    ✗ Нет в наличии
                  </span>
                )}
              </div>
            </div>

            {product.quantity > 0 && (
              <div className="product-quantity-selector">
                <label>Количество:</label>
                <div className="quantity-controls">
                  <button
                    onClick={() => handleQuantityChange(-1)}
                    disabled={quantity <= 1}
                    className="quantity-btn"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => {
                      const val = parseInt(e.target.value) || 1;
                      setQuantity(Math.max(1, Math.min(product.quantity, val)));
                    }}
                    min="1"
                    max={product.quantity}
                    className="quantity-input"
                  />
                  <button
                    onClick={() => handleQuantityChange(1)}
                    disabled={quantity >= product.quantity}
                    className="quantity-btn"
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            <div className="product-actions">
              <button
                className="add-to-cart-btn-large"
                disabled={!product.is_in_stock}
                onClick={handleAddToCart}
              >
                {product.is_in_stock ? 'Добавить в корзину' : 'Товар недоступен'}
              </button>
              <button
                className={`favorite-btn-large ${favorited ? 'favorited' : ''}`}
                onClick={() => toggleFavorite(product)}
                title={favorited ? 'Удалить из избранного' : 'Добавить в избранное'}
              >
                <svg viewBox="0 0 24 24" fill={favorited ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                </svg>
                <span>{favorited ? 'В избранном' : 'В избранное'}</span>
              </button>
            </div>

            <div className="warehouse-availability">
              <h3>Доступность на складах</h3>
              <div className="warehouses-grid">
                {Object.entries(warehouseAvailability).map(([key, warehouse]) => (
                  <div
                    key={key}
                    className={`warehouse-item ${warehouse.available ? 'available' : 'unavailable'}`}
                  >
                    <div className="warehouse-name">{warehouse.label}</div>
                    <div className="warehouse-quantity">
                      {warehouse.available ? (
                        <span className="warehouse-available">✓ {warehouse.quantity} шт.</span>
                      ) : (
                        <span className="warehouse-unavailable">Нет в наличии</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {product.tags && product.tags.length > 0 && (
              <div className="product-tags-section">
                <h3>Теги</h3>
                <div className="product-tags-list">
                  {product.tags.map((tag, idx) => (
                    <span key={idx} className="product-tag">{tag}</span>
                  ))}
                </div>
              </div>
            )}

            <div className="product-meta-info">
              <div className="meta-row">
                <span className="meta-label">Категория:</span>
                <span className="meta-value">{product.category}</span>
              </div>
              <div className="meta-row">
                <span className="meta-label">Основной склад:</span>
                <span className="meta-value">{product.warehouse_label}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;

