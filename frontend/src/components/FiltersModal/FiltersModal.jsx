import React, { useEffect } from 'react';
import Filters from '../Filters/Filters';
import './FiltersModal.css';

const FiltersModal = ({ isOpen, onClose, filters, categories, brands, priceRange, onFilterChange, onReset }) => {
  // Закрытие по ESC
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  // Предотвращение скролла body при открытом модальном окне
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="filters-modal-overlay" onClick={onClose}>
      <div className="filters-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="filters-modal-header">
          <h2>Фильтры</h2>
          <button className="filters-modal-close" onClick={onClose} aria-label="Закрыть">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <div className="filters-modal-body">
          <Filters
            filters={filters}
            categories={categories}
            brands={brands}
            priceRange={priceRange}
            onFilterChange={onFilterChange}
            onReset={onReset}
            hideHeader={true}
          />
        </div>

        <div className="filters-modal-footer">
          <button className="filters-modal-reset-btn" onClick={onReset}>
            Сбросить
          </button>
          <button className="filters-modal-apply-btn" onClick={onClose}>
            Применить
          </button>
        </div>
      </div>
    </div>
  );
};

export default FiltersModal;

