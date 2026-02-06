import React from 'react';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-section">
            <h3>О компании</h3>
            <p>
              ShopStore — это современный интернет-магазин с широким ассортиментом
              качественных товаров по доступным ценам.
            </p>
          </div>
          
          <div className="footer-section">
            <h3>Контакты</h3>
            <p>📞 +7 (800) 123-45-67</p>
            <p>✉️ info@shopstore.ru</p>
            <p>📍 г. Москва, ул. Примерная, д. 1</p>
          </div>
          
          <div className="footer-section">
            <h3>Информация</h3>
            <ul>
              <li><a href="/about">О нас</a></li>
              <li><a href="/delivery">Доставка</a></li>
              <li><a href="/payment">Оплата</a></li>
              <li><a href="/returns">Возврат</a></li>
            </ul>
          </div>
          
          <div className="footer-section">
            <h3>Мы в соцсетях</h3>
            <div className="social-links">
              <a href="#" className="social-link">VK</a>
              <a href="#" className="social-link">Telegram</a>
              <a href="#" className="social-link">Instagram</a>
            </div>
          </div>
        </div>
        
        <div className="footer-bottom">
          <p>&copy; 2024 ShopStore. Все права защищены.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

