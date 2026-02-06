import React from 'react';
import { useCart } from '../../context/CartContext.jsx';
import Breadcrumbs from '../../components/Breadcrumbs/Breadcrumbs';
import './Cart.css';

const Cart = ({ onNavigate }) => {
  const { cart, removeFromCart, updateQuantity, getTotalPrice, clearCart } = useCart();

  if (cart.length === 0) {
    return (
      <div className="cart-page">
        <div className="container">
          <h1 className="page-title">Корзина</h1>
          <div className="empty-cart">
            <p>Ваша корзина пуста</p>
            <button onClick={() => onNavigate('catalog')} className="btn-primary">
              Перейти в каталог
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <Breadcrumbs items={[
        { label: 'Главная', onClick: () => onNavigate('catalog') },
        { label: 'Корзина', onClick: null },
      ]} />
      <div className="container">
        <h1 className="page-title">Корзина</h1>
        
        <div className="cart-content">
          <div className="cart-items">
            {cart.map((item, index) => {
              const itemKey = item.offerId ? `${item.id}_${item.offerId}` : item.id;
              return (
                <div key={`${itemKey}_${index}`} className="cart-item">
                  <div className="cart-item-image">
                    <div className="image-placeholder-small">
                      {item.name.charAt(0).toUpperCase()}
                    </div>
                  </div>
                  
                  <div className="cart-item-info">
                    <h3 className="cart-item-name">{item.name}</h3>
                    {item.offerId && item.attributes && (() => {
                      const attrs = item.attributes instanceof Map 
                        ? Object.fromEntries(item.attributes) 
                        : item.attributes;
                      const attrKeys = Object.keys(attrs || {});
                      return attrKeys.length > 0 && (
                        <div className="cart-item-attributes">
                          {Object.entries(attrs).map(([key, value]) => (
                            <span key={key} className="attribute-tag">
                              {key}: {String(value)}
                            </span>
                          ))}
                        </div>
                      );
                    })()}
                    <div className="cart-item-sku">SKU: {item.sku}</div>
                    <div className="cart-item-price">
                      {(item.price || 0).toLocaleString('ru-RU', {
                        style: 'currency',
                        currency: 'RUB',
                        minimumFractionDigits: 2,
                      })}
                    </div>
                  </div>

                  <div className="cart-item-controls">
                    <div className="quantity-controls">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1, item.offerId || null)}
                        className="quantity-btn"
                      >
                        -
                      </button>
                      <span className="quantity-value">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1, item.offerId || null)}
                        className="quantity-btn"
                      >
                        +
                      </button>
                    </div>
                    <div className="cart-item-total">
                      {((item.price || 0) * item.quantity).toLocaleString('ru-RU', {
                        style: 'currency',
                        currency: 'RUB',
                        minimumFractionDigits: 2,
                      })}
                    </div>
                    <button
                      onClick={() => removeFromCart(item.id, item.offerId || null)}
                      className="remove-btn"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              );
            })}
            
            <button onClick={clearCart} className="clear-cart-btn">
              Очистить корзину
            </button>
          </div>

          <div className="cart-summary">
            <h2>Итого</h2>
            <div className="summary-row">
              <span>Товаров:</span>
              <span>{cart.length}</span>
            </div>
            <div className="summary-row">
              <span>Общая сумма:</span>
              <span className="total-amount">
                {getTotalPrice().toLocaleString('ru-RU', {
                  style: 'currency',
                  currency: 'RUB',
                  minimumFractionDigits: 2,
                })}
              </span>
            </div>
            <button
              onClick={() => onNavigate('checkout')}
              className="checkout-btn"
            >
              Оформить заказ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;

