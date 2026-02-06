import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useCart } from '../../context/CartContext.jsx';
import Breadcrumbs from '../../components/Breadcrumbs/Breadcrumbs';
import './Auth.css';

const Auth = ({ onNavigate }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    address: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const { cart, clearCart } = useCart();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);

    try {
      let result;
      
      if (isLogin) {
        result = await login(formData.email, formData.password);
      } else {
        // Валидация регистрации
        if (!formData.name || !formData.email || !formData.password) {
          setErrors({ general: 'Заполните все обязательные поля' });
          setLoading(false);
          return;
        }
        
        if (formData.password.length < 6) {
          setErrors({ password: 'Пароль должен содержать минимум 6 символов' });
          setLoading(false);
          return;
        }

        result = await register(
          formData.name,
          formData.email,
          formData.password,
          formData.phone,
          formData.address
        );
      }

      if (result.success) {
        // Миграция корзины (корзина сохраняется автоматически через CartContext)
        // Переходим на главную страницу
        onNavigate('home');
      } else {
        setErrors({ general: result.message || 'Ошибка при входе' });
      }
    } catch (error) {
      setErrors({ general: 'Произошла ошибка. Попробуйте снова.' });
      console.error(error);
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

  return (
    <div className="auth-page">
      <Breadcrumbs items={[
        { label: 'Главная', onClick: () => onNavigate('home') },
        { label: isLogin ? 'Вход' : 'Регистрация' }
      ]} />
      <div className="container">
        <div className="auth-container">
          <h1>{isLogin ? 'Вход' : 'Регистрация'}</h1>
          
          {errors.general && (
            <div className="error-message">{errors.general}</div>
          )}

          <form onSubmit={handleSubmit}>
            {!isLogin && (
              <div className="form-group">
                <label>Имя *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
                {errors.name && <span className="error">{errors.name}</span>}
              </div>
            )}

            <div className="form-group">
              <label>Email *</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
              {errors.email && <span className="error">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label>Пароль *</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
              />
              {errors.password && <span className="error">{errors.password}</span>}
            </div>

            {!isLogin && (
              <>
                <div className="form-group">
                  <label>Телефон</label>
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+7 (999) 123-45-67"
                  />
                </div>

                <div className="form-group">
                  <label>Адрес</label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="г. Москва, ул. Примерная, д. 1"
                    rows="3"
                  />
                </div>
              </>
            )}

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Загрузка...' : (isLogin ? 'Войти' : 'Зарегистрироваться')}
            </button>
          </form>

          <div className="auth-switch">
            {isLogin ? (
              <p>
                Нет аккаунта?{' '}
                <button
                  type="button"
                  className="link-button"
                  onClick={() => {
                    setIsLogin(false);
                    setErrors({});
                  }}
                >
                  Зарегистрироваться
                </button>
              </p>
            ) : (
              <p>
                Уже есть аккаунт?{' '}
                <button
                  type="button"
                  className="link-button"
                  onClick={() => {
                    setIsLogin(true);
                    setErrors({});
                  }}
                >
                  Войти
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;

