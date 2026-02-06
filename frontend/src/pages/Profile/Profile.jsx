import React, { useState, useEffect } from 'react';
import { useCart } from '../../context/CartContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import Breadcrumbs from '../../components/Breadcrumbs/Breadcrumbs';
import './Profile.css';

const Profile = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState('profile');
  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    phone: '',
    address: '',
  });
  const { addToCart } = useCart();
  const { user, isAuthenticated, getAuthHeader } = useAuth();

  // Загружаем профиль при монтировании или изменении пользователя
  useEffect(() => {
    if (isAuthenticated && user) {
      loadProfile();
      loadOrders();
    } else {
      // Если не авторизован, перенаправляем на страницу входа
      onNavigate('auth');
    }
  }, [isAuthenticated, user]);

  const loadProfile = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/profile', {
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
      });

      const data = await response.json();

      if (data.success) {
        setProfile(data.data);
        setFormData({
          phone: data.data.phone || '',
          address: data.data.address || '',
        });
      } else {
        setError(data.message || 'Ошибка при загрузке профиля');
      }
    } catch (err) {
      setError('Ошибка при загрузке профиля');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadOrders = async () => {
    try {
      const response = await fetch('/api/profile/orders', {
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
      });

      const data = await response.json();

      if (data.success) {
        setOrders(data.data || []);
      }
    } catch (err) {
      console.error('Ошибка при загрузке заказов:', err);
    }
  };

  const handleSaveProfile = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        setProfile(data.data);
        setEditMode(false);
        setError('');
      } else {
        setError(data.message || 'Ошибка при сохранении');
      }
    } catch (err) {
      setError('Ошибка при сохранении профиля');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleReorder = async (orderNumber) => {
    try {
      const response = await fetch(`/api/orders/reorder/${orderNumber}`, {
        method: 'POST',
      });

      const data = await response.json();

      if (data.success) {
        // Добавляем товары из заказа в корзину
        if (data.data.items) {
          data.data.items.forEach(item => {
            addToCart({
              id: item.productId?._id || item.productId,
              name: item.name,
              price: item.price,
              image: item.productId?.image || '',
            }, item.quantity, item.offerId || null, item.attributes || {});
          });
        }
        alert('Товары добавлены в корзину. Переход к оформлению...');
        onNavigate('cart');
      } else {
        alert(data.message || 'Ошибка при создании повторного заказа');
      }
    } catch (err) {
      alert('Ошибка при создании повторного заказа');
      console.error(err);
    }
  };

  const getStatusLabel = (status) => {
    const labels = {
      pending: 'Ожидает подтверждения',
      confirmed: 'Подтвержден',
      processing: 'В обработке',
      shipped: 'Отправлен',
      delivered: 'Доставлен',
      cancelled: 'Отменен',
    };
    return labels[status] || status;
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="profile-page">
        <Breadcrumbs items={[{ label: 'Главная', onClick: () => onNavigate('home') }, { label: 'Профиль' }]} />
        <div className="container">
          <div className="profile-login">
            <h1>Необходима авторизация</h1>
            <p>Для доступа к профилю необходимо войти в систему</p>
            <button className="btn-primary" onClick={() => onNavigate('auth')}>
              Войти или зарегистрироваться
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!profile && loading) {
    return (
      <div className="profile-page">
        <Breadcrumbs items={[{ label: 'Главная', onClick: () => onNavigate('home') }, { label: 'Профиль' }]} />
        <div className="container">
          <div className="loading">Загрузка профиля...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <Breadcrumbs items={[{ label: 'Главная', onClick: () => onNavigate('home') }, { label: 'Профиль' }]} />
      <div className="container">
        <div className="profile-header">
          <h1>Профиль пользователя</h1>
          <div className="user-email">{user?.email}</div>
        </div>

        <div className="profile-tabs">
          <button
            className={activeTab === 'profile' ? 'active' : ''}
            onClick={() => setActiveTab('profile')}
          >
            Контактные данные
          </button>
          <button
            className={activeTab === 'orders' ? 'active' : ''}
            onClick={() => setActiveTab('orders')}
          >
            История заказов ({orders.length})
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}

        {activeTab === 'profile' && (
          <div className="profile-content">
            {loading && !profile ? (
              <div className="loading">Загрузка...</div>
            ) : (
              <>
                {!editMode ? (
                  <div className="profile-info">
                    <div className="info-item">
                      <label>Имя:</label>
                      <div>{profile?.name || 'Не указано'}</div>
                    </div>
                    <div className="info-item">
                      <label>Email:</label>
                      <div>{profile?.email || 'Не указано'}</div>
                    </div>
                    <div className="info-item">
                      <label>Телефон:</label>
                      <div>{profile?.phone || 'Не указано'}</div>
                    </div>
                    <div className="info-item">
                      <label>Адрес:</label>
                      <div>{profile?.address || 'Не указано'}</div>
                    </div>
                    <button
                      className="btn-primary"
                      onClick={() => setEditMode(true)}
                    >
                      Редактировать
                    </button>
                  </div>
                ) : (
                  <div className="profile-edit">
                    <div className="form-group">
                      <label>Имя:</label>
                      <input type="text" value={profile?.name || ''} disabled />
                    </div>
                    <div className="form-group">
                      <label>Email:</label>
                      <input type="email" value={profile?.email || ''} disabled />
                    </div>
                    <div className="form-group">
                      <label>Телефон:</label>
                      <input
                        type="text"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="+7 (999) 123-45-67"
                      />
                    </div>
                    <div className="form-group">
                      <label>Адрес:</label>
                      <textarea
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        placeholder="г. Москва, ул. Примерная, д. 1"
                        rows="3"
                      />
                    </div>
                    <div className="form-actions">
                      <button
                        className="btn-primary"
                        onClick={handleSaveProfile}
                        disabled={loading}
                      >
                        {loading ? 'Сохранение...' : 'Сохранить'}
                      </button>
                      <button
                        className="btn-secondary"
                        onClick={() => {
                          setEditMode(false);
                          setFormData({
                            phone: profile?.phone || '',
                            address: profile?.address || '',
                          });
                        }}
                      >
                        Отмена
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="profile-content">
            {loading ? (
              <div className="loading">Загрузка...</div>
            ) : orders.length === 0 ? (
              <div className="empty-orders">
                <p>У вас пока нет заказов</p>
              </div>
            ) : (
              <div className="orders-list">
                {orders.map((order) => (
                  <div key={order._id} className="order-card">
                    <div className="order-header">
                      <div className="order-number">Заказ #{order.orderNumber}</div>
                      <div className={`order-status status-${order.status}`}>
                        {getStatusLabel(order.status)}
                      </div>
                    </div>
                    <div className="order-date">
                      Дата: {formatDate(order.createdAt)}
                    </div>
                    <div className="order-items">
                      <h4>Товары:</h4>
                      {order.items.map((item, index) => (
                        <div key={`${item.productId}_${item.offerId || 'base'}_${index}`} className="order-item">
                          <div className="item-info">
                            <span className="item-name">
                              {item.name}
                              {item.offerId && item.attributes && (() => {
                                // Преобразуем Map в обычный объект, если это Map
                                const attrs = item.attributes instanceof Map 
                                  ? Object.fromEntries(item.attributes) 
                                  : item.attributes;
                                const attrKeys = Object.keys(attrs || {});
                                return attrKeys.length > 0 && (
                                  <div className="item-attributes">
                                    {Object.entries(attrs).map(([key, value]) => (
                                      <span key={key} className="attribute-tag">
                                        {key}: {String(value)}
                                      </span>
                                    ))}
                                  </div>
                                );
                              })()}
                            </span>
                            <span className="item-quantity">x{item.quantity}</span>
                          </div>
                          <div className="item-price">
                            {item.price.toLocaleString('ru-RU')} ₽
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="order-total">
                      <strong>Итого: {order.totalAmount.toLocaleString('ru-RU')} ₽</strong>
                    </div>
                    <div className="order-actions">
                      <button
                        className="btn-primary btn-small"
                        onClick={() => handleReorder(order.orderNumber)}
                      >
                        Заказать повторно
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;

