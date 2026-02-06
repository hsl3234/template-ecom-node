import React from 'react';
import ProductCard from '../ProductCard/ProductCard';
import './ProductList.css';

const ProductList = ({ products, onNavigate }) => {
  if (products.length === 0) {
    return (
      <div className="empty-state">
        <p>Товары не найдены</p>
        <span>Попробуйте изменить фильтры</span>
      </div>
    );
  }

  return (
    <div className="product-list">
      <div className="products-grid">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} onNavigate={onNavigate} />
        ))}
      </div>
    </div>
  );
};

export default ProductList;

