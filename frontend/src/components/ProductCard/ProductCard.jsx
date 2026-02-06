import React from 'react';
import { useCart } from '../../context/CartContext.jsx';
import { useFavorite } from '../../context/FavoriteContext.jsx';
import './ProductCard.css';

const ProductCard = ({ product, onNavigate }) => {
  const { addToCart } = useCart();
  const { toggleFavorite, isFavorite } = useFavorite();
  const productId = product.id || product._id;
  const favorited = isFavorite(productId);

  const handleAddToCart = (e) => {
    e.stopPropagation();
    addToCart(product, 1);
  };

  const handleToggleFavorite = (e) => {
    e.stopPropagation();
    toggleFavorite(product);
  };

  const handleCardClick = () => {
    if (onNavigate) {
      // Используем slug, если доступен, иначе ID
      const identifier = product.slug || product.id;
      onNavigate('product', identifier);
    }
  };
  const getStockBadge = () => {
    if (!product.is_in_stock) {
      return <span className="badge badge-danger">Нет в наличии</span>;
    }
    if (product.quantity <= 10) {
      return <span className="badge badge-warning">Мало</span>;
    }
    return <span className="badge badge-success">В наличии</span>;
  };

  return (
    <div className="product-card" onClick={handleCardClick} style={{ cursor: 'pointer' }}>
      <div className="product-image">
        <div className="image-placeholder">
          {product.name.charAt(0).toUpperCase()}
        </div>
        {getStockBadge()}
        <button 
          className={`favorite-btn ${favorited ? 'favorited' : ''}`}
          onClick={handleToggleFavorite}
          onMouseDown={(e) => e.stopPropagation()}
          title={favorited ? 'Удалить из избранного' : 'Добавить в избранное'}
        >
          <svg viewBox="0 0 24 24" fill={favorited ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
          </svg>
        </button>
      </div>

      <div className="product-info">
        <div className="product-sku">{product.sku}</div>
        <h3 className="product-name">{product.name}</h3>
        
        {product.description && (
          <p className="product-description">{product.description}</p>
        )}

        <div className="product-meta">
          <div className="meta-item">
            <span className="meta-label">Категория:</span>
            <span className="meta-value">{product.category}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Склад:</span>
            <span className="meta-value">{product.warehouse_label}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Остаток:</span>
            <span className="meta-value">{product.quantity} шт.</span>
          </div>
        </div>

        {product.tags && product.tags.length > 0 && (
          <div className="product-tags">
            {product.tags.slice(0, 3).map((tag, idx) => (
              <span key={idx} className="tag">{tag}</span>
            ))}
          </div>
        )}

        <div className="product-footer">
          <div className="product-price">{product.price_formatted}</div>
          <button 
            className="add-to-cart-btn"
            disabled={!product.is_in_stock}
            onClick={handleAddToCart}
            onMouseDown={(e) => e.stopPropagation()}
          >
            {product.is_in_stock ? 'В корзину' : 'Нет в наличии'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;

