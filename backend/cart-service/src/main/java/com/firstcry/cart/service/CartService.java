package com.firstcry.cart.service;

import com.firstcry.cart.dto.AddToCartRequest;
import com.firstcry.cart.dto.CartDto;
import com.firstcry.cart.dto.UpdateCartItemRequest;

public interface CartService {
    CartDto getCartByUserId(Long userId);
    CartDto addItemToCart(Long userId, AddToCartRequest request);
    CartDto updateItemQuantity(Long userId, Long itemId, UpdateCartItemRequest request);
    CartDto removeItemFromCart(Long userId, Long itemId);
    void clearCart(Long userId);
}
