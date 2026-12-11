import React, { createContext, useContext, useState, useEffect } from 'react';
import { wishlistService } from '../services/wishlistService';
import { useAuth } from './AuthContext';
import { useCart } from './CartContext';

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const { user } = useAuth();
  const { refreshCart } = useCart();
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(false);

  const currentUserId = user?.id || 1;

  const fetchWishlist = async () => {
    try {
      setLoading(true);
      const res = await wishlistService.getWishlist(currentUserId);
      if (res.success && res.data) {
        setWishlist(res.data);
      }
    } catch (err) {
      console.error('Error fetching wishlist', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, [user]);

  const isInWishlist = (productId) => wishlist.some((w) => Number(w.productId) === Number(productId));

  const toggleWishlist = async (product) => {
    try {
      if (isInWishlist(product.id)) {
        await wishlistService.removeFromWishlist(currentUserId, product.id);
        setWishlist((prev) => prev.filter((w) => Number(w.productId) !== Number(product.id)));
        return { wishlisted: false };
      } else {
        const res = await wishlistService.addToWishlist(currentUserId, {
          productId: product.id,
          productName: product.name,
          productPrice: product.price,
          imageUrl: product.imageUrl,
          category: product.category,
          brand: product.brand,
        });
        if (res.success && res.data) {
          setWishlist((prev) => [res.data, ...prev]);
        }
        return { wishlisted: true };
      }
    } catch (err) {
      console.error('Wishlist toggle error', err);
      return { error: err.message };
    }
  };

  const removeFromWishlist = async (productId) => {
    await wishlistService.removeFromWishlist(currentUserId, productId);
    setWishlist((prev) => prev.filter((w) => Number(w.productId) !== Number(productId)));
  };

  const moveToCart = async (productId) => {
    const res = await wishlistService.moveToCart(currentUserId, productId);
    if (res.success) {
      setWishlist((prev) => prev.filter((w) => Number(w.productId) !== Number(productId)));
      await refreshCart();
    }
    return res;
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        loading,
        isInWishlist,
        toggleWishlist,
        removeFromWishlist,
        moveToCart,
        refreshWishlist: fetchWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
