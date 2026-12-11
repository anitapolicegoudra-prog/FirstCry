package com.firstcry.cart.service;

import com.firstcry.cart.dto.CartDto;
import com.firstcry.cart.dto.WishlistItemDto;

import java.util.List;

public interface WishlistService {
    List<WishlistItemDto> getWishlist(Long userId);
    WishlistItemDto addToWishlist(Long userId, WishlistItemDto request);
    void removeFromWishlist(Long userId, Long productId);
    CartDto moveToCart(Long userId, Long productId);
}
