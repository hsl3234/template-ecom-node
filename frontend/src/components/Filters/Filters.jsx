import React, { useState } from 'react';
import './Filters.css';

const Filters = ({ filters, categories, priceRange, brands = [], onFilterChange, onReset, visibleFiltersCount = 10, hideHeader = false }) => {
  const [showAllFilters, setShowAllFilters] = useState(false);
  
  const warehouses = [
    { value: 'all', label: 'Все склады' },
    { value: 'main', label: 'Главный склад' },
    { value: 'secondary', label: 'Второй склад' },
    { value: 'warehouse_1', label: 'Склад 1' },
    { value: 'warehouse_2', label: 'Склад 2' },
    { value: 'store', label: 'Магазин' },
  ];
  const allFilterSections = [
    { id: 'price', component: 'price' },
    { id: 'byPrescription', component: 'checkbox' },
    { id: 'category', component: 'select' },
    { id: 'warehouse', component: 'select' },
    { id: 'brand', component: 'select' },
    { id: 'isAvailable', component: 'checkbox' },
  ];

  const visibleSections = showAllFilters 
    ? allFilterSections 
    : allFilterSections.slice(0, visibleFiltersCount);
  
  const hasMoreFilters = allFilterSections.length > visibleFiltersCount;

  return (
    <div className="filters-sidebar">
      {!hideHeader && (
        <div className="filters-header">
          <h2>Фильтры</h2>
        </div>
      )}

      <div className="filters-content">
        {visibleSections.some(s => s.id === 'price') && (
          <div className="filter-section">
            <div className="filter-section-title">Цена, ₽</div>
            <div className="price-filter">
              <div className="price-range-values">
                <div className="price-input-group">
                  <label>от</label>
                  <input
                    type="number"
                    value={filters.minPrice || priceRange.min || ''}
                    onChange={(e) => onFilterChange({ minPrice: e.target.value })}
                    className="price-input"
                    min={priceRange.min || 0}
                    max={priceRange.max || 1000000}
                  />
                </div>
                <div className="price-input-group">
                  <label>до</label>
                  <input
                    type="number"
                    value={filters.maxPrice || priceRange.max || ''}
                    onChange={(e) => onFilterChange({ maxPrice: e.target.value })}
                    className="price-input"
                    min={priceRange.min || 0}
                    max={priceRange.max || 1000000}
                  />
                </div>
              </div>
              <div className="price-range-container">
                <input
                  type="range"
                  min={priceRange.min || 0}
                  max={priceRange.max || 1000000}
                  value={filters.minPrice || priceRange.min || 0}
                  onChange={(e) => onFilterChange({ minPrice: e.target.value })}
                  className="price-range-input price-range-min"
                />
                <input
                  type="range"
                  min={priceRange.min || 0}
                  max={priceRange.max || 1000000}
                  value={filters.maxPrice || priceRange.max || 1000000}
                  onChange={(e) => onFilterChange({ maxPrice: e.target.value })}
                  className="price-range-input price-range-max"
                />
              </div>
            </div>
          </div>
        )}
        {visibleSections.some(s => s.id === 'byPrescription') && (
          <div className="filter-section">
            <label className="checkbox-filter">
              <input
                type="checkbox"
                checked={filters.byPrescription || false}
                onChange={(e) => onFilterChange({ byPrescription: e.target.checked })}
                className="filter-checkbox"
              />
              По рецепту
            </label>
          </div>
        )}
        {visibleSections.some(s => s.id === 'category') && (
          <div className="filter-section">
            <div className="filter-section-title">Категория</div>
            <select
              value={filters.category}
              onChange={(e) => onFilterChange({ category: e.target.value })}
              className="filter-select"
            >
              <option value="all">Все категории</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </option>
              ))}
            </select>
          </div>
        )}
        {visibleSections.some(s => s.id === 'warehouse') && (
          <div className="filter-section">
            <div className="filter-section-title">Склад</div>
            <select
              value={filters.warehouse}
              onChange={(e) => onFilterChange({ warehouse: e.target.value })}
              className="filter-select"
            >
              {warehouses.map((wh) => (
                <option key={wh.value} value={wh.value}>
                  {wh.label}
                </option>
              ))}
            </select>
          </div>
        )}
        {visibleSections.some(s => s.id === 'brand') && brands.length > 0 && (
          <div className="filter-section">
            <div className="filter-section-title">Бренд</div>
            <select
              value={filters.brand || 'all'}
              onChange={(e) => onFilterChange({ brand: e.target.value })}
              className="filter-select"
            >
              <option value="all">Все бренды</option>
              {brands.map((brand) => (
                <option key={brand} value={brand}>
                  {brand}
                </option>
              ))}
            </select>
          </div>
        )}
        {visibleSections.some(s => s.id === 'isAvailable') && (
          <div className="filter-section">
            <label className="checkbox-filter">
              <input
                type="checkbox"
                checked={filters.isAvailable}
                onChange={(e) => onFilterChange({ isAvailable: e.target.checked })}
                className="filter-checkbox"
              />
              Только в наличии
            </label>
          </div>
        )}
        {hasMoreFilters && (
          <div className="filter-section">
            <button
              className="show-more-filters-btn"
              onClick={() => setShowAllFilters(!showAllFilters)}
            >
              {showAllFilters ? 'Скрыть фильтры' : 'Показать ещё'}
              <svg 
                className={`show-more-icon ${showAllFilters ? 'rotated' : ''}`}
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2"
              >
                <polyline points="6 9 12 15 18 9"></polyline>
              </svg>
            </button>
          </div>
        )}
      </div>

      {!hideHeader && (
        <div className="filters-actions">
          <button onClick={onReset} className="reset-btn">
            Сбросить
          </button>
        </div>
      )}
    </div>
  );
};

export default Filters;
