import React, { useState, useEffect } from 'react';
import { useCart } from '../../context/CartContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLocation } from '../../context/LocationContext.jsx';
import Breadcrumbs from '../../components/Breadcrumbs/Breadcrumbs';
import './Checkout.css';

const Checkout = ({ onNavigate }) => {
  const { cart, getTotalPrice, clearCart } = useCart();
  const { isAuthenticated, user, getAuthHeader } = useAuth();
  const { location } = useLocation();

  // Проверка авторизации
  useEffect(() => {
    if (!isAuthenticated) {
      alert('Для оформления заказа необходимо войти в систему');
      onNavigate('auth');
    }
  }, [isAuthenticated]);

  // Заполняем форму данными пользователя при загрузке
  useEffect(() => {
    if (user && isAuthenticated) {
      setFormData(prev => ({
        ...prev,
        name: user.name || prev.name,
        email: user.email || prev.email,
        phone: user.phone || prev.phone,
        address: user.address || prev.address,
      }));
    }
  }, [user, isAuthenticated]);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    comment: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [orderNumber, setOrderNumber] = useState(null);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Имя обязательно';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Телефон обязателен';
    } else if (!/^[\d\s\+\-\(\)]+$/.test(formData.phone)) {
      newErrors.phone = 'Неверный формат телефона';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email обязателен';
    } else if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
      newErrors.email = 'Неверный формат email';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const orderData = {
        items: cart.map(item => ({
          productId: item.id,
          offerId: item.offerId || null,
          name: item.name,
          sku: item.sku,
          attributes: item.attributes || {},
          price: item.price,
          quantity: item.quantity,
        })),
        customer: formData,
        locationId: location?._id || location?.id || null,
      };

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify(orderData),
      });

      const result = await response.json();

      if (result.success) {
        setOrderNumber(result.data.orderNumber);
        clearCart();
      } else {
        if (response.status === 401) {
          alert('Сессия истекла. Пожалуйста, войдите снова.');
          onNavigate('auth');
        } else {
          alert(result.message || 'Ошибка при оформлении заказа');
        }
      }
    } catch (error) {
      console.error('Ошибка:', error);
      alert('Ошибка при оформлении заказа. Попробуйте позже.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Очистка ошибки при вводе
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  if (orderNumber) {
    return (
      <div className="checkout-page">
        <Breadcrumbs items={[
          { label: 'Главная', onClick: () => onNavigate('catalog') },
          { label: 'Заказ оформлен', onClick: null },
        ]} />
        <div className="container">
          <div className="success-message">
            <h1>Заказ успешно оформлен!</h1>
            <p className="order-number">Номер заказа: <strong>{orderNumber}</strong></p>
            <p>Наш менеджер свяжется с вами в ближайшее время.</p>
            <button onClick={() => onNavigate('catalog')} className="btn-primary">
              Вернуться в каталог
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="checkout-page">
        <Breadcrumbs items={[
          { label: 'Главная', onClick: () => onNavigate('catalog') },
          { label: 'Оформление заказа', onClick: null },
        ]} />
        <div className="container">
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
    <div className="checkout-page">
      <Breadcrumbs items={[
        { label: 'Главная', onClick: () => onNavigate('catalog') },
        { label: 'Корзина', onClick: () => onNavigate('cart') },
        { label: 'Оформление заказа', onClick: null },
      ]} />
      <div className="container">
        <h1 className="page-title">Оформление заказа</h1>

        <div className="checkout-content">
          <form onSubmit={handleSubmit} className="checkout-form">
            <div className="form-section">
              <h2>Контактные данные</h2>
              
              <div className="form-group">
                <label htmlFor="name">
                  Имя <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className={errors.name ? 'error' : ''}
                  placeholder="Введите ваше имя"
                />
                {errors.name && <span className="error-message">{errors.name}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="phone">
                  Телефон <span className="required">*</span>
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className={errors.phone ? 'error' : ''}
                  placeholder="+7 (___) ___-__-__"
                />
                {errors.phone && <span className="error-message">{errors.phone}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="email">
                  Email <span className="required">*</span>
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={errors.email ? 'error' : ''}
                  placeholder="example@email.com"
                />
                {errors.email && <span className="error-message">{errors.email}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="address">Адрес доставки</label>
                <input
                  type="text"
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Город, улица, дом, квартира"
                />
              </div>

              <div className="form-group">
                <label htmlFor="comment">Комментарий к заказу</label>
                <textarea
                  id="comment"
                  name="comment"
                  value={formData.comment}
                  onChange={handleChange}
                  rows="4"
                  placeholder="Дополнительная информация к заказу"
                  maxLength={500}
                />
                <span className="char-count">{formData.comment.length}/500</span>
              </div>
            </div>

            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? 'Оформление...' : 'Оформить заказ'}
            </button>
          </form>

          <div className="checkout-summary">
            <h2>Ваш заказ</h2>
            <div className="order-items">
              {cart.map((item, index) => (
                <div key={`${item.id}_${item.offerId || 'base'}_${index}`} className="order-item">
                  <div className="order-item-name">
                    {item.name}
                    {item.offerId && item.attributes && (() => {
                      // Преобразуем Map в обычный объект, если это Map
                      const attrs = item.attributes instanceof Map 
                        ? Object.fromEntries(item.attributes) 
                        : item.attributes;
                      const attrKeys = Object.keys(attrs || {});
                      return attrKeys.length > 0 && (
                        <div className="order-item-attributes">
                          {Object.entries(attrs).map(([key, value]) => (
                            <span key={key} className="attribute-tag">
                              {key}: {String(value)}
                            </span>
                          ))}
                        </div>
                      );
                    })()}
                  </div>
                  <div className="order-item-quantity">× {item.quantity}</div>
                  <div className="order-item-price">
                    {(item.price * item.quantity).toLocaleString('ru-RU', {
                      style: 'currency',
                      currency: 'RUB',
                      minimumFractionDigits: 2,
                    })}
                  </div>
                </div>
              ))}
            </div>
            <div className="order-total">
              <div className="total-row">
                <span>Итого:</span>
                <span className="total-amount">
                  {getTotalPrice().toLocaleString('ru-RU', {
                    style: 'currency',
                    currency: 'RUB',
                    minimumFractionDigits: 2,
                  })}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;

