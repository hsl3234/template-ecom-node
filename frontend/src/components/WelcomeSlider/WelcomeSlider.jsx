import React, { useState, useEffect } from 'react';
import './WelcomeSlider.css';

const WelcomeSlider = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      title: 'Добро пожаловать в ShopStore',
      subtitle: 'Лучшие товары по выгодным ценам',
      description: 'Широкий ассортимент электроники, техники и аксессуаров',
      image: 'https://via.placeholder.com/1920x600/667eea/ffffff?text=Welcome+Slide+1',
      buttonText: 'Перейти в каталог',
      buttonLink: '#catalog',
    },
    {
      title: 'Новинки сезона',
      subtitle: 'Откройте для себя последние новинки',
      description: 'Самые современные устройства и гаджеты уже в продаже',
      image: 'https://via.placeholder.com/1920x600/764ba2/ffffff?text=New+Arrivals',
      buttonText: 'Смотреть новинки',
      buttonLink: '#products',
    },
    {
      title: 'Специальные предложения',
      subtitle: 'Скидки до 50%',
      description: 'Успейте купить товары по специальным ценам',
      image: 'https://via.placeholder.com/1920x600/f093fb/ffffff?text=Special+Offers',
      buttonText: 'Посмотреть акции',
      buttonLink: '#promo',
    },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [slides.length]);

  const goToSlide = (index) => {
    setCurrentSlide(index);
  };

  return (
    <section className="welcome-slider">
      <div className="slider-container">
        {slides.map((slide, index) => (
          <div
            key={index}
            className={`slide ${index === currentSlide ? 'active' : ''}`}
            style={{ backgroundImage: `url(${slide.image})` }}
          >
            <div className="slide-overlay"></div>
            <div className="slide-content">
              <div className="container">
                <h1 className="slide-title">{slide.title}</h1>
                <h2 className="slide-subtitle">{slide.subtitle}</h2>
                <p className="slide-description">{slide.description}</p>
                <a href={slide.buttonLink} className="slide-button">
                  {slide.buttonText}
                </a>
              </div>
            </div>
          </div>
        ))}
        
        <div className="slider-controls">
          <div className="slider-dots">
            {slides.map((_, index) => (
              <button
                key={index}
                className={`dot ${index === currentSlide ? 'active' : ''}`}
                onClick={() => goToSlide(index)}
                aria-label={`Перейти к слайду ${index + 1}`}
              />
            ))}
          </div>
        </div>

        <button
          className="slider-nav prev"
          onClick={() => goToSlide((currentSlide - 1 + slides.length) % slides.length)}
          aria-label="Предыдущий слайд"
        >
          <span>‹</span>
        </button>
        <button
          className="slider-nav next"
          onClick={() => goToSlide((currentSlide + 1) % slides.length)}
          aria-label="Следующий слайд"
        >
          <span>›</span>
        </button>
      </div>
    </section>
  );
};

export default WelcomeSlider;

