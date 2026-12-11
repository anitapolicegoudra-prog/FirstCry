package com.firstcry.cart.controller;

import com.firstcry.cart.dto.AddToCartRequest;
import com.firstcry.cart.dto.ApiResponse;
import com.firstcry.cart.dto.CartDto;
import com.firstcry.cart.dto.UpdateCartItemRequest;
import com.firstcry.cart.service.CartService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
@CrossOrigin(origins = "*", maxAge = 3600)
public class CartController {

    @Autowired
    private CartService cartService;

    @GetMapping("/{userId}")
    public ResponseEntity<ApiResponse<CartDto>> getCart(@PathVariable Long userId) {
        CartDto cart = cartService.getCartByUserId(userId);
        return ResponseEntity.ok(ApiResponse.success("Cart fetched successfully", cart));
    }

    @PostMapping("/{userId}/items")
    public ResponseEntity<ApiResponse<CartDto>> addItemToCart(@PathVariable Long userId,
                                                              @Valid @RequestBody AddToCartRequest request) {
        CartDto cart = cartService.addItemToCart(userId, request);
        return ResponseEntity.ok(ApiResponse.success("Item added to cart", cart));
    }

    @PutMapping("/{userId}/items/{itemId}")
    public ResponseEntity<ApiResponse<CartDto>> updateItemQuantity(@PathVariable Long userId,
                                                                   @PathVariable Long itemId,
                                                                   @Valid @RequestBody UpdateCartItemRequest request) {
        CartDto cart = cartService.updateItemQuantity(userId, itemId, request);
        return ResponseEntity.ok(ApiResponse.success("Cart item updated", cart));
    }

    @DeleteMapping("/{userId}/items/{itemId}")
    public ResponseEntity<ApiResponse<CartDto>> removeItem(@PathVariable Long userId,
                                                           @PathVariable Long itemId) {
        CartDto cart = cartService.removeItemFromCart(userId, itemId);
        return ResponseEntity.ok(ApiResponse.success("Item removed from cart", cart));
    }

    @DeleteMapping("/{userId}/clear")
    public ResponseEntity<ApiResponse<String>> clearCart(@PathVariable Long userId) {
        cartService.clearCart(userId);
        return ResponseEntity.ok(ApiResponse.success("Cart cleared successfully", "Empty cart"));
    }
}
