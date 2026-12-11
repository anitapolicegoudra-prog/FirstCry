import React, { createContext, useContext, useState, useEffect } from 'react';
import { cartService } from '../services/cartService';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(false);

  // Default guest userId if not logged in
  const currentUserId = user?.id || 1;

  const fetchCart = async () => {
    try {
      setLoading(true);
      const res = await cartService.getCart(currentUserId);
      if (res.success && res.data) {
        setCart(res.data);
      }
    } catch (err) {
      console.error("Error fetching cart", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, [user]);

  const addToCart = async (product, quantity = 1) => {
    try {
      const res = await cartService.addItem(currentUserId, {
        productId: product.id,
        productName: product.name,
        productPrice: product.price,
        imageUrl: product.imageUrl,
        quantity: quantity,
      });
      if (res.success && res.data) {
        setCart(res.data);
        return { success: true };
      }
    } catch (err) {
      console.error("Error adding to cart", err);
      return { success: false, message: err.message };
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    try {
      const res = await cartService.updateQuantity(currentUserId, itemId, quantity);
      if (res.success && res.data) {
        setCart(res.data);
      }
    } catch (err) {
      console.error("Error updating quantity", err);
    }
  };

  const removeItem = async (itemId) => {
    try {
      const res = await cartService.removeItem(currentUserId, itemId);
      if (res.success && res.data) {
        setCart(res.data);
      }
    } catch (err) {
      console.error("Error removing item", err);
    }
  };

  const clearCart = async () => {
    try {
      await cartService.clearCart(currentUserId);
      setCart({
        items: [],
        subtotal: 0,
        discount: 0,
        deliveryCharge: 0,
        finalAmount: 0,
        totalItems: 0,
      });
    } catch (err) {
      console.error("Error clearing cart", err);
    }
  };

  const totalItems = cart?.totalItems || 0;

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        totalItems,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        refreshCart: fetchCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
