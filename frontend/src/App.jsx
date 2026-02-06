import React, { useState, useEffect } from 'react';
import { useLocation } from './context/LocationContext';
import Header from './components/Header/Header';
import Footer from './components/Footer/Footer';
import Breadcrumbs from './components/Breadcrumbs/Breadcrumbs';
import ProductList from './components/ProductList/ProductList';
import Filters from './components/Filters/Filters';
import FiltersModal from './components/FiltersModal/FiltersModal';
import SortBar from './components/SortBar/SortBar';
import Cart from './pages/Cart/Cart';
import Checkout from './pages/Checkout/Checkout';
import Home from './pages/Home/Home';
import ProductDetail from './pages/ProductDetail/ProductDetail';
import Profile from './pages/Profile/Profile';
import Favorites from './pages/Favorites/Favorites';
import './App.css';

function App() {
  const { location } = useLocation();
  const getInitialPage = () => {
    const path = window.location.pathname;
    console.log('getInitialPage: parsing path:', path);
    const catalogProductMatch = path.match(/^\/catalog\/(.+)$/);
    if (catalogProductMatch && catalogProductMatch[1]) {
      const slug = catalogProductMatch[1];
      if (slug !== 'catalog' && slug.length > 0) {
        console.log('getInitialPage: detected product page with slug:', slug);
        return { page: 'product', id: slug };
      }
    }
    if (path === '/catalog' || path === '/catalog/') {
      console.log('getInitialPage: detected catalog page');
      return { page: 'catalog', id: null };
    }
    if (path === '/cart' || path.startsWith('/cart')) return { page: 'cart', id: null };
    if (path === '/checkout' || path.startsWith('/checkout')) return { page: 'checkout', id: null };
    if (path === '/profile' || path.startsWith('/profile')) return { page: 'profile', id: null };
    if (path === '/favorites' || path.startsWith('/favorites')) return { page: 'favorites', id: null };
    if (path === '/' || path === '') return { page: 'home', id: null };
    return { page: 'home', id: null };
  };

  const initialRoute = getInitialPage();
  console.log('App: Initial route:', initialRoute, 'from path:', window.location.pathname);
  const [currentPage, setCurrentPage] = useState(initialRoute.page);
  const [productId, setProductId] = useState(initialRoute.id);
  useEffect(() => {
    const route = getInitialPage();
    if (route.page !== currentPage || route.id !== productId) {
      console.log('App: State out of sync with URL, updating. Route:', route, 'Current:', { page: currentPage, id: productId });
      setCurrentPage(route.page);
      setProductId(route.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [window.location.pathname]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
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
  const [priceRangeLoaded, setPriceRangeLoaded] = useState(false);
  const [sortBy, setSortBy] = useState('newest');
  const [isFiltersModalOpen, setIsFiltersModalOpen] = useState(false);
  useEffect(() => {
    const handlePopState = () => {
      const route = getInitialPage();
      console.log('URL changed (popstate), route:', route);
      setCurrentPage(route.page);
      setProductId(route.id);
    };
    const handleSetBrandFilter = (e) => {
      if (currentPage === 'catalog') {
        handleFilterChange({ brand: e.detail.brand });
      }
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('setBrandFilter', handleSetBrandFilter);
    if (currentPage === 'catalog') {
      const savedBrand = localStorage.getItem('selectedBrand');
      if (savedBrand) {
        handleFilterChange({ brand: savedBrand });
        localStorage.removeItem('selectedBrand');
      }
    }
    
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('setBrandFilter', handleSetBrandFilter);
    };
  }, [currentPage]);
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
    const locationId = location?._id || location?.id || null;
    const url = locationId ? `/api/products?locationId=${locationId}` : '/api/products';
    fetch(url)
      .then(res => res.json())
      .then(data => {
        if (data.success && data.data.length > 0) {
          const prices = data.data.map(p => p.price).filter(p => p != null);
          if (prices.length > 0) {
            const min = Math.floor(Math.min(...prices));
            const max = Math.ceil(Math.max(...prices));
            
            setPriceRange({ min, max });
            if (!priceRangeLoaded) {
              setFilters(prev => ({
                ...prev,
                minPrice: min.toString(),
                maxPrice: max.toString(),
              }));
              setPriceRangeLoaded(true);
            }
          }
        }
      })
      .catch(err => console.error('Ошибка загрузки диапазона цен:', err));
  }, [priceRangeLoaded, location]);
  useEffect(() => {
    if (currentPage !== 'catalog') {
      return;
    }
    
    setLoading(true);
    const params = new URLSearchParams();
    
    if (filters.category !== 'all') params.append('category', filters.category);
    if (filters.warehouse !== 'all') params.append('warehouse', filters.warehouse);
    if (filters.brand !== 'all') params.append('brand', filters.brand);
    if (filters.minPrice) params.append('minPrice', filters.minPrice);
    if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
    if (filters.isAvailable) params.append('isAvailable', 'true');
    if (filters.search) params.append('search', filters.search);
    const locationId = location?._id || location?.id || null;
    if (locationId) params.append('locationId', locationId);

    fetch(`/api/products?${params.toString()}`)
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          let sortedProducts = [...data.data];
          switch (sortBy) {
            case 'price_asc':
              sortedProducts.sort((a, b) => a.price - b.price);
              break;
            case 'price_desc':
              sortedProducts.sort((a, b) => b.price - a.price);
              break;
            case 'name_asc':
              sortedProducts.sort((a, b) => a.name.localeCompare(b.name, 'ru'));
              break;
            case 'name_desc':
              sortedProducts.sort((a, b) => b.name.localeCompare(a.name, 'ru'));
              break;
            case 'newest':
            default:
              sortedProducts.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
              break;
          }
          
          setProducts(sortedProducts);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Ошибка загрузки товаров:', err);
        setLoading(false);
      });
  }, [filters, sortBy, currentPage, location]);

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
    });
  };

  const handleNavigate = (page, id = null) => {
    setCurrentPage(page);
    setProductId(id);
    const urlMap = {
      'home': '/',
      'catalog': '/catalog',
      'cart': '/cart',
      'checkout': '/checkout',
      'profile': '/profile',
      'favorites': '/favorites',
    };
    if (page === 'product' && id) {
      window.history.pushState({}, '', `/catalog/${id}`);
    } else if (urlMap[page]) {
      window.history.pushState({}, '', urlMap[page]);
    }
  };

  const renderPage = () => {
    console.log('App: Rendering page:', currentPage, 'with id:', productId);
    switch (currentPage) {
      case 'home':
        return <Home onNavigate={handleNavigate} />;
      case 'product':
        console.log('App: Rendering ProductDetail with id:', productId);
        return <ProductDetail id={productId} onNavigate={handleNavigate} />;
      case 'cart':
        return <Cart onNavigate={handleNavigate} />;
      case 'checkout':
        return <Checkout onNavigate={handleNavigate} />;
      case 'profile':
        return <Profile onNavigate={handleNavigate} />;
      case 'favorites':
        return <Favorites onNavigate={handleNavigate} />;
      case 'catalog':
      default:
        return (
          <>
            <Breadcrumbs items={[
              { label: 'Главная', onClick: () => handleNavigate('home') },
              { label: 'Каталог', onClick: null },
            ]} />
            <main className="main-content">
              <div className="container">
                <div className="catalog-layout">
                  <aside className="catalog-sidebar">
                    <Filters
                      filters={filters}
                      categories={categories}
                      brands={brands}
                      priceRange={priceRange}
                      onFilterChange={handleFilterChange}
                      onReset={resetFilters}
                    />
                  </aside>

                  <div className="catalog-main">
                    <SortBar
                      sortBy={sortBy}
                      onSortChange={setSortBy}
                      productsCount={products.length}
                      onFiltersClick={() => setIsFiltersModalOpen(true)}
                    />

                    {loading ? (
                      <div className="loading">Загрузка товаров...</div>
                    ) : (
                      <ProductList products={products} onNavigate={handleNavigate} />
                    )}
                  </div>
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
            </main>
          </>
        );
    }
  };

  return (
    <div className="app">
      <Header onNavigate={handleNavigate} />
      {renderPage()}
      <Footer />
    </div>
  );
}

export default App;

