import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext.jsx';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (error) {
        console.error('Ошибка загрузки корзины:', error);
      }
    }
  }, []);
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);
  const addToCart = (product, quantity = 1, offerId = null, attributes = {}) => {
    setCart(prevCart => {
      const itemKey = offerId ? `${product.id}_${offerId}` : product.id;
      
      const existingItem = prevCart.find(item => {
        const itemKeyForCheck = item.offerId ? `${item.id}_${item.offerId}` : item.id;
        return itemKeyForCheck === itemKey;
      });
      
      if (existingItem) {
        return prevCart.map(item => {
          const itemKeyForCheck = item.offerId ? `${item.id}_${item.offerId}` : item.id;
          return itemKeyForCheck === itemKey
            ? { ...item, quantity: item.quantity + quantity }
            : item;
        });
      } else {
        return [...prevCart, { 
          ...product, 
          quantity,
          offerId: offerId || null,
          attributes: offerId ? attributes : {},
          price: product.current_price || product.price,
        }];
      }
    });
  };
  const removeFromCart = (productId, offerId = null) => {
    setCart(prevCart => {
      if (offerId) {
        return prevCart.filter(item => !(item.id === productId && item.offerId === offerId));
      } else {
        return prevCart.filter(item => item.id !== productId);
      }
    });
  };
  const updateQuantity = (productId, quantity, offerId = null) => {
    if (quantity <= 0) {
      removeFromCart(productId, offerId);
      return;
    }
    
    setCart(prevCart =>
      prevCart.map(item => {
        if (offerId) {
          return (item.id === productId && item.offerId === offerId)
            ? { ...item, quantity }
            : item;
        } else {
          return (item.id === productId && !item.offerId)
            ? { ...item, quantity }
            : item;
        }
      })
    );
  };
  const clearCart = () => {
    setCart([]);
  };
  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };
  const getTotalItems = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  const value = {
    cart,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getTotalPrice,
    getTotalItems,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

