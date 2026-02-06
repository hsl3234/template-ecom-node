import React, { useState } from 'react';
import { useCart } from '../../context/CartContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useFavorite } from '../../context/FavoriteContext.jsx';
import { useLocation } from '../../context/LocationContext.jsx';
import AuthModal from '../AuthModal/AuthModal';
import './Header.css';

const Header = ({ onNavigate }) => {
  const { getTotalItems } = useCart();
  const { isAuthenticated, user, logout } = useAuth();
  const { getFavoriteCount } = useFavorite();
  const { location, locations, selectLocation, loading: locationLoading } = useLocation();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isLocationDropdownOpen, setIsLocationDropdownOpen] = useState(false);
  const cartCount = getTotalItems();
  const favoriteCount = getFavoriteCount();

  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          <div className="logo">
            <button onClick={() => onNavigate('home')} className="logo-btn">
              ShopStore
            </button>
          </div>
          <nav className="nav">
            <button onClick={() => onNavigate('home')} className="nav-link">
              Главная
            </button>
            <button onClick={() => onNavigate('catalog')} className="nav-link">
              Каталог
            </button>
          </nav>
          <div className="header-actions">
            <div className="location-selector">
              <button 
                onClick={() => setIsLocationDropdownOpen(!isLocationDropdownOpen)}
                className="location-btn"
                title={location?.name || 'Выберите город'}
              >
                <svg className="header-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                  <circle cx="12" cy="10" r="3"></circle>
                </svg>
                <span className="location-text">{locationLoading ? 'Загрузка...' : (location?.name || 'Город')}</span>
              </button>
              {isLocationDropdownOpen && (
                <div className="location-dropdown">
                  {locations.map(loc => (
                    <button
                      key={loc._id || loc.id}
                      onClick={() => {
                        selectLocation(loc);
                        setIsLocationDropdownOpen(false);
                        window.location.reload();
                      }}
                      className={`location-option ${(location?._id || location?.id) === (loc._id || loc.id) ? 'active' : ''}`}
                    >
                      {loc.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button 
              onClick={() => onNavigate('favorites')} 
              className="header-action-btn"
              title="Избранное"
            >
              <svg className="header-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
              </svg>
              <span className="header-action-text">Избранное</span>
              {favoriteCount > 0 && <span className="header-badge">{favoriteCount}</span>}
            </button>
            <button 
              onClick={() => onNavigate('cart')} 
              className="header-action-btn"
              title="Корзина"
            >
              <svg className="header-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 2L7 6v13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V6l-2-4z"></path>
                <path d="M9 6h6"></path>
                <path d="M7 10h10"></path>
                <path d="M9 14h6"></path>
              </svg>
              <span className="header-action-text">Корзина</span>
              {cartCount > 0 && <span className="header-badge">{cartCount}</span>}
            </button>
            {isAuthenticated ? (
              <div className="header-user-section">
                <button 
                  onClick={() => onNavigate('profile')} 
                  className="header-action-btn"
                  title="Профиль"
                >
                  <svg className="header-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                  </svg>
                  <span className="header-action-text">{user?.name || 'Профиль'}</span>
                </button>
                <button 
                  onClick={logout}
                  className="header-action-btn header-logout-btn"
                  title="Выйти"
                >
                  <svg className="header-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                    <polyline points="16 17 21 12 16 7"></polyline>
                    <line x1="21" y1="12" x2="9" y2="12"></line>
                  </svg>
                  <span className="header-action-text">Выйти</span>
                </button>
              </div>
            ) : (
              <button 
                onClick={() => setIsAuthModalOpen(true)} 
                className="header-action-btn"
                title="Войти"
              >
                <svg className="header-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg>
                <span className="header-action-text">Войти</span>
              </button>
            )}
          </div>
        </div>
      </div>
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </header>
  );
};

export default Header;

