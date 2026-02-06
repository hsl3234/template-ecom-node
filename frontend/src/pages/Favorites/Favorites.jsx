import React, { useState, useEffect, useMemo } from 'react';
import { useFavorite } from '../../context/FavoriteContext.jsx';
import ProductList from '../../components/ProductList/ProductList';
import Filters from '../../components/Filters/Filters';
import FiltersModal from '../../components/FiltersModal/FiltersModal';
import SortBar from '../../components/SortBar/SortBar';
import Breadcrumbs from '../../components/Breadcrumbs/Breadcrumbs';
import './Favorites.css';

const Favorites = ({ onNavigate }) => {
  const { favorites, removeFromFavorite, isFavorite } = useFavorite();
  const [filters, setFilters] = useState({
    category: 'all',
    warehouse: 'all',
    minPrice: '',
    maxPrice: '',
    isAvailable: false,
    search: '',
    byPrescription: false,
    brand: 'all',
  });
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [priceRange, setPriceRange] = useState({ min: 0, max: 0 });
  const [sortBy, setSortBy] = useState('newest');
  const [isFiltersModalOpen, setIsFiltersModalOpen] = useState(false);

  // Загрузка категорий и брендов
  useEffect(() => {
    fetch('/api/products/meta/categories')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setCategories(data.data);
        }
      })
      .catch(err => console.error('Ошибка загрузки категорий:', err));

    fetch('/api/products/brands')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setBrands(data.data);
        }
      })
      .catch(err => console.error('Ошибка загрузки брендов:', err));

    // Определяем диапазон цен из избранных товаров
    if (favorites.length > 0) {
      const prices = favorites.map(p => p.price).filter(p => p != null);
      if (prices.length > 0) {
        const min = Math.floor(Math.min(...prices));
        const max = Math.ceil(Math.max(...prices));
        setPriceRange({ min, max });
        
        // Устанавливаем начальные значения фильтров
        if (!filters.minPrice && !filters.maxPrice) {
          setFilters(prev => ({
            ...prev,
            minPrice: min.toString(),
            maxPrice: max.toString(),
          }));
        }
      }
    }
  }, [favorites.length]);

  // Фильтрация и сортировка избранных товаров
  const filteredAndSortedProducts = useMemo(() => {
    let filtered = [...favorites];

    // Применяем фильтры
    if (filters.category !== 'all') {
      filtered = filtered.filter(p => p.category === filters.category);
    }

    if (filters.warehouse !== 'all') {
      filtered = filtered.filter(p => p.warehouse === filters.warehouse);
    }

    if (filters.brand !== 'all') {
      filtered = filtered.filter(p => p.brand === filters.brand);
    }

    if (filters.minPrice) {
      const min = parseFloat(filters.minPrice);
      filtered = filtered.filter(p => p.price >= min);
    }

    if (filters.maxPrice) {
      const max = parseFloat(filters.maxPrice);
      filtered = filtered.filter(p => p.price <= max);
    }

    if (filters.isAvailable) {
      filtered = filtered.filter(p => p.is_in_stock);
    }

    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(searchLower) ||
        p.description?.toLowerCase().includes(searchLower) ||
        p.sku?.toLowerCase().includes(searchLower)
      );
    }

    if (filters.byPrescription) {
      filtered = filtered.filter(p => p.by_prescription === true);
    }

    // Сортировка
    switch (sortBy) {
      case 'price_asc':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price_desc':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'name_asc':
        filtered.sort((a, b) => a.name.localeCompare(b.name, 'ru'));
        break;
      case 'name_desc':
        filtered.sort((a, b) => b.name.localeCompare(a.name, 'ru'));
        break;
      case 'newest':
      default:
        filtered.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
        break;
    }

    return filtered;
  }, [favorites, filters, sortBy]);

  const handleFilterChange = (newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  const resetFilters = () => {
    setFilters({
      category: 'all',
      warehouse: 'all',
      minPrice: priceRange.min ? priceRange.min.toString() : '',
      maxPrice: priceRange.max ? priceRange.max.toString() : '',
      isAvailable: false,
      search: '',
      byPrescription: false,
      brand: 'all',
    });
  };

  return (
    <>
      <Breadcrumbs items={[
        { label: 'Главная', onClick: () => onNavigate('home') },
        { label: 'Избранное', onClick: null },
      ]} />
      <main className="main-content">
        <div className="container">
          <h1 className="page-title">Избранное</h1>
          {favorites.length === 0 ? (
            <div className="empty-favorites">
              <svg className="empty-favorites-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
              </svg>
              <p className="empty-favorites-text">У вас пока нет избранных товаров</p>
              <button 
                className="btn btn-primary"
                onClick={() => onNavigate('catalog')}
              >
                Перейти в каталог
              </button>
            </div>
          ) : (
            <div className="favorites-content">
              <div className="favorites-layout">
                <aside className="favorites-sidebar">
                  <Filters
                    filters={filters}
                    categories={categories}
                    brands={brands}
                    priceRange={priceRange}
                    onFilterChange={handleFilterChange}
                    onReset={resetFilters}
                  />
                </aside>

                <div className="favorites-main">
                  <div className="favorites-header">
                    <p className="favorites-count">
                      Найдено товаров: {filteredAndSortedProducts.length}
                    </p>
                    <SortBar
                      sortBy={sortBy}
                      onSortChange={setSortBy}
                      productsCount={filteredAndSortedProducts.length}
                      onFiltersClick={() => setIsFiltersModalOpen(true)}
                    />
                  </div>
                  <ProductList products={filteredAndSortedProducts} onNavigate={onNavigate} />
                </div>
              </div>
              <FiltersModal
                isOpen={isFiltersModalOpen}
                onClose={() => setIsFiltersModalOpen(false)}
                filters={filters}
                categories={categories}
                brands={brands}
                priceRange={priceRange}
                onFilterChange={handleFilterChange}
                onReset={resetFilters}
              />
            </div>
          )}
        </div>
      </main>
    </>
  );
};

export default Favorites;

