import React from 'react';
import './SortBar.css';

const SortBar = ({ sortBy, onSortChange, productsCount, onFiltersClick }) => {
  return (
    <div className="sort-bar">
      <div className="sort-bar-left">
        <span className="products-count">Показать {productsCount} товаров</span>
      </div>
      <div className="sort-bar-right">
        {onFiltersClick && (
          <button className="filters-toggle-btn" onClick={onFiltersClick}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="4" y1="6" x2="20" y2="6"></line>
              <line x1="4" y1="12" x2="20" y2="12"></line>
              <line x1="4" y1="18" x2="20" y2="18"></line>
            </svg>
            Фильтр
          </button>
        )}
        <label className="sort-label">Сортировка:</label>
        <select
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
          className="sort-select"
        >
          <option value="newest">По новизне</option>
          <option value="price_asc">Цена: по возрастанию</option>
          <option value="price_desc">Цена: по убыванию</option>
          <option value="name_asc">Название: А-Я</option>
          <option value="name_desc">Название: Я-А</option>
        </select>
      </div>
    </div>
  );
};

export default SortBar;

